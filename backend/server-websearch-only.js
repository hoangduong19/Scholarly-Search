// Minimal server for web search only (no database required)
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

// Import routes
const webSearchRoutes = require('./routes/websearch');
const enhancedSimilarityRoutes = require('./routes/enhancedSimilarity');

const app = express();
const PORT = process.env.PORT || 3001;

// Security middleware
app.use(helmet());

// CORS configuration
app.use(cors({
  origin: process.env.NODE_ENV === 'production' 
    ? ['https://yourdomain.com'] 
    : ['http://localhost:3000', 'http://localhost:3003'],
  credentials: true
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});
app.use(limiter);

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// API routes (web search and enhanced similarity)
app.use('/api/v1/websearch', webSearchRoutes);
app.use('/api/v1/enhanced-similarity', enhancedSimilarityRoutes);

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    version: '1.0.0',
    features: ['web-search', 'enhanced-similarity']
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    error: 'Something went wrong!',
    message: process.env.NODE_ENV === 'production' 
      ? 'Internal server error' 
      : err.message
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    error: 'Not Found',
    message: 'The requested resource was not found'
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Web Search Server running on port ${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/health`);
  console.log(`🔍 Web search API: http://localhost:${PORT}/api/v1/websearch`);
  console.log(`🖼️ Enhanced similarity API: http://localhost:${PORT}/api/v1/enhanced-similarity`);
  console.log(`📋 Available endpoints:`);
  console.log(`   POST /api/v1/enhanced-similarity/image`);
  console.log(`   POST /api/v1/enhanced-similarity/text`);
  console.log(`   POST /api/v1/enhanced-similarity/analyze`);
});

module.exports = app;
