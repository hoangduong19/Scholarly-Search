import React from 'react'
import { Outlet, Link, useLocation } from 'react-router-dom'
import { Search, Bell, BookOpen, Calculator, Clock } from 'lucide-react'

const Layout: React.FC = () => {
  const location = useLocation()

  const isActive = (path: string) => location.pathname === path

  return (
    <div className="min-h-screen">
      {/* TopAppBar */}
      <header className="fixed top-0 w-full z-50 flex justify-between items-center px-8 py-3 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md">
        <div className="flex items-center gap-8">
          <Link to="/" className="text-2xl font-bold font-headline text-sky-950 dark:text-white tracking-tight italic">
            Scholarly
          </Link>
          <nav className="hidden md:flex items-center gap-6">
            <Link
              to="/"
              className={`font-headline text-lg font-medium tracking-tight ${
                isActive('/') ? 'text-sky-900 dark:text-sky-400 border-b-2 border-sky-900 dark:border-sky-400 pb-1' : 'text-slate-500 dark:text-slate-400 hover:text-sky-800 dark:hover:text-sky-200'
              }`}
            >
              Discover
            </Link>
            <Link
              to="/library"
              className={`font-headline text-lg font-medium tracking-tight ${
                isActive('/library') ? 'text-sky-900 dark:text-sky-400 border-b-2 border-sky-900 dark:border-sky-400 pb-1' : 'text-slate-500 dark:text-slate-400 hover:text-sky-800 dark:hover:text-sky-200'
              }`}
            >
              My Library
            </Link>
          </nav>
        </div>
        <div className="flex items-center gap-4">
          <button className="p-2 text-slate-500 hover:bg-slate-50 transition-colors duration-200 rounded-full">
            <Clock className="w-5 h-5" />
          </button>
          <button className="p-2 text-slate-500 hover:bg-slate-50 transition-colors duration-200 rounded-full">
            <Bell className="w-5 h-5" />
          </button>
          <div className="h-8 w-8 rounded-full bg-slate-200 overflow-hidden ml-2">
            <img 
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuCSqV6kLSgjWWBZZfAaQ0qyfrsCA_Jy5o4oktTjWFWAdsmixgRMcWYo9vDchFiOcLH9KZSU7vlyOz-RpJ6Nbrixed0zuuxpBrke-5xTVh3zCLakWlQtkJtykGz8GTfY5PTcFAxxWzUx4YX8E5fyJdYtfNAt84UDufd0UdBNq3Wg0W6MpebZ8zIR4TL-LFlrWbL0ef-h_k4ah6cm0HEbZeFSzy4Fc0PeGBOqNinj6BS5jxsD1pfTyAOmgoB6BB83XvIocUwlVsGJV_s"
              alt="User profile avatar" 
              className="h-full w-full object-cover" 
            />
          </div>
        </div>
      </header>

      {/* SideNavBar */}
      <aside className="fixed left-0 top-[64px] h-[calc(100vh-64px)] w-72 flex flex-col p-6 space-y-6 overflow-y-auto bg-slate-50 dark:bg-slate-950 transform -translate-x-full md:translate-x-0 transition-transform hidden lg:flex">
        <div className="space-y-1">
          <h5 className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] px-3 mb-2">Curriculum Filters</h5>
          <nav className="space-y-1">
            <a href="#" className="flex items-center gap-3 px-4 py-3 bg-white dark:bg-slate-900 text-sky-900 dark:text-sky-300 font-semibold rounded-l-lg border-r-4 border-sky-900 dark:border-sky-400 group">
              <Search className="w-5 h-5" />
              <span className="font-body text-sm font-medium">Search</span>
            </a>
            <a href="#" className="flex items-center gap-3 px-4 py-3 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900/50 transition-transform duration-150 hover:translate-x-1 group">
              <BookOpen className="w-5 h-5" />
              <span className="font-body text-sm font-medium">Subject</span>
            </a>
            <a href="#" className="flex items-center gap-3 px-4 py-3 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900/50 transition-transform duration-150 hover:translate-x-1 group">
              <Calculator className="w-5 h-5" />
              <span className="font-body text-sm font-medium">Topics</span>
            </a>
          </nav>
        </div>
      </aside>

      {/* Main Content */}
      <main className="pt-24 pb-12 px-8 max-w-7xl mx-auto min-h-screen md:ml-72">
        <Outlet />
      </main>
    </div>
  )
}

export default Layout
