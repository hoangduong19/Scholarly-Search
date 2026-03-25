import React, { useState } from 'react'
import { useDropzone } from 'react-dropzone'
import { Camera, FileText, Upload, Search, Check, AlertCircle } from 'lucide-react'
import { enhancedSimilarityAPI } from '../lib/api'
import toast from 'react-hot-toast'

const SimilarityPage: React.FC = () => {
  const [mode, setMode] = useState<'image' | 'text'>('image')
  const [text, setText] = useState('')
  const [isProcessing, setIsProcessing] = useState(false)
  const [results, setResults] = useState<any>(null)
  const [filters, setFilters] = useState({
    grade: '',
    subject: '',
    topic: '',
    difficulty: '',
    maxResults: 50,
    source: '',
    language: 'all',
    problemType: ''
  })

  // Hàm lọc bỏ các filter trống (tránh lỗi 400 Bad Request từ Joi)
  const getActiveFilters = () => {
    const activeFilters: any = {};
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        activeFilters[key] = value;
      }
    });
    return activeFilters;
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png', '.gif', '.bmp'],
      'application/pdf': ['.pdf']
    },
    maxFiles: 1,
    maxSize: 10 * 1024 * 1024, // 10MB
    onDrop: async (acceptedFiles) => {
      if (acceptedFiles.length === 0) return
      
      setIsProcessing(true)
      try {
        // Sử dụng getActiveFilters() thay vì filters
        const result = await enhancedSimilarityAPI.searchByImage(acceptedFiles[0], getActiveFilters())
        setResults(result)
        toast.success('Similarity search completed!')
      } catch (error) {
        toast.error('Failed to process image')
        console.error('Image similarity error:', error)
      } finally {
        setIsProcessing(false)
      }
    }
  })

  const handleTextSearch = async () => {
    if (!text.trim()) {
      toast.error('Please enter some text to search')
      return
    }

    setIsProcessing(true)
    try {
      // Sử dụng getActiveFilters() thay vì filters
      const result = await enhancedSimilarityAPI.searchByText(text.trim(), getActiveFilters())
      setResults(result)
      toast.success('Similarity search completed!')
    } catch (error) {
      toast.error('Failed to process text')
      console.error('Text similarity error:', error)
    } finally {
      setIsProcessing(false)
    }
  }

  const renderResults = (title: string, items: any[], type: 'exact' | 'near' | 'topic') => {
    if (items.length === 0) return null

    const getIcon = () => {
      switch (type) {
        case 'exact': return <Check className="w-4 h-4 text-green-600" />
        case 'near': return <Search className="w-4 h-4 text-blue-600" />
        case 'topic': return <AlertCircle className="w-4 h-4 text-yellow-600" />
      }
    }

    const getBorderColor = () => {
      switch (type) {
        case 'exact': return 'border-green-200'
        case 'near': return 'border-blue-200'
        case 'topic': return 'border-yellow-200'
      }
    }

    return (
      <div className="mb-8">
        <h3 className="text-xl font-bold text-primary mb-4 flex items-center gap-2">
          {getIcon()}
          {title} ({items.length})
        </h3>
        <div className="space-y-4">
          {items.map((item) => (
            <div key={item.id} className={`bg-surface-container-lowest p-6 rounded-lg border-l-4 ${getBorderColor()} hover:translate-y-[-2px] transition-transform`}>
              <div className="flex justify-between items-start mb-3">
                <h4 className="text-lg font-semibold text-primary">{item.title}</h4>
                <span className="text-xs bg-surface-container-high px-2 py-1 rounded">
                  {item.grade} • {item.city}
                </span>
              </div>
              <p className="text-on-surface-variant text-sm mb-4">
                {item.fullText ? item.fullText.substring(0, 150) + '...' : 'No description available.'}
              </p>
              <div className="flex items-center gap-4 text-xs text-secondary">
                <span>📚 {item.subject}</span>
                <span>📅 {item.year}</span>
                <span>🏷️ {item.topicTags?.join(', ') || 'No tags'}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <header>
        <h1 className="text-5xl font-bold text-primary mb-4 italic">Find Similar Problems</h1>
        <p className="text-lg text-on-surface-variant">
          Upload an image or paste text to find mathematically similar exercises.
        </p>
      </header>

      {/* Mode Selection */}
      <div className="flex gap-4 mb-8">
        <button
          onClick={() => setMode('image')}
          className={`flex items-center gap-3 px-6 py-3 rounded-lg font-medium transition-all ${
            mode === 'image'
              ? 'bg-primary text-white'
              : 'bg-surface-container-high text-on-surface hover:bg-surface-container-highest'
          }`}
        >
          <Camera className="w-5 h-5" />
          Upload Image
        </button>
        <button
          onClick={() => setMode('text')}
          className={`flex items-center gap-3 px-6 py-3 rounded-lg font-medium transition-all ${
            mode === 'text'
              ? 'bg-primary text-white'
              : 'bg-surface-container-high text-on-surface hover:bg-surface-container-highest'
          }`}
        >
          <FileText className="w-5 h-5" />
          Paste Text
        </button>
      </div>

      {/* Filters Section */}
      <div className="bg-surface-container-lowest p-6 rounded-lg mb-8">
        <h3 className="text-lg font-semibold mb-4">Search Filters</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium mb-2">Grade</label>
            <select 
              value={filters.grade} 
              onChange={(e) => setFilters({...filters, grade: e.target.value})}
              className="w-full p-2 border border-outline-variant rounded-md bg-white"
            >
              <option value="">All Grades</option>
              <option value="Grade 7">Grade 7</option>
              <option value="Grade 8">Grade 8</option>
              <option value="Grade 9">Grade 9</option>
              <option value="Grade 10">Grade 10</option>
              <option value="Grade 11">Grade 11</option>
              <option value="Grade 12">Grade 12</option>
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-2">Subject</label>
            <select 
              value={filters.subject} 
              onChange={(e) => setFilters({...filters, subject: e.target.value})}
              className="w-full p-2 border border-outline-variant rounded-md bg-white"
            >
              <option value="">All Subjects</option>
              <option value="Mathematics">Mathematics</option>
              <option value="Algebra">Algebra</option>
              <option value="Geometry">Geometry</option>
              <option value="Trigonometry">Trigonometry</option>
              <option value="Calculus">Calculus</option>
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-2">Topic</label>
            <input 
              type="text"
              value={filters.topic}
              onChange={(e) => setFilters({...filters, topic: e.target.value})}
              placeholder="e.g., quadratic equations"
              className="w-full p-2 border border-outline-variant rounded-md bg-white"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-2">Max Results</label>
            <select 
              value={filters.maxResults} 
              onChange={(e) => setFilters({...filters, maxResults: parseInt(e.target.value)})}
              className="w-full p-2 border border-outline-variant rounded-md bg-white"
            >
              <option value="20">20 Results</option>
              <option value="50">50 Results</option>
              <option value="100">100 Results</option>
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-2">Source</label>
            <select 
              value={filters.source} 
              onChange={(e) => setFilters({...filters, source: e.target.value})}
              className="w-full p-2 border border-outline-variant rounded-md bg-white"
            >
              <option value="">All Sources</option>
              <option value="toanmath.com">toanmath.com</option>
              <option value="khanacademy.org">khanacademy.org</option>
              <option value="mathsisfun.com">mathsisfun.com</option>
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-2">Language</label>
            <select 
              value={filters.language} 
              onChange={(e) => setFilters({...filters, language: e.target.value})}
              className="w-full p-2 border border-outline-variant rounded-md bg-white"
            >
              <option value="all">All Languages</option>
              <option value="vietnamese">Vietnamese</option>
              <option value="english">English</option>
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-2">Problem Type</label>
            <input 
              type="text"
              value={filters.problemType}
              onChange={(e) => setFilters({...filters, problemType: e.target.value})}
              placeholder="e.g., equations, geometry"
              className="w-full p-2 border border-outline-variant rounded-md bg-white"
            />
          </div>
        </div>
      </div>

      {/* Input Area */}
      <div className="bg-surface-container-low rounded-xl p-8">
        {mode === 'image' ? (
          <div
            {...getRootProps()}
            className={`border-2 border-dashed rounded-lg p-12 text-center cursor-pointer transition-all ${
              isDragActive
                ? 'border-primary bg-primary/5'
                : 'border-outline-variant hover:border-primary/50'
            }`}
          >
            <input {...getInputProps()} />
            <Upload className="w-16 h-16 text-outline mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-on-surface mb-2">
              {isDragActive ? 'Drop your image here' : 'Drop image here or click to browse'}
            </h3>
            <p className="text-on-surface-variant text-sm">
              Supports JPG, PNG, GIF, BMP, and PDF files up to 10MB
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Paste your math problem text here..."
              className="w-full h-48 p-4 border border-outline-variant rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-primary"
            />
            <button
              onClick={handleTextSearch}
              disabled={isProcessing || !text.trim()}
              className="px-6 py-3 bg-primary text-white rounded-lg font-medium hover:opacity-90 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isProcessing ? 'Processing...' : 'Search Similar Problems'}
            </button>
          </div>
        )}
      </div>

      {/* Processing State */}
      {isProcessing && (
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-on-surface-variant">Analyzing your problem...</p>
        </div>
      )}

      {/* Results */}
      {results && !isProcessing && (
        <div className="space-y-8">
          <h2 className="text-3xl font-bold text-primary">Search Results</h2>
          
          {/* Show extracted text if available */}
          {results.data?.extractedText && (
            <div className="bg-surface-container-lowest p-4 rounded-lg">
              <h3 className="text-lg font-semibold mb-2">Extracted Text:</h3>
              <p className="text-sm text-on-surface-variant">{results.data.extractedText}</p>
            </div>
          )}

          {/* Show detected concepts */}
          {results.data?.mathConcepts && (
            <div className="bg-surface-container-lowest p-4 rounded-lg">
              <h3 className="text-lg font-semibold mb-2">Detected Concepts:</h3>
              <div className="flex flex-wrap gap-2">
                {results.data.mathConcepts.topics?.map((topic: string, index: number) => (
                  <span key={index} className="px-3 py-1 bg-primary-container text-on-primary-container rounded-full text-sm">
                    {topic}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Show web search results */}
          {results.data?.results && results.data.results.length > 0 && (
            <div>
              <h3 className="text-xl font-bold text-primary mb-4">Found {results.data.total} Similar Problems</h3>
              <div className="space-y-4">
                {results.data.results.map((result: any, index: number) => (
                  <div key={index} className="bg-surface-container-lowest p-6 rounded-lg border-l-4 border-primary hover:translate-y-[-2px] transition-transform">
                    <div className="flex justify-between items-start mb-3">
                      <h4 className="text-lg font-semibold text-primary">{result.title}</h4>
                      <div className="flex items-center gap-2">
                        <span className="text-xs bg-surface-container-high px-2 py-1 rounded">
                          {result.source}
                        </span>
                        {result.preview && (
                          <span className="text-xs bg-primary-container text-on-primary-container px-2 py-1 rounded">
                            Preview
                          </span>
                        )}
                      </div>
                    </div>
                    
                    {/* Show preview if available */}
                    {result.preview && (
                      <div className="mb-3 p-3 bg-surface-container rounded-lg">
                        <h5 className="font-semibold mb-2 text-sm">Preview:</h5>
                        <p className="text-sm text-on-surface-italic">{result.preview}</p>
                      </div>
                    )}
                    
                    <p className="text-on-surface-variant text-sm mb-4">{result.snippet}</p>
                    
                    {/* Show extracted problems if available */}
                    {result.extractedProblems && result.extractedProblems.length > 0 && (
                      <div className="mt-4 p-4 bg-surface-container rounded-lg">
                        <h5 className="font-semibold mb-2">Extracted Problems:</h5>
                        <ul className="space-y-2">
                          {result.extractedProblems.slice(0, 3).map((problem: any, pIndex: number) => (
                            <li key={pIndex} className="text-sm text-on-surface-variant">
                              • {problem.text}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                    
                    <a 
                      href={result.url} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 text-primary hover:text-primary-hover text-sm font-medium mt-4"
                    >
                      View Source →
                    </a>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* No results */}
          {(!results.data?.results || results.data.results.length === 0) && (
            <div className="text-center py-12">
              <Search className="w-16 h-16 text-outline mx-auto mb-4" />
              <h3 className="text-xl font-headline text-on-surface mb-2">No similar problems found</h3>
              <p className="text-on-surface-variant">Try adjusting your input or search terms.</p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default SimilarityPage