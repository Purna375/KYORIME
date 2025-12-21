const { supabaseAdmin } = require('../config/supabase');
const logger = require('../utils/logger');
const zlib = require('zlib');
const { promisify } = require('util');
const { OpenAI } = require('openai');

const gzip = promisify(zlib.gzip);
const gunzip = promisify(zlib.gunzip);

// Initialize Qwen via Hugging Face Router
const client = new OpenAI({
  baseURL: 'https://router.huggingface.co/v1',
  apiKey: process.env.HUGGINGFACE_API_KEY,
});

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
    const { formData, theme = 'modern', userId } = req.body;

    // Validate required fields
    if (!formData || !formData.fullName) {
      return res.status(400).json({
        success: false,
        error: 'Please provide at least your full name',
      });
    }

    // Create optimized prompt (shorter, more focused)
    const prompt = `You are a serior UI Designer. Generate a modern, responsive portfolio website.

CRITICAL: Return ONLY valid JSON with no markdown, no explanations, no extra text.
Format: {"html":"...","css":"...","js":"..."}

Personal Information:
- Name: ${formData.fullName}
- Title: ${formData.title || 'Developer'}
- Email: ${formData.email || 'contact@example.com'}
- Bio: ${formData.bio || 'Passionate developer building amazing projects'}
- Skills: ${formData.skills || 'JavaScript, React, Node.js'}
- GitHub: ${formData.socialLinks?.github || ''}
- LinkedIn: ${formData.socialLinks?.linkedin || ''}

Requirements:
1. Fully responsive (mobile, tablet, desktop)
2. Modern CSS animations (fade-in, slide-in on scroll)
3. Dark theme with gradients
4. Sections: Hero, About, Skills, Projects, Contact
5. Smooth scroll navigation
6. Mobile hamburger menu
7. Contact form with validation
8. Theme toggle button (dark/light)

CSS Requirements:
- Use CSS Grid and Flexbox
- Glassmorphism effects
- Smooth transitions
- Gradient backgrounds
- Mobile-first approach

JavaScript Requirements:
- Smooth scroll
- Intersection Observer for animations
- Theme toggle
- Mobile menu toggle
- Form validation

Return ONLY this JSON structure with complete code:
{"html":"<!DOCTYPE html><html>...</html>","css":"/* Complete CSS */","js":"// Complete JS"}`;

    logger.info('Generating portfolio with Qwen Coder...');
    
    const startTime = Date.now();

    // Generate with Qwen model for better code quality
    let aiResponse;
    try {
      const completion = await client.chat.completions.create({
        model: 'Qwen/Qwen2.5-Coder-32B-Instruct',
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.7,
        max_tokens: 8192,
        response_format: { type: 'json_object' }, // Force JSON response
      });
      
      aiResponse = completion.choices[0].message.content;
    } catch (aiError) {
      logger.error('Qwen API error details:', {
        message: aiError.message,
        status: aiError.status,
        statusText: aiError.statusText,
      });
      
      return res.status(500).json({
        success: false,
        error: 'AI generation failed. Please try again.',
        details: aiError.message,
      });
    }
    
    const generationTime = Date.now() - startTime;
    logger.info(`✓ Generation completed in ${generationTime}ms`);

    // Parse response (Gemini returns pure JSON with responseMimeType setting)
    let portfolioCode;
    try {
      // Since we set responseMimeType to "application/json", response should be valid JSON
      portfolioCode = JSON.parse(aiResponse.trim());
      
      // Validate required fields
      if (!portfolioCode.html || !portfolioCode.css || !portfolioCode.js) {
        throw new Error('Missing code components: ' + 
          `html=${!!portfolioCode.html}, css=${!!portfolioCode.css}, js=${!!portfolioCode.js}`);
      }
      
      logger.info('✓ Code parsed and validated successfully');
      
    } catch (parseError) {
      logger.error('Parse error:', parseError.message);
      logger.error('Response length:', aiResponse.length);
      logger.error('First 500 chars:', aiResponse.substring(0, 500));
      logger.error('Last 500 chars:', aiResponse.substring(Math.max(0, aiResponse.length - 500)));
      
      return res.status(500).json({
        success: false,
        error: 'Failed to parse generated code. Please try again.',
        details: parseError.message,
      });
    }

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
