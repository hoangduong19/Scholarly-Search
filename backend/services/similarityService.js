const Tesseract = require('tesseract.js');
const axios = require('axios');

/**
 * Extract text from image buffer using OCR
 * @param {Buffer} imageBuffer - Image buffer
 * @returns {Promise<string>} Extracted text
 */
async function extractTextFromImage(imageBuffer) {
  try {
    console.log('🔍 Starting OCR processing...');
    
    const worker = await Tesseract.createWorker('eng');
    const { data: { text } } = await worker.recognize(imageBuffer);
    await worker.terminate();
    
    console.log('✅ OCR processing completed');
    return text.trim();
  } catch (error) {
    console.error('❌ OCR processing failed:', error);
    throw new Error('Failed to extract text from image');
  }
}

/**
 * Generate embedding for text using external service
 * @param {string} text - Input text
 * @returns {Promise<number[]>} Embedding vector
 */
async function generateEmbedding(text) {
  try {
    console.log('🧠 Generating embedding for text...');
    
    // For production, you'd use a real embedding service like OpenAI's text-embedding-ada-002
    // This is a mock implementation that returns a dummy 384-dimensional vector
    if (process.env.NODE_ENV === 'production' && process.env.OPENAI_API_KEY) {
      const response = await axios.post(
        'https://api.openai.com/v1/embeddings',
        {
          model: 'text-embedding-ada-002',
          input: text
        },
        {
          headers: {
            'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
            'Content-Type': 'application/json'
          }
        }
      );
      
      return response.data.data[0].embedding;
    } else {
      // Mock embedding for development
      const mockEmbedding = new Array(384).fill(0).map(() => Math.random() - 0.5);
      console.log('🔧 Using mock embedding (development mode)');
      return mockEmbedding;
    }
  } catch (error) {
    console.error('❌ Embedding generation failed:', error);
    throw new Error('Failed to generate text embedding');
  }
}

/**
 * Calculate cosine similarity between two vectors
 * @param {number[]} vecA - First vector
 * @param {number[]} vecB - Second vector
 * @returns {number} Similarity score between 0 and 1
 */
function calculateCosineSimilarity(vecA, vecB) {
  if (vecA.length !== vecB.length) {
    throw new Error('Vectors must have the same length');
  }

  let dotProduct = 0;
  let normA = 0;
  let normB = 0;

  for (let i = 0; i < vecA.length; i++) {
    dotProduct += vecA[i] * vecB[i];
    normA += vecA[i] * vecA[i];
    normB += vecB[i] * vecB[i];
  }

  normA = Math.sqrt(normA);
  normB = Math.sqrt(normB);

  if (normA === 0 || normB === 0) {
    return 0;
  }

  return dotProduct / (normA * normB);
}

/**
 * Preprocess text for better similarity matching
 * @param {string} text - Input text
 * @returns {string} Preprocessed text
 */
function preprocessText(text) {
  return text
    .toLowerCase()
    .replace(/[^\w\s\-\+\=\(\)\/\*\.\,]/g, '') // Keep math symbols
    .replace(/\s+/g, ' ')
    .trim();
}

module.exports = {
  extractTextFromImage,
  generateEmbedding,
  calculateCosineSimilarity,
  preprocessText
};
