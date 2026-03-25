const express = require('express');
const Joi = require('joi');
const Test = require('../models/Test');

const router = express.Router();

// Validation schema for search parameters
const searchSchema = Joi.object({
  grade: Joi.string().optional(),
  city: Joi.string().optional(),
  subject: Joi.string().optional(),
  topic: Joi.string().optional(),
  examType: Joi.string().optional(),
  year: Joi.number().integer().min(1900).max(2100).optional(),
  sourceWebsite: Joi.string().optional().uri()
});

// GET /api/v1/search/tests
router.get('/tests', async (req, res) => {
  try {
    // Validate query parameters
    const { error, value } = searchSchema.validate(req.query);
    if (error) {
      return res.status(400).json({
        error: 'Invalid search parameters',
        details: error.details.map(detail => detail.message)
      });
    }

    // Perform search
    const tests = await Test.search(value);

    res.status(200).json(tests);
  } catch (error) {
    console.error('Search error:', error);
    res.status(500).json({
      error: 'Server error',
      message: 'Failed to search tests'
    });
  }
});

module.exports = router;
