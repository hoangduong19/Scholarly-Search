// Web Search Service for finding math problems from educational websites using SerpApi
const axios = require('axios');
const cheerio = require('cheerio');

class WebSearchService {
  constructor() {
    // Các trang web giáo dục cần ưu tiên (bao gồm cả web Việt Nam)
    this.educationalSites = [
      'toanmath.com',
      'vietjack.com',
      'loigiaihay.com',
      'khanacademy.org',
      'mathsisfun.com'
    ];
  }

  // Tìm kiếm bài toán sử dụng SerpApi
  async searchMathProblems(query, filters = {}) {
    try {
      const searchQuery = this.buildSearchQuery(query, filters);
      console.log('Sending search query to SerpApi:', searchQuery);
      
      return await this.serpApiSearch(searchQuery, filters);
    } catch (error) {
      console.error('Web search error:', error);
      // Trả về mảng rỗng để không làm sập frontend nếu API bị lỗi
      return []; 
    }
  }

  buildSearchQuery(query, filters) {
    let searchQuery = query;
    
    // Kiểm tra xem người dùng gõ tiếng Việt hay tiếng Anh
    const isVietnamese = /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i.test(query);

    // Chỉ thêm từ khóa tiếng Anh nếu câu hỏi là tiếng Anh
    if (!isVietnamese) {
      searchQuery += ' math problems';
    }

    // Add filters
    if (filters && filters.grade) searchQuery += ` grade ${filters.grade}`;
    if (filters && filters.topic) searchQuery += ` ${filters.topic}`;
    if (filters && filters.problemType) searchQuery += ` ${filters.problemType}`;
    
    // Add source filter
    if (filters && filters.source) {
      searchQuery += ` site:${filters.source}`;
    } else {
      searchQuery += ' site:toanmath.com';
    }
    
    return searchQuery;
  }

  // Hàm gọi SerpApi
  async serpApiSearch(query, filters = {}) {
    try {
      const apiKey = process.env.SERPAPI_KEY;
      
      if (!apiKey) {
        console.error("LỖI: Chưa có SERPAPI_KEY trong file .env!");
        return [];
      }

      const response = await axios.get('https://serpapi.com/search', {
        params: {
          engine: 'google',
          q: query,
          api_key: apiKey,
          hl: filters.language === 'english' ? 'en' : 'vi',  // Ngôn ngữ tìm kiếm
          gl: filters.language === 'english' ? 'us' : 'vn',  // Vị trí địa lý
          num: filters.maxResults || 50    // Số lượng kết quả trả về
        }
      });

      // Nếu API không trả về kết quả
      if (!response.data || !response.data.organic_results) {
        console.log("SerpApi không tìm thấy kết quả nào.");
        return [];
      }

      // Trích xuất và định dạng lại dữ liệu cho Frontend
      return response.data.organic_results.map(item => ({
        title: item.title,
        url: item.link,
        snippet: item.snippet,
        source: item.source || this.extractDomain(item.link),
        preview: this.generatePreview(item.snippet) // Add preview
      }));

    } catch (error) {
      console.error('SerpApi Request Failed:', error.message);
      return [];
    }
  }

  // Generate preview from snippet
  generatePreview(snippet) {
    if (!snippet) return '';
    
    // Take first 150 characters and add ellipsis if needed
    const preview = snippet.substring(0, 150);
    return snippet.length > 150 ? preview + '...' : preview;
  }

  extractDomain(url) {
    try {
      return new URL(url).hostname;
    } catch {
      return 'unknown';
    }
  }

  // Extract specific math problems from a webpage (Giữ nguyên logic cũ của bạn)
  async extractProblemsFromPage(url) {
    try {
      const response = await axios.get(url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        }
      });
      
      const $ = cheerio.load(response.data);
      const problems = [];
      
      const problemSelectors = [
        '.problem', '.question', '.exercise', '.worksheet-item',
        'li:contains("Solve")', 'li:contains("Find")', 'li:contains("Calculate")',
        'p:contains("1.")', 'p:contains("2.")', 'ol li',
        // Thêm các từ khóa tiếng Việt để quét web VN
        'p:contains("Câu 1")', 'p:contains("Bài 1")'
      ];
      
      problemSelectors.forEach(selector => {
        $(selector).each((i, element) => {
          const text = $(element).text().trim();
          if (this.isMathProblem(text) && problems.length < 5) {
            problems.push({
              text,
              source: url,
              selector
            });
          }
        });
      });
      
      return problems;
    } catch (error) {
      console.error('Error extracting problems from page:', error.message);
      return [];
    }
  }

  isMathProblem(text) {
    const mathKeywords = [
      'solve', 'find', 'calculate', 'determine', 'evaluate',
      'equation', 'function', 'derivative', 'integral',
      'x =', 'y =', 'f(x)', 'sin', 'cos', 'tan',
      'triangle', 'circle', 'area', 'perimeter',
      'probability', 'statistics', 'mean', 'median',
      // Thêm từ khóa tiếng Việt
      'giải', 'tìm', 'tính', 'chứng minh', 'cho tam giác',
      'phương trình', 'hàm số', 'đạo hàm', 'tích phân'
    ];
    
    const hasMathKeyword = mathKeywords.some(keyword => 
      text.toLowerCase().includes(keyword.toLowerCase())
    );
    
    const hasNumbers = /\d/.test(text);
    const hasVariables = /[a-z]\s*[\+\-\*\/\=]/i.test(text);
    
    // Bài toán cần có từ khóa toán học VÀ (có số HOẶC có biến số)
    return (hasMathKeyword && (hasNumbers || hasVariables)) && text.length > 10;
  }
}

module.exports = new WebSearchService();