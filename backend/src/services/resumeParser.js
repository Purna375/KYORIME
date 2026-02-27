const pdfParse = require('pdf-parse');
const { groq } = require('../config/groq');
const crypto = require('crypto');

/**
 * Parse resume text and extract structured data using AI
 */
async function parseResumeText(resumeText) {
  try {
    const completion = await groq.chat.completions.create({
      messages: [
        {
          role: 'system',
          content: `You are a resume parser. Extract structured data from the resume text.
Return a JSON object with this exact structure:
{
  "personal": {"name": "", "email": "", "phone": "", "location": ""},
  "summary": "Brief professional summary",
  "skills": {
    "technical": ["skill1", "skill2"],
    "soft": ["skill1", "skill2"]
  },
  "experience": [
    {
      "company": "",
      "role": "",
      "duration": "",
      "description": "",
      "achievements": ["achievement1"]
    }
  ],
  "education": [
    {"degree": "", "institution": "", "year": ""}
  ],
  "certifications": ["cert1"],
  "projects": [
    {"name": "", "description": "", "technologies": ["tech1"]}
  ]
}`,
        },
        {
          role: 'user',
          content: `Parse this resume and return structured JSON:\n\n${resumeText}`,
        },
      ],
      model: 'llama-3.3-70b-versatile',
      temperature: 0.3,
      response_format: { type: 'json_object' },
    });

    const parsedData = JSON.parse(completion.choices[0].message.content);
    return parsedData;
  } catch (error) {
    console.error('Resume parsing error:', error);
    throw new Error('Failed to parse resume');
  }
}

/**
 * Parse PDF file and extract text with multiple fallback strategies
 */
async function parsePdfResume(fileBuffer, fileName) {
  let text = '';
  const debugMeta = { 
    filename: fileName, 
    byteLength: fileBuffer.length, 
    method: 'unknown', 
    extractedLength: 0, 
    fallback: false 
  };

  try {
    console.log('[PDF Parser] Starting PDF parsing, buffer size:', fileBuffer.length);
    
    // Try pdf-parse with different export patterns
    const invokePdfParse = async () => {
      try {
        // Try as direct function call (v1.x)
        if (typeof pdfParse === 'function') {
          return await pdfParse(fileBuffer);
        }
        
        // Try default export
        if (typeof pdfParse.default === 'function') {
          return await pdfParse.default(fileBuffer);
        }
        
        // Try parse method
        if (typeof pdfParse.parse === 'function') {
          return await pdfParse.parse(fileBuffer);
        }
        
        // Try default.parse
        if (pdfParse.default && typeof pdfParse.default.parse === 'function') {
          return await pdfParse.default.parse(fileBuffer);
        }
        
        // No known callable export found
        const keys = Object.keys(pdfParse || {});
        throw new Error(`No callable export found on pdf-parse module. Available keys: ${keys.join(', ')}`);
      } catch (e) {
        e.moduleKeys = Object.keys(pdfParse || {});
        throw e;
      }
    };

    const data = await invokePdfParse();
    text = data?.text || '';
    debugMeta.method = 'pdf-parse';
    debugMeta.extractedLength = text.length;
    
  } catch (err) {
    console.error('[PDF Parser] pdf-parse failed, trying fallback:', err.message);
    
    // Fallback: try to decode as utf-8 text
    try {
      text = fileBuffer.toString('utf8');
      debugMeta.fallback = true;
      debugMeta.method = 'utf8-fallback';
      debugMeta.extractedLength = text.length;
    } catch (fallbackErr) {
      console.error('[PDF Parser] Fallback also failed:', fallbackErr);
      throw new Error('Failed to extract text from PDF using all methods');
    }
  }

  // Trim and reduce excessive whitespace
  text = text.replace(/\s{2,}/g, ' ').trim();
  debugMeta.extractedLength = text.length;
  debugMeta.preview = text.slice(0, 1000);

  console.log('[PDF Parser] Debug:', JSON.stringify(debugMeta));
  console.log('[PDF Parser] Preview:', debugMeta.preview.replace(/\n/g, ' '));

  if (!text || text.length < 50) {
    throw new Error('Extracted text is too short or empty. PDF may be corrupted or image-based.');
  }

  return text;
}

/**
 * Generate hash for resume to detect duplicates
 */
function generateResumeHash(resumeText) {
  return crypto.createHash('sha256').update(resumeText).digest('hex');
}

/**
 * Main function to process resume
 */
async function processResume(fileBuffer, fileName) {
  try {
    // Extract text from PDF
    const resumeText = await parsePdfResume(fileBuffer);

    // Parse text into structured data
    const parsedData = await parseResumeText(resumeText);

    // Generate hash
    const fileHash = generateResumeHash(resumeText);

    return {
      resumeName: fileName,
      resumeText,
      parsedData,
      fileHash,
    };
  } catch (error) {
    console.error('Resume processing error:', error);
    throw error;
  }
}

module.exports = {
  parseResumeText,
  parsePdfResume,
  generateResumeHash,
  processResume,
};
