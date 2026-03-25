const express = require('express');
const Joi = require('joi');
const Collection = require('../models/Collection');

const router = express.Router();

// Validation schemas
const createCollectionSchema = Joi.object({
  name: Joi.string().required().min(1).max(100),
  description: Joi.string().optional().max(500)
});

const updateCollectionSchema = Joi.object({
  name: Joi.string().optional().min(1).max(100),
  description: Joi.string().optional().max(500)
}).min(1);

// GET /api/v1/collections
router.get('/', async (req, res) => {
  try {
    const collections = await Collection.getAll();
    res.status(200).json(collections);
  } catch (error) {
    console.error('Get collections error:', error);
    res.status(500).json({
      error: 'Server error',
      message: 'Failed to retrieve collections'
    });
  }
});

// POST /api/v1/collections
router.post('/', async (req, res) => {
  try {
    // Validate request body
    const { error, value } = createCollectionSchema.validate(req.body);
    if (error) {
      return res.status(400).json({
        error: 'Invalid input',
        details: error.details.map(detail => detail.message)
      });
    }

    const collection = await Collection.create(value);
    res.status(201).json(collection);
  } catch (error) {
    console.error('Create collection error:', error);
    res.status(500).json({
      error: 'Server error',
      message: 'Failed to create collection'
    });
  }
});

// GET /api/v1/collections/:id
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    if (!id) {
      return res.status(400).json({
        error: 'Invalid collection ID',
        message: 'Collection ID is required'
      });
    }

    const collection = await Collection.findById(id);
    if (!collection) {
      return res.status(404).json({
        error: 'Collection not found',
        message: `Collection with ID ${id} does not exist`
      });
    }

    res.status(200).json(collection);
  } catch (error) {
    console.error('Get collection error:', error);
    res.status(500).json({
      error: 'Server error',
      message: 'Failed to retrieve collection'
    });
  }
});

// PUT /api/v1/collections/:id
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    if (!id) {
      return res.status(400).json({
        error: 'Invalid collection ID',
        message: 'Collection ID is required'
      });
    }

    // Validate request body
    const { error, value } = updateCollectionSchema.validate(req.body);
    if (error) {
      return res.status(400).json({
        error: 'Invalid input',
        details: error.details.map(detail => detail.message)
      });
    }

    const collection = await Collection.update(id, value);
    if (!collection) {
      return res.status(404).json({
        error: 'Collection not found',
        message: `Collection with ID ${id} does not exist`
      });
    }

    res.status(200).json(collection);
  } catch (error) {
    console.error('Update collection error:', error);
    res.status(500).json({
      error: 'Server error',
      message: 'Failed to update collection'
    });
  }
});

// DELETE /api/v1/collections/:id
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    if (!id) {
      return res.status(400).json({
        error: 'Invalid collection ID',
        message: 'Collection ID is required'
      });
    }

    const result = await Collection.delete(id);
    if (!result) {
      return res.status(404).json({
        error: 'Collection not found',
        message: `Collection with ID ${id} does not exist`
      });
    }

    res.status(200).json({
      message: 'Collection deleted successfully',
      id: result.id
    });
  } catch (error) {
    console.error('Delete collection error:', error);
    res.status(500).json({
      error: 'Server error',
      message: 'Failed to delete collection'
    });
  }
});

// POST /api/v1/collections/:id/items
router.post('/:id/items', async (req, res) => {
  try {
    const { id } = req.params;
    const { testId } = req.body;
    
    if (!id || !testId) {
      return res.status(400).json({
        error: 'Invalid input',
        message: 'Collection ID and test ID are required'
      });
    }

    const result = await Collection.addItem(id, testId);
    if (!result) {
      return res.status(404).json({
        error: 'Collection or test not found',
        message: 'Unable to add item to collection'
      });
    }

    res.status(200).json({
      message: 'Item added to collection successfully',
      collectionId: result.collection_id,
      testId: result.test_id
    });
  } catch (error) {
    console.error('Add item to collection error:', error);
    res.status(500).json({
      error: 'Server error',
      message: 'Failed to add item to collection'
    });
  }
});

// DELETE /api/v1/collections/:id/items/:testId
router.delete('/:id/items/:testId', async (req, res) => {
  try {
    const { id, testId } = req.params;
    
    if (!id || !testId) {
      return res.status(400).json({
        error: 'Invalid input',
        message: 'Collection ID and test ID are required'
      });
    }

    const result = await Collection.removeItem(id, testId);
    if (!result) {
      return res.status(404).json({
        error: 'Item not found',
        message: 'Item not found in collection'
      });
    }

    res.status(200).json({
      message: 'Item removed from collection successfully',
      collectionId: result.collection_id,
      testId: result.test_id
    });
  } catch (error) {
    console.error('Remove item from collection error:', error);
    res.status(500).json({
      error: 'Server error',
      message: 'Failed to remove item from collection'
    });
  }
});

module.exports = router;
