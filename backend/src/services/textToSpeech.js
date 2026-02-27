const { hf } = require('../config/huggingface');

/**
 * Convert text to speech using Hugging Face Bark model
 */
async function textToSpeech(text, options = {}) {
  try {
    const model = options.model || 'suno/bark';
    
    // Generate speech
    const audioBlob = await hf.textToSpeech({
      model: model,
      inputs: text,
    });

    // Convert blob to buffer
    const audioBuffer = Buffer.from(await audioBlob.arrayBuffer());

    return audioBuffer;
  } catch (error) {
    console.error('Text-to-speech error:', error);
    throw new Error('Failed to generate speech');
  }
}

/**
 * Convert text to speech with streaming (chunked)
 */
async function textToSpeechStream(text, chunkSize = 200) {
  try {
    // Split text into sentences for better speech quality
    const sentences = text.match(/[^.!?]+[.!?]+/g) || [text];
    const audioChunks = [];

    for (const sentence of sentences) {
      const audioBuffer = await textToSpeech(sentence.trim());
      audioChunks.push(audioBuffer);
    }

    return audioChunks;
  } catch (error) {
    console.error('TTS streaming error:', error);
    throw error;
  }
}

/**
 * Alternative: Use OpenAI TTS (if user has API key)
 */
async function textToSpeechOpenAI(text) {
  // This is a placeholder for OpenAI TTS integration
  // Uncomment if user prefers OpenAI over Hugging Face
  /*
  const OpenAI = require('openai');
  const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  
  const mp3 = await openai.audio.speech.create({
    model: "tts-1",
    voice: "alloy",
    input: text,
  });
  
  return Buffer.from(await mp3.arrayBuffer());
  */
  throw new Error('OpenAI TTS not configured');
}

module.exports = {
  textToSpeech,
  textToSpeechStream,
};
