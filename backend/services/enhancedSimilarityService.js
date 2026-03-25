// Enhanced similarity service that combines OCR with web search
const Tesseract = require('tesseract.js');
const webSearchService = require('./webSearchService');

class EnhancedSimilarityService {
  // Extract text from image using OCR
  // Extract text from image using OCR
  async extractTextFromImage(imageBuffer) {
    try {
      console.log('Starting OCR processing...');
      const { data: { text } } = await Tesseract.recognize(imageBuffer, 'eng');
      
      if (!text || text.trim().length < 10) {
        throw new Error('Could not extract readable text from image');
      }
      
      console.log('OCR extracted text:', text.substring(0, 100) + '...');
      return text.trim();
    } catch (error) {
      console.error('OCR Error:', error);
      throw new Error('OCR processing failed');
    }
  }

  // 1. IMAGE ROUTE: Does OCR, then hands off to the pipeline
  async searchByImageWeb(imageBuffer, filters = {}) {
    try {
      const extractedText = await this.extractTextFromImage(imageBuffer);
      return await this.executeSearchPipeline(extractedText, filters);
    } catch (error) {
      console.error('Enhanced image search error:', error);
      throw error;
    }
  }

  // 2. TEXT ROUTE: Skips OCR, goes straight to the pipeline (FIXES THE 500 ERROR)
  async searchByTextWeb(text, filters = {}) {
    try {
      console.log('Starting text search processing...');
      return await this.executeSearchPipeline(text, filters);
    } catch (error) {
      console.error('Enhanced text search error:', error);
      throw error;
    }
  }

  // 3. SHARED LOGIC: Both images and text use this
  async executeSearchPipeline(extractedText, filters = {}) {
    // Step 1: Analyze the text to identify math concepts
    const mathConcepts = this.analyzeMathConcepts(extractedText);
    
    // Step 2: Build search queries based on extracted content
    const searchQueries = this.buildSearchQueries(extractedText, mathConcepts, filters);
    
    // Step 3: Search multiple educational websites
    const webResults = await this.searchMultipleQueries(searchQueries);
    
    // Step 4: Extract specific problems from promising results
    const detailedResults = await this.extractProblemsFromResults(webResults);
    
    return {
      success: true,
      extractedText,
      mathConcepts,
      searchQueries,
      results: detailedResults,
      total: detailedResults.length
    };
  }

  // Analyze extracted text to identify math concepts
  analyzeMathConcepts(text) {
    const concepts = {
      grade: this.detectGrade(text),
      subject: 'Mathematics',
      topics: this.detectTopics(text),
      difficulty: this.detectDifficulty(text),
      problemTypes: this.detectProblemTypes(text)
    };
    
    return concepts;
  }

  detectGrade(text) {
    const gradePatterns = [
      { pattern: /grade\s*(\d+)/i, grade: 'Grade $1' },
      { pattern: /class\s*(\d+)/i, grade: 'Grade $1' },
      { pattern: /(\d+)\s*th\s*grade/i, grade: 'Grade $1' },
      { pattern: /elementary/i, grade: 'Grade 1-5' },
      { pattern: /middle\s*school/i, grade: 'Grade 6-8' },
      { pattern: /high\s*school/i, grade: 'Grade 9-12' }
    ];
    
    for (const { pattern, grade } of gradePatterns) {
      const match = text.match(pattern);
      if (match) return grade.replace('$1', match[1] || '');
    }
    
    return null;
  }

  detectTopics(text) {
    const topicKeywords = {
      'algebra': /algebra|equation|variable|x\s*=|y\s*=|solve\s+for/i,
      'geometry': /triangle|circle|area|perimeter|angle|volume/i,
      'trigonometry': /sin|cos|tan|trig|angle|degree|radian/i,
      'calculus': /derivative|integral|limit|differentiat|integrat/i,
      'statistics': /mean|median|mode|probability|statistics|data/i,
      'linear algebra': /matrix|vector|determinant|eigenvalue/i,
      'arithmetic': /add|subtract|multiply|divide|\+|\-|\*|\/|sum|product/i
    };
    
    const detectedTopics = [];
    for (const [topic, pattern] of Object.entries(topicKeywords)) {
      if (pattern.test(text)) {
        detectedTopics.push(topic);
      }
    }
    
    return detectedTopics.length > 0 ? detectedTopics : ['general'];
  }

  detectDifficulty(text) {
    const difficultyIndicators = {
      'Easy': /simple|basic|find|calculate|determine/i,
      'Medium': /solve|prove|show|explain/i,
      'Hard': /prove|derive|complex|advanced|challenging/i
    };
    
    for (const [level, pattern] of Object.entries(difficultyIndicators)) {
      if (pattern.test(text)) return level;
    }
    
    return 'Medium';
  }

  detectProblemTypes(text) {
    const types = [];
    
    if (/equation|solve.*x|solve.*y/i.test(text)) types.push('equations');
    if (/triangle|circle|area|perimeter/i.test(text)) types.push('geometry');
    if (/graph|plot|function|f\(x\)/i.test(text)) types.push('graphing');
    if (/prove|show|demonstrate/i.test(text)) types.push('proofs');
    if (/word\s*problem|story\s*problem/i.test(text)) types.push('word-problems');
    if (/calculate|find|determine/i.test(text)) types.push('calculation');
    
    return types.length > 0 ? types : ['general'];
  }

  // Build multiple search queries for better results
  buildSearchQueries(extractedText, concepts, filters) {
    const queries = [];
    
    // Query 1: Direct text search
    queries.push({
      query: extractedText.substring(0, 100), // First 100 chars
      priority: 'high',
      type: 'direct'
    });
    
    return queries;
  }

  extractKeyTerms(text) {
    // Extract mathematical terms and numbers
    const mathTerms = text.match(/\b(quadratic|linear|equation|function|derivative|integral|triangle|circle|area|volume|probability|statistics|matrix|vector|sin|cos|tan)\b/gi) || [];
    const numbers = text.match(/\b\d+\b/g) || [];
    
    return [...mathTerms.slice(0, 3), ...numbers.slice(0, 2)];
  }

  // Search multiple queries and combine results
  async searchMultipleQueries(searchQueries) {
    const allResults = [];
    
    for (const { query, priority, type } of searchQueries) {
      try {
        console.log(`Searching with ${type} query: "${query}"`);
        const results = await webSearchService.searchMathProblems(query);
        
        // Add metadata to results
        const enrichedResults = results.map(result => ({
          ...result,
          searchQuery: query,
          priority,
          searchType: type
        }));
        
        allResults.push(...enrichedResults);
        
        // Small delay between searches to be respectful
        await new Promise(resolve => setTimeout(resolve, 500));
        
      } catch (error) {
        console.error(`Failed to search with query "${query}":`, error.message);
      }
    }
    
    // Remove duplicates and sort by priority
    const uniqueResults = this.removeDuplicates(allResults);
    return this.sortByPriority(uniqueResults);
  }

  removeDuplicates(results) {
    const seen = new Set();
    return results.filter(result => {
      const key = result.url;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }

  sortByPriority(results) {
    const priorityOrder = { high: 3, medium: 2, low: 1 };
    return results.sort((a, b) => priorityOrder[b.priority] - priorityOrder[a.priority]);
  }

  // Extract detailed problems from top results
  async extractProblemsFromResults(results, maxExtract = 50) {
    const detailedResults = [];
    
    for (let i = 0; i < Math.min(results.length, maxExtract); i++) {
      const result = results[i];
      
      try {
        console.log(`Extracting problems from: ${result.url}`);
        const problems = await webSearchService.extractProblemsFromPage(result.url);
        
        if (problems.length > 0) {
          detailedResults.push({
            ...result,
            extractedProblems: problems,
            hasExtractedContent: true
          });
        } else {
          detailedResults.push({
            ...result,
            extractedProblems: [],
            hasExtractedContent: false
          });
        }
        
        // Delay between extractions
        await new Promise(resolve => setTimeout(resolve, 500));
        
      } catch (error) {
        console.error(`Failed to extract from ${result.url}:`, error.message);
        detailedResults.push({
          ...result,
          extractedProblems: [],
          hasExtractedContent: false,
          extractionError: error.message
        });
      }
    }
    
    return detailedResults;
  }
}

module.exports = new EnhancedSimilarityService();
