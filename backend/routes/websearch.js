const express = require('express');
const Joi = require('joi');
const webSearchService = require('../services/webSearchService');

const router = express.Router();

// Validation schema
const searchSchema = Joi.object({
  query: Joi.string().required().min(3),
  grade: Joi.string().optional(),
  subject: Joi.string().optional(),
  topic: Joi.string().optional(),
  maxResults: Joi.number().integer().min(1).max(20).default(10)
});

// POST /api/v1/websearch/problems
// Search for math problems from educational websites
router.post('/problems', async (req, res) => {
  try {
    // Validate input
    const { error, value } = searchSchema.validate(req.body);
    if (error) {
      return res.status(400).json({
        error: 'Validation error',
        message: error.details[0].message
      });
    }

    const { query, grade, subject, topic, maxResults } = value;
    
    // Search web for math problems
    const searchResults = await webSearchService.searchMathProblems(query, {
      grade,
      subject,
      topic
    });

    // Limit results
    const limitedResults = searchResults.slice(0, maxResults);

    res.json({
      success: true,
      query,
      filters: { grade, subject, topic },
      results: limitedResults,
      total: searchResults.length
    });

  } catch (error) {
    console.error('Web search error:', error);
    res.status(500).json({
      error: 'Search failed',
      message: error.message
    });
  }
});

// GET /api/v1/websearch/problems/:url/extract
// Extract specific problems from a webpage
router.get('/problems/extract', async (req, res) => {
  try {
    const { url } = req.query;
    
    if (!url) {
      return res.status(400).json({
        error: 'URL required',
        message: 'Please provide a URL to extract problems from'
      });
    }

    // Validate URL format
    try {
      new URL(url);
    } catch {
      return res.status(400).json({
        error: 'Invalid URL',
        message: 'Please provide a valid URL'
      });
    }

    const problems = await webSearchService.extractProblemsFromPage(url);

    res.json({
      success: true,
      url,
      problems,
      count: problems.length
    });

  } catch (error) {
    console.error('Problem extraction error:', error);
    res.status(500).json({
      error: 'Extraction failed',
      message: error.message
    });
  }
});

module.exports = router;
