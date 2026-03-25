const db = require('../config/database');

class Test {
  // Search tests by metadata
  static async search(filters = {}) {
    let query = `
      SELECT 
        id,
        title,
        grade,
        city_province as city,
        subject,
        topic_tags,
        exam_type,
        year,
        difficulty,
        source_website,
        source_url,
        full_text,
        image_pdf_reference as "imageReference",
        extracted_questions,
        similarity_vector
      FROM tests
      WHERE 1=1
    `;
    
    const params = [];
    let paramIndex = 1;

    // Add filters dynamically
    if (filters.grade) {
      query += ` AND grade = $${paramIndex++}`;
      params.push(filters.grade);
    }
    
    if (filters.city) {
      query += ` AND city_province ILIKE $${paramIndex++}`;
      params.push(`%${filters.city}%`);
    }
    
    if (filters.subject) {
      query += ` AND subject ILIKE $${paramIndex++}`;
      params.push(`%${filters.subject}%`);
    }
    
    if (filters.topic) {
      query += ` AND topic_tags ILIKE $${paramIndex++}`;
      params.push(`%${filters.topic}%`);
    }
    
    if (filters.examType) {
      query += ` AND exam_type = $${paramIndex++}`;
      params.push(filters.examType);
    }
    
    if (filters.year) {
      query += ` AND year = $${paramIndex++}`;
      params.push(filters.year);
    }
    
    if (filters.sourceWebsite) {
      query += ` AND source_website ILIKE $${paramIndex++}`;
      params.push(`%${filters.sourceWebsite}%`);
    }

    // Add ordering and limit
    query += ` ORDER BY year DESC, title ASC LIMIT 100`;

    try {
      const result = await db.query(query, params);
      return result.rows.map(row => ({
        ...row,
        topicTags: row.topic_tags ? row.topic_tags.split(',').map(tag => tag.trim()) : [],
        extractedQuestions: row.extracted_questions ? row.extracted_questions.split('\n').filter(q => q.trim()) : []
      }));
    } catch (error) {
      console.error('Error searching tests:', error);
      throw error;
    }
  }

  // Find similar tests by vector similarity
  static async findSimilar(vector, limit = 10) {
    const query = `
      SELECT 
        id,
        title,
        grade,
        city_province as city,
        subject,
        topic_tags,
        exam_type,
        year,
        difficulty,
        source_website,
        source_url,
        full_text,
        image_pdf_reference as "imageReference",
        extracted_questions,
        1 - (similarity_vector <=> $1) as similarity_score
      FROM tests
      WHERE similarity_vector IS NOT NULL
      ORDER BY similarity_vector <=> $1
      LIMIT $2
    `;

    try {
      const result = await db.query(query, [vector, limit]);
      return result.rows.map(row => ({
        ...row,
        topicTags: row.topic_tags ? row.topic_tags.split(',').map(tag => tag.trim()) : [],
        extractedQuestions: row.extracted_questions ? row.extracted_questions.split('\n').filter(q => q.trim()) : []
      }));
    } catch (error) {
      console.error('Error finding similar tests:', error);
      throw error;
    }
  }

  // Get test by ID
  static async findById(id) {
    const query = `
      SELECT 
        id,
        title,
        grade,
        city_province as city,
        subject,
        topic_tags,
        exam_type,
        year,
        difficulty,
        source_website,
        source_url,
        full_text,
        image_pdf_reference as "imageReference",
        extracted_questions,
        similarity_vector
      FROM tests
      WHERE id = $1
    `;

    try {
      const result = await db.query(query, [id]);
      if (result.rows.length === 0) return null;
      
      const row = result.rows[0];
      return {
        ...row,
        topicTags: row.topic_tags ? row.topic_tags.split(',').map(tag => tag.trim()) : [],
        extractedQuestions: row.extracted_questions ? row.extracted_questions.split('\n').filter(q => q.trim()) : []
      };
    } catch (error) {
      console.error('Error finding test by ID:', error);
      throw error;
    }
  }

  // Create new test
  static async create(testData) {
    const query = `
      INSERT INTO tests (
        title, grade, city_province, subject, topic_tags,
        exam_type, year, difficulty, source_website, source_url,
        full_text, image_pdf_reference, extracted_questions, similarity_vector
      ) VALUES (
        $1, $2, $3, $4, $5,
        $6, $7, $8, $9, $10,
        $11, $12, $13, $14
      )
      RETURNING *
    `;

    const params = [
      testData.title,
      testData.grade,
      testData.city,
      testData.subject,
      Array.isArray(testData.topicTags) ? testData.topicTags.join(',') : testData.topicTags,
      testData.examType,
      testData.year,
      testData.difficulty,
      testData.sourceWebsite,
      testData.sourceURL,
      testData.fullText,
      testData.imageReference,
      Array.isArray(testData.extractedQuestions) ? testData.extractedQuestions.join('\n') : testData.extractedQuestions,
      testData.similarityVector
    ];

    try {
      const result = await db.query(query, params);
      return result.rows[0];
    } catch (error) {
      console.error('Error creating test:', error);
      throw error;
    }
  }
}

module.exports = Test;
