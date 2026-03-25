const express = require('express');
const multer = require('multer');
const Joi = require('joi');
const Test = require('../models/Test');
const { extractTextFromImage, generateEmbedding } = require('../services/similarityService');

const router = express.Router();

// Configure multer for image uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE) || 10 * 1024 * 1024 // 10MB default
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/bmp', 'application/pdf'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only images and PDFs are allowed.'), false);
    }
  }
});

// Validation schema for text similarity
const textSimilaritySchema = Joi.object({
  text: Joi.string().required().min(10).max(10000)
});

// POST /api/v1/similarity/image
router.post('/image', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        error: 'Invalid image input',
        message: 'No image file provided'
      });
    }

    // Extract text from image using OCR
    const extractedText = await extractTextFromImage(req.file.buffer);
    
    if (!extractedText || extractedText.trim().length < 10) {
      return res.status(400).json({
        error: 'OCR processing failed',
        message: 'Could not extract readable text from the image'
      });
    }

    // Generate embedding for the extracted text
    const embedding = await generateEmbedding(extractedText);

    // Find similar tests
    const similarTests = await Test.findSimilar(embedding, 20);

    // Categorize results
    const results = categorizeSimilarityResults(similarTests, embedding);

    res.status(200).json(results);
  } catch (error) {
    console.error('Image similarity error:', error);
    res.status(500).json({
      error: 'Server error',
      message: 'Failed to process image similarity search'
    });
  }
});

// POST /api/v1/similarity/text
router.post('/text', async (req, res) => {
  try {
    // Validate request body
    const { error, value } = textSimilaritySchema.validate(req.body);
    if (error) {
      return res.status(400).json({
        error: 'Invalid text input',
        details: error.details.map(detail => detail.message)
      });
    }

    // Generate embedding for the input text
    const embedding = await generateEmbedding(value.text);

    // Find similar tests
    const similarTests = await Test.findSimilar(embedding, 20);

    // Categorize results
    const results = categorizeSimilarityResults(similarTests, embedding);

    res.status(200).json(results);
  } catch (error) {
    console.error('Text similarity error:', error);
    res.status(500).json({
      error: 'Server error',
      message: 'Failed to process text similarity search'
    });
  }
});

// Helper function to categorize similarity results
function categorizeSimilarityResults(similarTests, queryEmbedding) {
  const exactMatches = [];
  const nearMatches = [];
  const topicMatches = [];

  similarTests.forEach(test => {
    const similarity = test.similarity_score;
    
    // Remove similarity_score from the returned object
    const { similarity_score, ...testData } = test;
    
    if (similarity >= 0.95) {
      exactMatches.push(testData);
    } else if (similarity >= 0.80) {
      nearMatches.push(testData);
    } else if (similarity >= 0.60) {
      topicMatches.push(testData);
    }
  });

  return {
    exactMatches: exactMatches.slice(0, 5),  // Limit to top 5
    nearMatches: nearMatches.slice(0, 10),  // Limit to top 10
    topicMatches: topicMatches.slice(0, 10)  // Limit to top 10
  };
}

module.exports = router;
