const logger = require('../utils/logger');
const { supabaseAdmin } = require('../config/supabase');
const { OpenAI } = require('openai');
const latexCompiler = require('../../services/latexCompiler');
const { sendEmail } = require('../../services/emailService');

// Initialize OpenAI client with Hugging Face endpoint
const llmClient = new OpenAI({
  baseURL: 'https://router.huggingface.co/v1',
  apiKey: process.env.HUGGINGFACE_API_KEY,
});

function escapeLatex(text = '') {
  return text
    .replace(/\\/g, '\\textbackslash{}')
    .replace(/%/g, '\\%')
    .replace(/\$/g, '\\\$')
    .replace(/#/g, '\\#')
    .replace(/&/g, '\\&')
    .replace(/_/g, '\\_')
    .replace(/\{/g, '\\{')
    .replace(/\}/g, '\\}')
    .replace(/\^/g, '\\^{}')
    .replace(/~/g, '\\textasciitilde{}');
}

function buildLatexFromText(title = 'Cover Letter', text = '') {
  const body = escapeLatex(text)
    .split('\n\n')
    .map(p => p.replace(/\n/g, '\\newline\\\newline'))
    .join('\\par\\\n\\par\\\n');

  return `\\documentclass[11pt]{article}
\\usepackage[utf8]{inputenc}
\\usepackage[margin=1in]{geometry}
\\usepackage{parskip}
\\begin{document}
\\thispagestyle{empty}
\\begin{flushleft}
\\textbf{${escapeLatex(title)}}\\\
\\end{flushleft}
\\vspace{8pt}
${body}
\\end{document}`;
}

/**
 * Generate cover letter using LLM and store in DB
 */
const generateCoverLetter = async (req, res) => {
  try {
    const { userId, companyName, jobDescription, resumeId } = req.body;

    if (!companyName || !jobDescription) {
      return res.status(400).json({ success: false, error: 'companyName and jobDescription are required' });
    }

    logger.info('Generating cover letter for %s', companyName);

    // Optionally fetch resume contents to include context
    let resumeData = null;
    if (resumeId) {
      const { data: resume, error } = await supabaseAdmin
        .from('resumes')
        .select('resume_data, latex_code')
        .eq('id', resumeId)
        .single();
      if (!error && resume) resumeData = resume.resume_data || null;
    }

    const prompt = `You are an expert professional writer. Write a concise, persuasive, and ATS-friendly cover letter tailored to the following job description and applicant resume information. Keep it professional and no more than 2 pages.

Company: ${companyName}

Job Description:
${jobDescription}

Applicant Resume Data:
${resumeData ? JSON.stringify(resumeData, null, 2) : 'N/A'}

Return ONLY the cover letter plain text (no markdown, no commentary).`;

    const completion = await llmClient.chat.completions.create({
      model: 'Qwen/Qwen2.5-72B-Instruct',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.2,
      max_tokens: 2000,
    });

    const content = completion.choices[0].message.content.trim();

    // Build LaTeX wrapper
    const latex = buildLatexFromText(`${companyName} - Cover Letter`, content);

    // Store in DB
    const { data: cover, error } = await supabaseAdmin
      .from('cover_letters')
      .insert({
        user_id: userId || 'guest',
        title: `${companyName} Cover Letter`,
        company_name: companyName,
        job_description: jobDescription,
        resume_id: resumeId || null,
        content,
        latex_code: latex,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (error) {
      logger.error('Error storing cover letter:', error);
      return res.status(500).json({ success: false, error: 'Failed to store cover letter' });
    }

    // Send cover letter generation email
    if (userId && userId !== 'guest') {
      try {
        const { data: user } = await supabaseAdmin
          .from('users')
          .select('email, full_name')
          .eq('id', userId)
          .single();
        
        if (user) {
          await sendEmail(user.email, 'coverLetterGenerated', {
            userName: user.full_name,
            companyName: companyName,
            position: jobDescription.substring(0, 50) + '...',
            format: 'LaTeX PDF'
          });
          logger.info(`✓ Cover letter email sent to ${user.email}`);
        }
      } catch (emailError) {
        logger.error('Failed to send cover letter email:', emailError);
      }
    }

    return res.status(200).json({ success: true, cover });
  } catch (err) {
    logger.error('Error generating cover letter:', err);
    return res.status(500).json({ success: false, error: 'Failed to generate cover letter', details: err.message });
  }
};

/** Get cover letter by id */
const getCoverLetter = async (req, res) => {
  try {
    const { id } = req.params;
    const { data: cover, error } = await supabaseAdmin
      .from('cover_letters')
      .select('*')
      .eq('id', id)
      .single();

    if (error || !cover) return res.status(404).json({ success: false, error: 'Cover letter not found' });
    return res.status(200).json({ success: true, cover });
  } catch (err) {
    logger.error('Error fetching cover letter:', err);
    return res.status(500).json({ success: false, error: 'Failed to fetch cover letter' });
  }
};

/** Update cover letter content/title */
const updateCoverLetter = async (req, res) => {
  try {
    const { id } = req.params;
    const { content, title } = req.body;

    const updateData = { updated_at: new Date().toISOString() };
    if (content) updateData.content = content;
    if (content) updateData.latex_code = buildLatexFromText(title || 'Cover Letter', content);
    if (title) updateData.title = title;

    const { data: cover, error } = await supabaseAdmin
      .from('cover_letters')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();

    if (error) return res.status(500).json({ success: false, error: 'Failed to update cover letter' });
    return res.status(200).json({ success: true, cover });
  } catch (err) {
    logger.error('Error updating cover letter:', err);
    return res.status(500).json({ success: false, error: 'Failed to update cover letter' });
  }
};

/** List cover letters for user */
const getUserCoverLetters = async (req, res) => {
  try {
    const { userId } = req.params;
    if (!userId || userId === 'null' || userId === 'undefined') {
      return res.status(200).json({ success: true, covers: [] });
    }

    const { data: covers, error } = await supabaseAdmin
      .from('cover_letters')
      .select('id, title, company_name, created_at, updated_at')
      .eq('user_id', userId)
      .order('updated_at', { ascending: false });

    if (error) return res.status(200).json({ success: true, covers: [] });
    return res.status(200).json({ success: true, covers: covers || [] });
  } catch (err) {
    logger.error('Error fetching cover letters:', err);
    return res.status(200).json({ success: true, covers: [] });
  }
};

/** Delete */
const deleteCoverLetter = async (req, res) => {
  try {
    const { id } = req.params;
    const { error } = await supabaseAdmin.from('cover_letters').delete().eq('id', id);
    if (error) return res.status(500).json({ success: false, error: 'Failed to delete' });
    return res.status(200).json({ success: true, message: 'Deleted' });
  } catch (err) {
    logger.error('Error deleting cover letter:', err);
    return res.status(500).json({ success: false, error: 'Failed to delete cover letter' });
  }
};

/** Compile to PDF */
const compileToPDF = async (req, res) => {
  try {
    const { id } = req.params;
    const { data: cover, error } = await supabaseAdmin.from('cover_letters').select('latex_code, title').eq('id', id).single();
    if (error || !cover) return res.status(404).json({ success: false, error: 'Cover not found' });

    const pdfBuffer = await latexCompiler.compileToPDF(cover.latex_code, id);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `inline; filename="${cover.title || 'cover'}.pdf"`);
    res.setHeader('Content-Length', pdfBuffer.length);
    return res.send(pdfBuffer);
  } catch (err) {
    logger.error('Error compiling cover to PDF:', err);
    return res.status(500).json({ success: false, error: 'Failed to compile', details: err.message });
  }
};

/** Preview PDF from provided text */
const previewPDF = async (req, res) => {
  try {
    const { content, title } = req.body;
    if (!content) return res.status(400).json({ success: false, error: 'content required' });

    const latex = buildLatexFromText(title || 'Cover Letter', content);
    const pdfBuffer = await latexCompiler.compileToPDF(latex, `preview_${Date.now()}`);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'inline; filename="preview.pdf"');
    res.setHeader('Content-Length', pdfBuffer.length);
    return res.send(pdfBuffer);
  } catch (err) {
    logger.error('Error previewing cover PDF:', err);
    return res.status(500).json({ success: false, error: 'Failed to preview', details: err.message });
  }
};

module.exports = {
  generateCoverLetter,
  getCoverLetter,
  updateCoverLetter,
  getUserCoverLetters,
  deleteCoverLetter,
  compileToPDF,
  previewPDF,
};
