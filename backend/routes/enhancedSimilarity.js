const express = require('express');
const multer = require('multer');
const Joi = require('joi');
const enhancedSimilarityService = require('../services/enhancedSimilarityService');

const router = express.Router();

// Configure multer for file uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    // ⚠️ CRITICAL: Tesseract does NOT support PDF natively. 
    // If you want to support PDF, you need a PDF-to-Image converter first.
    const allowedTypes = /jpeg|jpg|png|gif|bmp/; 
    const extname = allowedTypes.test(file.originalname.toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only image files (JPEG, PNG, GIF, BMP) are allowed. PDFs require conversion.'));
    }
  }
});

// Validation schema for filters
const filtersSchema = Joi.object({
  grade: Joi.string().optional(),
  subject: Joi.string().optional(),
  topic: Joi.string().optional(),
  difficulty: Joi.string().optional(),
  maxResults: Joi.number().integer().min(1).max(100).default(50),
  source: Joi.string().optional(), // toanmath.com, khanacademy.org, etc.
  language: Joi.string().optional(), // vietnamese, english, all
  problemType: Joi.string().optional() // equation, geometry, etc.
});

// POST /api/v1/enhanced-similarity/image
// Enhanced image search with web integration
// POST /api/v1/enhanced-similarity/image
router.post('/image', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const { error, value: filters } = filtersSchema.validate(req.body);
    if (error) return res.status(400).json({ error: error.details[0].message });

    // Ensure the service call is wrapped in the service itself or here
    const results = await enhancedSimilarityService.searchByImageWeb(
      req.file.buffer, 
      filters
    );

    res.json({ success: true, data: results });

  } catch (error) {
    console.error('Image search error:', error);
    res.status(500).json({ 
      error: 'Processing failed', 
      message: error.message.includes('pixRead') ? 'Invalid image format' : error.message 
    });
  }
});

// POST /api/v1/enhanced-similarity/text
// Enhanced text search with web integration
router.post('/text', async (req, res) => {
  try {
    const schema = Joi.object({
      text: Joi.string().required().min(10),
      filters: filtersSchema.optional()
    });
    
    const { error, value } = schema.validate(req.body);
    if (error) return res.status(400).json({ error: error.details[0].message });

    const { text, filters = {} } = value;

    // 🛑 FIX: Do NOT use searchByImageWeb for raw text.
    // Sending Buffer.from(text) to an OCR function causes the "Unknown format" crash.
    // Use a text-specific search function in your service instead.
    const results = await enhancedSimilarityService.searchByTextWeb(
      text, 
      filters
    );

    res.json({ success: true, data: results });

  } catch (error) {
    console.error('Text search error:', error);
    res.status(500).json({ error: 'Text search failed', message: error.message });
  }
});

// GET /api/v1/enhanced-similarity/analyze
// Analyze text for math concepts (without web search)
router.post('/analyze', async (req, res) => {
  try {
    const schema = Joi.object({
      text: Joi.string().required().min(5)
    });
    
    const { error, value } = schema.validate(req.body);
    if (error) {
      return res.status(400).json({
        error: 'Validation error',
        message: error.details[0].message
      });
    }

    const { text } = value;
    
    // Analyze math concepts
    const concepts = enhancedSimilarityService.analyzeMathConcepts(text);
    
    // Build potential search queries
    const queries = enhancedSimilarityService.buildSearchQueries(text, concepts, {});
    
    res.json({
      success: true,
      text: text.substring(0, 200) + (text.length > 200 ? '...' : ''),
      concepts,
      suggestedQueries: queries,
      message: 'Text analyzed successfully'
    });

  } catch (error) {
    console.error('Text analysis error:', error);
    res.status(500).json({
      error: 'Analysis failed',
      message: error.message
    });
  }
});

module.exports = router;
