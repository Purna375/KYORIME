const logger = require('../utils/logger');
const { supabaseAdmin } = require('../config/supabase');
const { OpenAI } = require('openai');
const latexCompiler = require('../../services/latexCompiler');
const { sendEmail } = require('../../services/emailService');

// Initialize OpenAI client with Hugging Face endpoint
const resumeClient = new OpenAI({
  baseURL: 'https://router.huggingface.co/v1',
  apiKey: process.env.HUGGINGFACE_API_KEY,
});

/**
 * Generate ATS-friendly resume in LaTeX format
 */
const generateResume = async (req, res) => {
  try {
    const { userId, resumeData } = req.body;

    if (!resumeData) {
      return res.status(400).json({
        success: false,
        error: 'Resume data is required',
      });
    }

    logger.info('Generating ATS-friendly resume in LaTeX format');

    // Build comprehensive prompt for ATS-friendly LaTeX resume
    const prompt = `You are an expert resume writer specializing in ATS (Applicant Tracking System) optimization.

Generate a professional, ATS-friendly resume in LaTeX format based on the following information:

${JSON.stringify(resumeData, null, 2)}

IMPORTANT REQUIREMENTS:
1. Use clean, ATS-compatible LaTeX code (no complex formatting that breaks parsers)
2. Use standard section headers: Summary, Experience, Education, Skills, etc.
3. Use simple, readable fonts (avoid decorative fonts)
4. Use standard LaTeX document class: article
5. Include proper spacing and margins
6. Use bullet points for achievements and responsibilities
7. Ensure all dates are in consistent format (MM/YYYY)
8. Use keywords relevant to the job field
9. Avoid tables, text boxes, headers/footers, images, or graphics
10. Use \\textbf{} for bold, \\textit{} for italics
11. Structure should be: Contact Info → Summary → Experience → Education → Skills → Additional Sections

Return ONLY the complete LaTeX code, starting with \\documentclass and ending with \\end{document}.
Do NOT include any explanations, markdown formatting, or code block markers.
The output should be ready to compile with pdflatex.`;

    const startTime = Date.now();

    // Generate LaTeX resume using Qwen model
    const completion = await resumeClient.chat.completions.create({
      model: 'Qwen/Qwen2.5-72B-Instruct',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.7,
      max_tokens: 4096,
    });

    const latexCode = completion.choices[0].message.content.trim();
    const generationTime = Date.now() - startTime;
    logger.info(`Resume generated in ${generationTime}ms`);

    // Store resume in database
    const { data: resume, error: dbError } = await supabaseAdmin
      .from('resumes')
      .insert({
        user_id: userId || 'guest',
        title: resumeData.personalInfo?.name || 'Untitled Resume',
        latex_code: latexCode,
        resume_data: resumeData,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (dbError) {
      logger.error('Error storing resume:', dbError);
      return res.status(500).json({
        success: false,
        error: 'Failed to store resume',
      });
    }

    logger.info(`✓ Resume stored with ID: ${resume.id}`);

    // Send resume generation email
    if (userId && userId !== 'guest') {
      try {
        const { data: user } = await supabaseAdmin
          .from('users')
          .select('email, full_name')
          .eq('id', userId)
          .single();
        
        if (user) {
          await sendEmail(user.email, 'resumeGenerated', {
            userName: user.full_name,
            resumeTitle: resume.title,
            templateName: 'ATS-Optimized Professional',
            format: 'LaTeX PDF'
          });
          logger.info(`✓ Resume generation email sent to ${user.email}`);
        }
      } catch (emailError) {
        logger.error('Failed to send resume generation email:', emailError);
      }
    }

    return res.status(200).json({
      success: true,
      resume: {
        id: resume.id,
        latexCode,
        title: resume.title,
      },
      generationTime,
    });

  } catch (error) {
    logger.error('Error generating resume:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to generate resume',
      details: error.message,
    });
  }
};

/**
 * Get resume by ID
 */
const getResume = async (req, res) => {
  try {
    const { id } = req.params;

    const { data: resume, error } = await supabaseAdmin
      .from('resumes')
      .select('*')
      .eq('id', id)
      .single();

    if (error || !resume) {
      return res.status(404).json({
        success: false,
        error: 'Resume not found',
      });
    }

    return res.status(200).json({
      success: true,
      resume,
    });

  } catch (error) {
    logger.error('Error fetching resume:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to fetch resume',
    });
  }
};

/**
 * Update resume LaTeX code
 */
const updateResume = async (req, res) => {
  try {
    const { id } = req.params;
    const { latexCode, title } = req.body;

    const updateData = {
      updated_at: new Date().toISOString(),
    };

    if (latexCode) updateData.latex_code = latexCode;
    if (title) updateData.title = title;

    const { data: resume, error } = await supabaseAdmin
      .from('resumes')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      logger.error('Error updating resume:', error);
      return res.status(500).json({
        success: false,
        error: 'Failed to update resume',
      });
    }

    return res.status(200).json({
      success: true,
      resume,
    });

  } catch (error) {
    logger.error('Error updating resume:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to update resume',
    });
  }
};

/**
 * Get all resumes for a user
 */
const getUserResumes = async (req, res) => {
  try {
    const { userId } = req.params;

    if (!userId || userId === 'null' || userId === 'undefined') {
      return res.status(200).json({
        success: true,
        resumes: [],
      });
    }

    const { data: resumes, error } = await supabaseAdmin
      .from('resumes')
      .select('id, title, created_at, updated_at')
      .eq('user_id', userId)
      .order('updated_at', { ascending: false });

    if (error) {
      logger.error('Error fetching resumes:', error);
      return res.status(200).json({
        success: true,
        resumes: [],
      });
    }

    return res.status(200).json({
      success: true,
      resumes: resumes || [],
    });

  } catch (error) {
    logger.error('Error fetching resumes:', error);
    return res.status(200).json({
      success: true,
      resumes: [],
    });
  }
};

/**
 * Delete resume
 */
const deleteResume = async (req, res) => {
  try {
    const { id } = req.params;

    const { error } = await supabaseAdmin
      .from('resumes')
      .delete()
      .eq('id', id);

    if (error) {
      logger.error('Error deleting resume:', error);
      return res.status(500).json({
        success: false,
        error: 'Failed to delete resume',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Resume deleted successfully',
    });

  } catch (error) {
    logger.error('Error deleting resume:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to delete resume',
    });
  }
};

/**
 * Compile LaTeX to PDF and return as binary
 */
const compileToPDF = async (req, res) => {
  try {
    const { id } = req.params;

    // Fetch resume from database
    const { data: resume, error } = await supabaseAdmin
      .from('resumes')
      .select('latex_code, title')
      .eq('id', id)
      .single();

    if (error || !resume) {
      return res.status(404).json({
        success: false,
        error: 'Resume not found',
      });
    }

    logger.info(`Compiling resume ${id} to PDF`);

    // Compile LaTeX to PDF
    const pdfBuffer = await latexCompiler.compileToPDF(resume.latex_code, id);

    // Set headers for PDF response
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `inline; filename="${resume.title || 'resume'}.pdf"`);
    res.setHeader('Content-Length', pdfBuffer.length);

    // Send PDF buffer
    return res.send(pdfBuffer);

  } catch (error) {
    logger.error('Error compiling LaTeX to PDF:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to compile PDF',
      details: error.message,
    });
  }
};

/**
 * Compile LaTeX code to PDF (for preview during editing)
 */
const previewPDF = async (req, res) => {
  try {
    const { latexCode } = req.body;

    if (!latexCode) {
      return res.status(400).json({
        success: false,
        error: 'LaTeX code is required',
      });
    }

    logger.info('Compiling LaTeX preview to PDF');

    // Use a temporary ID for preview
    const tempId = `preview_${Date.now()}`;
    const pdfBuffer = await latexCompiler.compileToPDF(latexCode, tempId);

    // Set headers for PDF response
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'inline; filename="preview.pdf"');
    res.setHeader('Content-Length', pdfBuffer.length);

    // Send PDF buffer
    return res.send(pdfBuffer);

  } catch (error) {
    logger.error('Error compiling preview PDF:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to compile preview PDF',
      details: error.message,
    });
  }
};

module.exports = {
  generateResume,
  getResume,
  updateResume,
  getUserResumes,
  deleteResume,
  compileToPDF,
  previewPDF,
};
