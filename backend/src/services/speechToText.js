const { groq } = require('../config/groq');
const fs = require('fs');
const path = require('path');

/**
 * Transcribe audio to text using Groq Whisper
 */
async function transcribeAudio(audioBuffer, language = 'en') {
  try {
    // Groq Whisper requires file upload
    // Save buffer temporarily
    const tempPath = path.join(__dirname, '../../temp', `audio-${Date.now()}.webm`);
    
    // Ensure temp directory exists
    const tempDir = path.join(__dirname, '../../temp');
    if (!fs.existsSync(tempDir)) {
      fs.mkdirSync(tempDir, { recursive: true });
    }
    
    fs.writeFileSync(tempPath, audioBuffer);

    // Transcribe using Groq Whisper
    const transcription = await groq.audio.transcriptions.create({
      file: fs.createReadStream(tempPath),
      model: 'whisper-large-v3',
      language: language,
      response_format: 'verbose_json',
    });

    // Clean up temp file
    fs.unlinkSync(tempPath);

    return {
      text: transcription.text,
      duration: transcription.duration,
      language: transcription.language,
    };
  } catch (error) {
    console.error('Speech-to-text error:', error);
    throw new Error('Failed to transcribe audio');
  }
}

/**
 * Transcribe audio stream (real-time)
 */
async function transcribeAudioStream(audioChunks) {
  try {
    // Combine chunks into single buffer
    const audioBuffer = Buffer.concat(audioChunks);
    
    // Transcribe
    return await transcribeAudio(audioBuffer);
  } catch (error) {
    console.error('Stream transcription error:', error);
    throw error;
  }
}

/**
 * Analyze speech for filler words and speaking pace
 */
function analyzeSpeech(transcription, duration) {
  const text = transcription.toLowerCase();
  
  // Count filler words
  const fillerWords = ['um', 'uh', 'like', 'you know', 'so', 'actually', 'basically', 'literally'];
  let fillerCount = 0;
  
  fillerWords.forEach(filler => {
    const regex = new RegExp(`\\b${filler}\\b`, 'gi');
    const matches = text.match(regex);
    if (matches) {
      fillerCount += matches.length;
    }
  });

  // Calculate word count and speaking pace
  const words = text.split(/\s+/).filter(word => word.length > 0);
  const wordCount = words.length;
  const speakingPace = duration > 0 ? Math.round((wordCount / duration) * 60) : 0; // words per minute

  return {
    wordCount,
    fillerWordsCount: fillerCount,
    speakingPace,
    duration,
  };
}

module.exports = {
  transcribeAudio,
  transcribeAudioStream,
  analyzeSpeech,
};
