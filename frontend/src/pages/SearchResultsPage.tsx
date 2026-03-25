import React, { useState, useEffect } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { Search, Bookmark, ExternalLink } from 'lucide-react'
import { searchAPI, TestPaper, SearchFilters } from '../lib/api'
import toast from 'react-hot-toast'

const SearchResultsPage: React.FC = () => {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const [tests, setTests] = useState<TestPaper[]>([])
  const [loading, setLoading] = useState(false)
  const [filters, setFilters] = useState<SearchFilters>({})

  const query = searchParams.get('q') || ''

  useEffect(() => {
    const performSearch = async () => {
      if (!query && Object.keys(filters).length === 0) return

      setLoading(true)
      try {
        const searchFilters: SearchFilters = {
          ...filters,
          // If there's a query, we might want to search in full text
          // For now, we'll use it as a topic filter
          ...(query && { topic: query })
        }

        const results = await searchAPI.searchTests(searchFilters)
        setTests(results)
      } catch (error) {
        toast.error('Failed to search tests. Please try again.')
        console.error('Search error:', error)
      } finally {
        setLoading(false)
      }
    }

    performSearch()
  }, [query, filters])

  const handleFilterChange = (key: keyof SearchFilters, value: string | number) => {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }))
  }

  const handleSaveToCollection = async (test: TestPaper) => {
    try {
      // This would open a modal to select collection
      // For now, we'll just show a success message
      toast.success(`"${test.title}" saved to collection!`)
    } catch (error) {
      toast.error('Failed to save to collection')
    }
  }

  const getDifficultyColor = (difficulty?: string) => {
    switch (difficulty?.toLowerCase()) {
      case 'easy': return 'bg-secondary-container text-on-secondary-container'
      case 'medium': return 'bg-tertiary-fixed text-on-tertiary-fixed-variant'
      case 'hard': return 'bg-error-container text-on-error-container'
      default: return 'bg-surface-container-high text-on-surface-variant'
    }
  }

  return (
    <div className="space-y-8">
      {/* Search Header */}
      <div className="mb-12 max-w-4xl">
        <h1 className="text-5xl font-headline font-bold text-primary leading-tight mb-4 italic">
          Search Results for <span className="not-italic text-on-surface">"{query || 'All Tests'}"</span>
        </h1>
        <p className="text-lg text-secondary font-body font-light">
          Found {tests.length} academic resources across curriculum frameworks.
        </p>
      </div>

      {/* Filters Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <div className="lg:col-span-1">
          <div className="bg-surface-container-low p-6 rounded-lg sticky top-24">
            <h3 className="font-headline text-lg text-primary mb-4">Filters</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-on-surface mb-2">Grade</label>
                <select
                  value={filters.grade || ''}
                  onChange={(e) => handleFilterChange('grade', e.target.value)}
                  className="w-full p-2 border border-outline-variant rounded-md bg-white"
                >
                  <option value="">All Grades</option>
                  <option value="5">Grade 5</option>
                  <option value="6">Grade 6</option>
                  <option value="7">Grade 7</option>
                  <option value="8">Grade 8</option>
                  <option value="9">Grade 9</option>
                  <option value="10">Grade 10</option>
                  <option value="11">Grade 11</option>
                  <option value="12">Grade 12</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-on-surface mb-2">Subject</label>
                <select
                  value={filters.subject || ''}
                  onChange={(e) => handleFilterChange('subject', e.target.value)}
                  className="w-full p-2 border border-outline-variant rounded-md bg-white"
                >
                  <option value="">All Subjects</option>
                  <option value="Math">Mathematics</option>
                  <option value="Physics">Physics</option>
                  <option value="Chemistry">Chemistry</option>
                  <option value="Biology">Biology</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-on-surface mb-2">Exam Type</label>
                <select
                  value={filters.examType || ''}
                  onChange={(e) => handleFilterChange('examType', e.target.value)}
                  className="w-full p-2 border border-outline-variant rounded-md bg-white"
                >
                  <option value="">All Types</option>
                  <option value="midterm">Midterm</option>
                  <option value="final">Final</option>
                  <option value="practice">Practice</option>
                  <option value="quiz">Quiz</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-on-surface mb-2">Year</label>
                <select
                  value={filters.year || ''}
                  onChange={(e) => handleFilterChange('year', e.target.value ? parseInt(e.target.value) : '')}
                  className="w-full p-2 border border-outline-variant rounded-md bg-white"
                >
                  <option value="">All Years</option>
                  <option value="2024">2024</option>
                  <option value="2023">2023</option>
                  <option value="2022">2022</option>
                  <option value="2021">2021</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Results Grid */}
        <div className="lg:col-span-3">
          {loading ? (
            <div className="flex justify-center items-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : tests.length === 0 ? (
            <div className="text-center py-12">
              <Search className="w-16 h-16 text-outline mx-auto mb-4" />
              <h3 className="text-xl font-headline text-on-surface mb-2">No results found</h3>
              <p className="text-on-surface-variant">Try adjusting your filters or search terms.</p>
            </div>
          ) : (
            <div className="space-y-6">
              {tests.map((test) => (
                <div key={test.id} className="relative bg-surface-container-lowest rounded-md overflow-hidden transition-all hover:translate-y-[-2px] hover:shadow-xl hover:shadow-primary/5 group">
                  <div className="signature-strip w-1.5 shrink-0"></div>
                  <div className="p-8 flex-1 flex flex-col">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <div className="flex items-center gap-2 mb-2">
                          <span className={`px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded-sm ${getDifficultyColor(test.difficulty)}`}>
                            {test.difficulty || 'Medium'}
                          </span>
                          <span className="text-outline text-xs">{test.sourceWebsite}</span>
                        </div>
                        <h3 className="text-2xl font-headline font-bold text-on-surface leading-snug group-hover:text-primary transition-colors">
                          {test.title}
                        </h3>
                      </div>
                    </div>

                    <p className="text-on-surface-variant text-sm font-body leading-relaxed max-w-2xl mb-6">
                      {test.fullText ? test.fullText.substring(0, 200) + '...' : 'No description available.'}
                    </p>

                    <div className="flex items-center gap-6 text-xs font-medium text-secondary mb-8">
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs">📚</span>
                        Grade {test.grade}
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs">📍</span>
                        {test.city}
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs">📅</span>
                        {test.year}
                      </div>
                    </div>

                    <div className="mt-auto flex items-center gap-4">
                      <button className="px-6 py-2.5 bg-surface-container-high text-on-surface font-semibold text-xs rounded-md hover:bg-primary hover:text-white transition-all active:scale-95">
                        View Exercises
                      </button>
                      <button 
                        onClick={() => handleSaveToCollection(test)}
                        className="px-6 py-2.5 bg-transparent border-b border-outline-variant/30 text-secondary font-semibold text-xs hover:border-primary transition-all flex items-center gap-2"
                      >
                        <Bookmark className="w-3 h-3" />
                        Save to Collection
                      </button>
                      <a 
                        href={test.sourceURL} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="px-6 py-2.5 bg-transparent border-b border-outline-variant/30 text-secondary font-semibold text-xs hover:border-primary transition-all flex items-center gap-2"
                      >
                        <ExternalLink className="w-3 h-3" />
                        Source
                      </a>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default SearchResultsPage
