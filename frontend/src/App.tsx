import React from 'react'
import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import HomePage from './pages/HomePage'
import SearchResultsPage from './pages/SearchResultsPage.tsx'
import MyLibraryPage from './pages/MyLibraryPage.tsx'
import SimilarityPage from './pages/SimilarityPage.tsx'

function App() {
  return (
    <div className="min-h-screen bg-surface text-on-surface">
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<HomePage />} />
          <Route path="search" element={<SearchResultsPage />} />
          <Route path="library" element={<MyLibraryPage />} />
          <Route path="similarity" element={<SimilarityPage />} />
        </Route>
      </Routes>
    </div>
  )
}

export default App
