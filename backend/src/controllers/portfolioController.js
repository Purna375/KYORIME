const { supabaseAdmin } = require('../config/supabase');
const logger = require('../utils/logger');
const zlib = require('zlib');
const { promisify } = require('util');
const { OpenAI } = require('openai'); // Keep for compatibility if needed, but we use Groq SDK primarily
const Groq = require('groq-sdk');
const pdfParse = require('pdf-parse');
const mammoth = require('mammoth');
const { getModernPortfolioTemplate } = require('../utils/portfolioTemplates');
const { sendEmail } = require('../../services/emailService');

const gzip = promisify(zlib.gzip);
const gunzip = promisify(zlib.gunzip);

// Initialize Groq
const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

logger.info('✓ Groq model initialized');

logger.info('✓ Qwen model initialized via Hugging Face Router');

/**
 * Compress text data using gzip
 */
const compressData = async (data) => {
  try {
    const buffer = await gzip(data);
    return buffer.toString('base64');
  } catch (error) {
    logger.error('Compression error:', error);
    throw error;
  }
};

/**
 * Decompress gzipped data
 */
const decompressData = async (compressedData) => {
  try {
    const buffer = Buffer.from(compressedData, 'base64');
    const decompressed = await gunzip(buffer);
    return decompressed.toString('utf-8');
  } catch (error) {
    logger.error('Decompression error:', error);
    throw error;
  }
};

/**
 * Generate portfolio website code
 */
const generatePortfolio = async (req, res) => {
  try {
    let { formData, theme = 'modern', userId } = req.body;

    // Parse formData if it came as a string (multipart/form-data)
    if (typeof formData === 'string') {
      try {
        formData = JSON.parse(formData);
      } catch (e) {
        formData = {};
      }
    }

    // Handle File Upload (Resume)
    if (req.file) {
      logger.info(`Processing resume: ${req.file.originalname}`);
      let resumeText = '';

      try {
        if (req.file.mimetype === 'application/pdf') {
          const data = await pdfParse(req.file.buffer);
          resumeText = data.text;
        } else if (req.file.mimetype.includes('wordprocessingml')) {
          const result = await mammoth.extractRawText({ buffer: req.file.buffer });
          resumeText = result.value;
        }

        // Extract basic info using AI if formData is empty
        if (resumeText && (!formData || !formData.fullName)) {
          // We will let the main generation prompt handle extraction implicitly 
          // by feeding it the resume text as context.
          formData = { ...formData, resumeContext: resumeText };
        }
      } catch (err) {
        logger.error('Resmue parse error:', err);
      }
    }

    // Validate required fields (unless we have a resume context)
    if ((!formData || !formData.fullName) && !formData?.resumeContext) {
      return res.status(400).json({
        success: false,
        error: 'Please provide either a resume or your full name',
      });
    }

    // Create optimized prompt
    const context = formData?.resumeContext
      ? `This is the user's resume content. Extract relevant details (Name, Skills, Experience, Projects) and use them to build the portfolio:
         ${formData.resumeContext.substring(0, 10000)}`
      : `Personal Information:
         - Name: ${formData.fullName}
         - Title: ${formData.title || 'Developer'}
         - Bio: ${formData.bio || 'Passionate developer'}
         - Skills: ${formData.skills || ''}
         - Projects: ${formData.projects || ''}
         - Experience: ${formData.experience || ''}
         - Education: ${formData.education || ''}
         - Socials: ${JSON.stringify(formData.socialLinks || {})}`;

    const prompt = `You are a Data Extraction Specialist.
    TASK: Extract structured JSON data from the resume context below for a personal portfolio website.
    
    CONTEXT:
    ${context}

    CRITICAL INSTRUCTIONS:
    1.  **Strict JSON Only**: No markdown, no preamble.
    2.  **Professional Tone**: Rewrite descriptions to be punchy, high-impact, and professional.
    3.  **Missing Data**: If specific details (like specific project links) are missing, infer plausible placeholders or leave empty strings, but do NOT omit the keys.
    
    OUTPUT FORMAT (JSON):
    {
      "personal": {
        "name": "Extracted Name",
        "role": "Professional Title (e.g. Senior Full Stack Engineer)",
        "email": "extracted@email.com",
        "socials": { "github": "url", "linkedin": "url" }
      },
      "hero": {
        "headline": "A punchy, creative 5-7 word headline describing the person (e.g. 'Crafting Digital Experiences with Code').",
        "subheadline": "A 1-sentence bio intro."
      },
      "about": {
        "text": "2-3 paragraphs describing their background, passion, and expertise. Split with \\n for newlines."
      },
      "projects": [
        {
          "title": "Project Name",
          "description": "2 sentence description.",
          "technologies": ["React", "Node", "etc"],
          "year": "202x"
        }
        // Extract top 3-4 projects
      ],
      "skills": ["JavaScript", "React", "etc"],
      "contact": {
        "message": "A welcoming closing statement inviting collaboration."
      }
    }`;

    logger.info('Extracting portfolio data with Groq Llama3-70b...');

    const startTime = Date.now();

    // Generate JSON Data
    let portfolioData;
    try {
      const completion = await groq.chat.completions.create({
        model: 'llama-3.3-70b-versatile',
        messages: [
          { role: 'system', content: 'You are a precise data extraction API.' },
          { role: 'user', content: prompt }
        ],
        temperature: 0.3, // Lower temperature for extraction accuracy
        max_tokens: 4000,
        response_format: { type: 'json_object' },
      });

      const jsonStr = completion.choices[0].message.content;
      portfolioData = JSON.parse(jsonStr);
      logger.info('✓ Data extracted successfully');

    } catch (aiError) {
      logger.error('Groq extraction error:', aiError);
      return res.status(500).json({ success: false, error: 'Failed to analyze resume data.' });
    }

    // Generate HTML using the robust template
    logger.info('Generating HTML from template...');
    const portfolioCode = {
      html: getModernPortfolioTemplate(portfolioData, theme),
      css: "/* Tailwind handles styling */",
      js: "// Interactive elements handled by inline scripts"
    };

    // Compress the code
    logger.info('Compressing code...');
    const compressStart = Date.now();

    const [compressedHtml, compressedCss, compressedJs] = await Promise.all([
      compressData(portfolioCode.html),
      compressData(portfolioCode.css),
      compressData(portfolioCode.js),
    ]);

    const compressionTime = Date.now() - compressStart;
    logger.info(`Compression completed in ${compressionTime}ms`);

    // Calculate compression ratio
    const originalSize = portfolioCode.html.length + portfolioCode.css.length + portfolioCode.js.length;
    const compressedSize = compressedHtml.length + compressedCss.length + compressedJs.length;
    const compressionRatio = ((1 - compressedSize / originalSize) * 100).toFixed(2);

    logger.info(`Compression ratio: ${compressionRatio}% (${originalSize} -> ${compressedSize} bytes)`);

    // Save to database
    const portfolioId = `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    let dbSaved = false;
    if (supabaseAdmin) {
      try {
        const { data: portfolio, error: dbError } = await supabaseAdmin
          .from('portfolios')
          .insert({
            id: portfolioId,
            user_id: userId || null,
            title: `${formData.fullName}'s Portfolio`,
            form_data: formData,
            html_code: compressedHtml,
            css_code: compressedCss,
            js_code: compressedJs,
            theme,
            is_compressed: true,
          })
          .select()
          .single();

        if (dbError) {
          logger.warn('Database save skipped:', dbError.message);
          logger.info('Continuing without database storage (table may not exist yet)');
        } else {
          dbSaved = true;
          logger.info(`✓ Portfolio saved to database: ${portfolioId}`);
        }
      } catch (dbError) {
        logger.warn('Database save error:', dbError.message || dbError);
        logger.info('Continuing without database storage');
      }
    }

    const totalTime = Date.now() - startTime;
    logger.info(`✓ Total generation time: ${totalTime}ms`);

    // Send portfolio created email
    if (userId && dbSaved) {
      try {
        const { data: user } = await supabaseAdmin
          .from('users')
          .select('email, full_name')
          .eq('id', userId)
          .single();
        
        if (user) {
          await sendEmail(user.email, 'portfolioCreated', {
            userName: user.full_name,
            portfolioUrl: `${process.env.FRONTEND_URL}/portfolio/${portfolioId}`,
            theme: theme
          });
          logger.info(`✓ Portfolio created email sent to ${user.email}`);
        }
      } catch (emailError) {
        logger.error('Failed to send portfolio email:', emailError);
      }
    }

    return res.status(200).json({
      success: true,
      portfolio: {
        id: portfolioId,
        formData,
        code: portfolioCode, // Return uncompressed for frontend
        theme,
        createdAt: new Date().toISOString(),
        compressionRatio,
        generationTime: totalTime,
        savedToDatabase: dbSaved,
      },
    });

  } catch (error) {
    logger.error('Error generating portfolio:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to generate portfolio. Please try again.',
    });
  }
};

/**
 * Fetch portfolio by ID
 */
const getPortfolio = async (req, res) => {
  try {
    const { id } = req.params;

    // Try database first
    try {
      const { data: portfolio, error: dbError } = await supabaseAdmin
        .from('portfolios')
        .select('*')
        .eq('id', id)
        .single();

      if (!dbError && portfolio) {
        // Decompress code
        const [html, css, js] = await Promise.all([
          portfolio.is_compressed ? decompressData(portfolio.html_code) : portfolio.html_code,
          portfolio.is_compressed ? decompressData(portfolio.css_code) : portfolio.css_code,
          portfolio.is_compressed ? decompressData(portfolio.js_code) : portfolio.js_code,
        ]);

        return res.status(200).json({
          success: true,
          portfolio: {
            id: portfolio.id,
            formData: portfolio.form_data,
            code: { html, css, js },
            theme: portfolio.theme,
            createdAt: portfolio.created_at,
          },
        });
      }
    } catch (dbError) {
      logger.error('Database fetch error:', dbError);
    }

    // If not found in DB, return error
    return res.status(404).json({
      success: false,
      error: 'Portfolio not found',
    });

  } catch (error) {
    logger.error('Error fetching portfolio:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to fetch portfolio',
    });
  }
};

module.exports = {
  generatePortfolio,
  getPortfolio,
};
