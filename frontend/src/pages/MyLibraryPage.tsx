import React, { useState, useEffect } from 'react'
import { Bookmark, FolderOpen, Plus, Edit, Trash2, Download } from 'lucide-react'
import { collectionsAPI, Collection } from '../lib/api'
import toast from 'react-hot-toast'

const MyLibraryPage: React.FC = () => {
  const [collections, setCollections] = useState<Collection[]>([])
  const [loading, setLoading] = useState(false)
  const [selectedCollection, setSelectedCollection] = useState<Collection | null>(null)

  useEffect(() => {
    loadCollections()
  }, [])

  const loadCollections = async () => {
    setLoading(true)
    try {
      const data = await collectionsAPI.getCollections()
      setCollections(data)
    } catch (error) {
      toast.error('Failed to load collections')
      console.error('Load collections error:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleCreateCollection = async () => {
    const name = prompt('Enter collection name:')
    if (!name?.trim()) return

    try {
      await collectionsAPI.createCollection({
        name: name.trim(),
        description: prompt('Enter description (optional):') || undefined
      })
      await loadCollections()
      toast.success('Collection created successfully!')
    } catch (error) {
      toast.error('Failed to create collection')
    }
  }

  const handleDeleteCollection = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to delete "${name}"?`)) return

    try {
      await collectionsAPI.deleteCollection(id)
      await loadCollections()
      toast.success('Collection deleted successfully!')
    } catch (error) {
      toast.error('Failed to delete collection')
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString()
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <header className="flex justify-between items-end">
        <div>
          <h1 className="text-5xl font-bold tracking-tight text-primary mb-2">The Curator's Library</h1>
          <p className="text-slate-500 font-body text-lg italic">Organized pedagogical resources for Advanced Calculus.</p>
        </div>
        <div className="flex gap-3">
          <button className="flex items-center gap-2 px-6 py-2 bg-surface-container-high text-on-surface rounded-md font-medium text-sm hover:bg-surface-container-highest transition-colors">
            <Download className="w-4 h-4" />
            Print List
          </button>
          <button className="flex items-center gap-2 px-6 py-2 bg-primary text-white rounded-md font-medium text-sm hover:opacity-90 transition-all">
            <Download className="w-4 h-4" />
            Export Collection to PDF
          </button>
        </div>
      </header>

      <div className="grid grid-cols-4 gap-8">
        {/* Left Column: Folders & Management */}
        <section className="col-span-1 space-y-8">
          <div>
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2 text-sky-950">
              <FolderOpen className="w-5 h-5" />
              Folders
            </h2>
            <div className="space-y-2">
              <div className="p-4 bg-surface-container-lowest border-l-4 border-primary rounded-r-md cursor-pointer flex justify-between items-center group">
                <span className="font-semibold text-primary">All Resources</span>
                <span className="text-xs bg-primary-fixed text-on-primary-fixed-variant px-2 py-0.5 rounded">
                  {collections.reduce((acc, col) => acc + (col.items?.length || 0), 0)}
                </span>
              </div>
              
              {collections.map((collection) => (
                <div
                  key={collection.id}
                  className="p-4 bg-surface-container-low hover:bg-surface-container-high rounded-md cursor-pointer flex justify-between items-center group transition-colors"
                  onClick={() => setSelectedCollection(collection)}
                >
                  <span className="text-slate-700">{collection.name}</span>
                  <span className="text-xs text-slate-400">
                    {collection.items?.length || 0}
                  </span>
                </div>
              ))}
              
              <button
                onClick={handleCreateCollection}
                className="w-full mt-4 py-3 border-2 border-dashed border-slate-200 text-slate-400 hover:border-primary hover:text-primary transition-all rounded-md flex items-center justify-center gap-2 text-sm font-medium"
              >
                <Plus className="w-4 h-4" />
                Create New Folder
              </button>
            </div>
          </div>

          <div className="p-6 bg-primary-fixed rounded-xl relative overflow-hidden">
            <div className="relative z-10">
              <h3 className="font-bold text-on-primary-fixed-variant mb-1">Library Insights</h3>
              <p className="text-sm text-sky-800 opacity-80 mb-4">Your collections focus 65% on Linear Algebra this month.</p>
              <button className="text-xs font-bold text-primary underline">View full analytics</button>
            </div>
          </div>
        </section>

        {/* Right Column: Content */}
        <div className="col-span-3 space-y-12">
          {selectedCollection ? (
            <div>
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-3xl font-bold tracking-tight text-sky-950">
                  {selectedCollection.name}
                </h2>
                <div className="flex gap-2">
                  <button className="p-2 text-slate-400 hover:text-primary transition-colors">
                    <Edit className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDeleteCollection(selectedCollection.id, selectedCollection.name)}
                    className="p-2 text-slate-400 hover:text-error transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {selectedCollection.items && selectedCollection.items.length > 0 ? (
                <div className="grid grid-cols-2 gap-6">
                  {selectedCollection.items.map((item) => (
                    <div key={item.id} className="relative bg-surface-container-lowest p-6 flex flex-col min-h-[180px] hover:translate-y-[-4px] transition-transform duration-300">
                      <div className="signature-strip absolute left-0 top-0 bottom-0 w-1.5"></div>
                      <div className="flex justify-between items-start mb-4">
                        <span className="text-[0.6rem] font-bold uppercase tracking-widest text-secondary px-2 py-1 bg-secondary-container rounded-sm">
                          {item.difficulty || 'Medium'}
                        </span>
                        <button className="text-slate-300 hover:text-error transition-colors">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <h3 className="text-xl font-bold text-sky-950 mb-2 leading-tight">
                        {item.title}
                      </h3>
                      <p className="text-sm text-slate-500 font-body flex-grow mb-4">
                        {item.fullText ? item.fullText.substring(0, 100) + '...' : 'No description available.'}
                      </p>
                      <div className="flex justify-between items-center pt-4 border-t border-slate-50">
                        <span className="text-xs text-slate-400 italic">
                          {formatDate(selectedCollection.createdAt)}
                        </span>
                        <div className="flex items-center gap-1 text-primary text-sm font-bold">
                          <span>{item.extractedQuestions?.length || 0} Questions</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <Bookmark className="w-16 h-16 text-outline mx-auto mb-4" />
                  <h3 className="text-xl font-headline text-on-surface mb-2">No items in this collection</h3>
                  <p className="text-on-surface-variant">Start adding tests and exercises to build your collection.</p>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-12">
              <FolderOpen className="w-16 h-16 text-outline mx-auto mb-4" />
              <h3 className="text-xl font-headline text-on-surface mb-2">Select a collection</h3>
              <p className="text-on-surface-variant">Choose a folder from the left to view its contents.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default MyLibraryPage
