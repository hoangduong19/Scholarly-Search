import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, Camera, FileText, TrendingUp, Eye } from 'lucide-react'

const HomePage: React.FC = () => {
  const navigate = useNavigate()
  const [searchQuery, setSearchQuery] = useState('')

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery)}`)
    }
  }

  const trendingSearches = [
    { title: 'Linear Equation Systems', category: 'Easy • Algebra', searches: '1.2k' },
    { title: 'Chain Rule Derivatives', category: 'Medium • Calculus', searches: '850' },
    { title: 'Modular Arithmetic', category: 'Hard • Number Theory', searches: '420' },
    { title: 'Polygon Properties', category: 'Easy • Geometry', searches: '2.1k' }
  ]

  const quickFilters = ['Algebra II', 'Calculus BC', 'Grade 10', 'SAT Math']

  return (
    <div className="space-y-12">
      {/* Hero Section */}
      <section className="grid grid-cols-1 lg:grid-cols-4 gap-12 mt-12 mb-20">
        <div className="lg:col-span-3">
          <h1 className="font-headline text-5xl md:text-7xl font-medium text-primary mb-6 leading-tight">
            Curate your <br /><span className="italic">Mathematical</span> inquiry.
          </h1>
          
          {/* Search Bar */}
          <form onSubmit={handleSearch} className="relative mt-12 group">
            <div className="absolute inset-y-0 left-0 pl-6 flex items-center pointer-events-none">
              <Search className="w-6 h-6 text-outline" />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by Grade, Topic, or Exam Type"
              className="block w-full pl-16 pr-4 py-6 bg-surface-container-lowest text-xl font-body border-none focus:ring-0 placeholder:text-outline/50 rounded-lg shadow-sm"
            />
            <div className="absolute bottom-0 left-0 w-full h-[2px] bg-outline-variant/15 transition-all duration-300 group-focus-within:bg-primary group-focus-within:h-[2px]"></div>
          </form>

          {/* Quick Filters */}
          <div className="flex flex-wrap gap-3 mt-8">
            <span className="text-sm font-label text-on-surface-variant mr-2 self-center">Quick filters:</span>
            {quickFilters.map((filter) => (
              <button
                key={filter}
                onClick={() => setSearchQuery(filter)}
                className="px-4 py-1.5 bg-secondary-container text-on-secondary-container text-sm rounded-sm hover:opacity-80 transition-opacity"
              >
                {filter}
              </button>
            ))}
            <button className="px-4 py-1.5 bg-surface-container-high text-on-surface text-sm rounded-sm hover:bg-surface-dim transition-colors">
              More Grades...
            </button>
          </div>
        </div>

        {/* Side Content */}
        <div className="hidden lg:block lg:col-span-1 space-y-8 pt-4">
          <div className="p-6 bg-surface-container-low rounded-lg">
            <h4 className="font-headline text-xl text-primary mb-4 italic">Library Notes</h4>
            <p className="text-sm text-on-surface-variant leading-relaxed">
              Our algorithm uses <span className="font-semibold">semantic mapping</span> to categorize over 50,000 curriculum-aligned problems across 12 educational frameworks.
            </p>
          </div>
          <div className="h-48 rounded-lg overflow-hidden relative">
            <img
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuBReG_0lZXVofHz_nNYFbXPy5DXFU8Z6e9CYxw1GLjZZZc6aLO8SsADCXYmk0IHzIo7mtXZlPHiaVI4nsHsYr0pMIEINVbaF2oP8paU22wreq0q_QmpHK45IEoxuEWoT1S8PXVFFl_PjdF3S4D_cxt_9EizfhtnTyOp_t0ESTnC8kypU8ur80WyXrfQJfN-myJ8BI4epPJQQCzazWht8Niczd9VwazSlZnaNLJ0GcAhgLLU17pCsIEtRKzm1SUPYr0XYig6dHDmqp4"
              alt="Abstract mathematical visualization"
              className="w-full h-full object-cover opacity-80"
            />
            <div className="absolute inset-0 bg-primary/20"></div>
          </div>
        </div>
      </section>

      {/* Bento Grid Section */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-20">
        {/* Similarity Upload Zone */}
        <div className="md:col-span-2 bg-surface-container-lowest rounded-xl relative overflow-hidden flex flex-col items-center justify-center p-12 text-center group cursor-pointer border border-transparent hover:border-primary/10 transition-all">
          <div className="signature-strip absolute left-0 top-0 bottom-0 w-1.5"></div>
          <div className="mb-6 p-6 rounded-full bg-surface-container">
            <Camera className="w-12 h-12 text-primary" />
          </div>
          <h2 className="font-headline text-3xl text-primary mb-2">Find Similar Problem</h2>
          <p className="text-on-surface-variant max-w-md mx-auto mb-8">
            Upload an image or paste text from a specific math problem. Our system will find structurally identical problems with different variables for practice.
          </p>
          <div className="flex gap-4">
            <button
              onClick={() => navigate('/similarity')}
              className="px-8 py-3 signature-strip text-white font-medium rounded-md hover:opacity-90 transition-all"
            >
              Upload Image
            </button>
            <button
              onClick={() => navigate('/similarity')}
              className="px-8 py-3 bg-surface-container-high text-on-surface font-medium rounded-md hover:bg-surface-dim transition-all"
            >
              Paste Text
            </button>
          </div>
        </div>

        {/* Subject Browse */}
        <div className="bg-surface-container-low rounded-xl p-8 flex flex-col justify-between">
          <div>
            <h3 className="font-headline text-2xl text-primary mb-6">Subject Browse</h3>
            <ul className="space-y-4">
              <li className="flex items-center justify-between p-3 hover:bg-surface-container-lowest rounded-lg transition-colors cursor-pointer group">
                <span className="text-on-surface font-medium">Geometry & Trigonometry</span>
                <Search className="w-5 h-5 text-outline group-hover:text-primary transition-colors" />
              </li>
              <li className="flex items-center justify-between p-3 hover:bg-surface-container-lowest rounded-lg transition-colors cursor-pointer group">
                <span className="text-on-surface font-medium">Statistics & Probability</span>
                <Search className="w-5 h-5 text-outline group-hover:text-primary transition-colors" />
              </li>
              <li className="flex items-center justify-between p-3 hover:bg-surface-container-lowest rounded-lg transition-colors cursor-pointer group">
                <span className="text-on-surface font-medium">Discrete Mathematics</span>
                <Search className="w-5 h-5 text-outline group-hover:text-primary transition-colors" />
              </li>
            </ul>
          </div>
          <button className="w-full mt-8 py-3 text-primary font-semibold border-b border-primary/20 hover:border-primary transition-all text-left flex items-center justify-between">
            View Full Curriculum Catalog
            <FileText className="w-5 h-5" />
          </button>
        </div>
      </section>

      {/* Trending Searches */}
      <section>
        <div className="flex items-center justify-between mb-8">
          <h3 className="font-headline text-2xl text-primary">Trending Searches</h3>
          <a href="#" className="text-sm font-label text-outline hover:text-primary transition-colors">See all global trends</a>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {trendingSearches.map((item, index) => (
            <div key={index} className="bg-surface-container-lowest p-6 rounded-lg shadow-sm border-l-4 border-secondary hover:translate-y-[-2px] transition-transform cursor-pointer">
              <div className="text-[10px] font-bold text-secondary uppercase tracking-widest mb-2">{item.category}</div>
              <h4 className="font-headline text-lg mb-3">{item.title}</h4>
              <p className="text-xs text-on-surface-variant mb-4">Finding intersections via substitution and elimination.</p>
              <div className="flex items-center gap-2 text-[10px] text-outline">
                <Eye className="w-3 h-3" />
                {item.searches} searches
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}

export default HomePage
