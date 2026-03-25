const db = require('../config/database');
const { v4: uuidv4 } = require('uuid');

class Collection {
  // Get all collections for a user (simplified - in production you'd have user_id)
  static async getAll() {
    const query = `
      SELECT 
        id,
        name,
        description,
        created_at as "createdAt",
        updated_at as "updatedAt"
      FROM collections
      ORDER BY updated_at DESC
    `;

    try {
      const result = await db.query(query);
      return result.rows;
    } catch (error) {
      console.error('Error getting collections:', error);
      throw error;
    }
  }

  // Get collection by ID with items
  static async findById(id) {
    const collectionQuery = `
      SELECT 
        id,
        name,
        description,
        created_at as "createdAt",
        updated_at as "updatedAt"
      FROM collections
      WHERE id = $1
    `;

    const itemsQuery = `
      SELECT 
        t.id,
        t.title,
        t.grade,
        t.city_province as city,
        t.subject,
        t.topic_tags,
        t.exam_type,
        t.year,
        t.difficulty,
        t.source_website,
        t.source_url,
        t.full_text,
        t.image_pdf_reference as "imageReference",
        t.extracted_questions,
        ci.added_at as "addedAt"
      FROM collection_items ci
      JOIN tests t ON ci.test_id = t.id
      WHERE ci.collection_id = $1
      ORDER BY ci.added_at DESC
    `;

    try {
      const collectionResult = await db.query(collectionQuery, [id]);
      if (collectionResult.rows.length === 0) return null;

      const itemsResult = await db.query(itemsQuery, [id]);
      
      const collection = collectionResult.rows[0];
      collection.items = itemsResult.rows.map(row => ({
        ...row,
        topicTags: row.topic_tags ? row.topic_tags.split(',').map(tag => tag.trim()) : [],
        extractedQuestions: row.extracted_questions ? row.extracted_questions.split('\n').filter(q => q.trim()) : []
      }));

      return collection;
    } catch (error) {
      console.error('Error finding collection by ID:', error);
      throw error;
    }
  }

  // Create new collection
  static async create(collectionData) {
    const id = uuidv4();
    const query = `
      INSERT INTO collections (id, name, description)
      VALUES ($1, $2, $3)
      RETURNING id, name, description, created_at as "createdAt", updated_at as "updatedAt"
    `;

    try {
      const result = await db.query(query, [id, collectionData.name, collectionData.description]);
      return result.rows[0];
    } catch (error) {
      console.error('Error creating collection:', error);
      throw error;
    }
  }

  // Add test to collection
  static async addItem(collectionId, testId) {
    const query = `
      INSERT INTO collection_items (collection_id, test_id)
      VALUES ($1, $2)
      ON CONFLICT (collection_id, test_id) DO NOTHING
      RETURNING collection_id, test_id, added_at as "addedAt"
    `;

    try {
      const result = await db.query(query, [collectionId, testId]);
      return result.rows[0];
    } catch (error) {
      console.error('Error adding item to collection:', error);
      throw error;
    }
  }

  // Remove test from collection
  static async removeItem(collectionId, testId) {
    const query = `
      DELETE FROM collection_items
      WHERE collection_id = $1 AND test_id = $2
      RETURNING collection_id, test_id
    `;

    try {
      const result = await db.query(query, [collectionId, testId]);
      return result.rows[0];
    } catch (error) {
      console.error('Error removing item from collection:', error);
      throw error;
    }
  }

  // Update collection
  static async update(id, updateData) {
    const query = `
      UPDATE collections
      SET name = $2, description = $3, updated_at = CURRENT_TIMESTAMP
      WHERE id = $1
      RETURNING id, name, description, created_at as "createdAt", updated_at as "updatedAt"
    `;

    try {
      const result = await db.query(query, [id, updateData.name, updateData.description]);
      if (result.rows.length === 0) return null;
      return result.rows[0];
    } catch (error) {
      console.error('Error updating collection:', error);
      throw error;
    }
  }

  // Delete collection
  static async delete(id) {
    const query = `
      DELETE FROM collections
      WHERE id = $1
      RETURNING id
    `;

    try {
      const result = await db.query(query, [id]);
      return result.rows[0];
    } catch (error) {
      console.error('Error deleting collection:', error);
      throw error;
    }
  }
}

module.exports = Collection;
