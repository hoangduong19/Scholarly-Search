import axios from 'axios'

const API_BASE_URL = 'http://localhost:3001/api/v1'

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', error.response?.data || error.message)
    return Promise.reject(error)
  }
)

export interface TestPaper {
  id: string
  title: string
  grade: string
  city: string
  subject: string
  topicTags: string[]
  examType?: string
  year: number
  difficulty?: string
  sourceWebsite: string
  sourceURL: string
  fullText?: string
  imageReference?: string
  extractedQuestions?: string[]
  similarityVector?: number[]
}

export interface SimilarityResults {
  exactMatches: TestPaper[]
  nearMatches: TestPaper[]
  topicMatches: TestPaper[]
}

export interface Collection {
  id: string
  name: string
  description?: string
  createdAt: string
  updatedAt: string
  items?: TestPaper[]
}

export interface SearchFilters {
  grade?: string
  city?: string
  subject?: string
  topic?: string
  examType?: string
  year?: number
  sourceWebsite?: string
}

// Search API
export const searchAPI = {
  searchTests: async (filters: SearchFilters): Promise<TestPaper[]> => {
    const params = new URLSearchParams()
    
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.append(key, value.toString())
      }
    })

    const response = await api.get(`/search/tests?${params.toString()}`)
    return response.data
  }
}

// Similarity API
export const similarityAPI = {
  searchByImage: async (file: File): Promise<SimilarityResults> => {
    const formData = new FormData()
    formData.append('image', file)

    const response = await api.post('/similarity/image', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
    return response.data
  },

  searchByText: async (text: string): Promise<SimilarityResults> => {
    const response = await api.post('/similarity/text', { text })
    return response.data
  }
}

// Collections API
export const collectionsAPI = {
  getCollections: async (): Promise<Collection[]> => {
    const response = await api.get('/collections')
    return response.data
  },

  getCollection: async (id: string): Promise<Collection> => {
    const response = await api.get(`/collections/${id}`)
    return response.data
  },

  createCollection: async (collection: Omit<Collection, 'id' | 'createdAt' | 'updatedAt' | 'items'>): Promise<Collection> => {
    const response = await api.post('/collections', collection)
    return response.data
  },

  updateCollection: async (id: string, collection: Partial<Collection>): Promise<Collection> => {
    const response = await api.put(`/collections/${id}`, collection)
    return response.data
  },

  deleteCollection: async (id: string): Promise<void> => {
    await api.delete(`/collections/${id}`)
  },

  addItemToCollection: async (id: string, testId: string): Promise<void> => {
    await api.post(`/collections/${id}/items`, { testId })
  },

  removeItemFromCollection: async (id: string, testId: string): Promise<void> => {
    await api.delete(`/collections/${id}/items/${testId}`)
  }
}

// Enhanced similarity API (image + web search)
export const enhancedSimilarityAPI = {
  searchByImage: async (file: File, filters?: SearchFilters) => {
    const formData = new FormData()
    formData.append('image', file)
    
    // Add filters to form data
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== '') {
          formData.append(key, value.toString())
        }
      })
    }
    
    const response = await api.post('/enhanced-similarity/image', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    })
    return response.data
  },

  searchByText: async (text: string, filters?: SearchFilters) => {
    const response = await api.post('/enhanced-similarity/text', {
      text,
      filters
    })
    return response.data
  },

  analyzeText: async (text: string) => {
    const response = await api.post('/enhanced-similarity/analyze', { text })
    return response.data
  }
}

// Web search API
export const webSearchAPI = {
  searchProblems: async (query: string, filters?: SearchFilters) => {
    const response = await api.post('/websearch/problems', {
      query,
      ...filters
    })
    return response.data
  },

  extractProblems: async (url: string) => {
    const response = await api.get('//websearch/problems/extract', {
      params: { url }
    })
    return response.data
  }
}

export default api
