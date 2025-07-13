'use client'

import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Scissors, Menu, X } from 'lucide-react'
import { useState, useEffect } from 'react'
import { usePathname } from 'next/navigation'

export function Navigation() {
  const [isScrolled, setIsScrolled] = useState(false)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [isMounted, setIsMounted] = useState(false)
  const pathname = usePathname()
  
  const isAdminPage = pathname?.startsWith('/admin')

  useEffect(() => {
    // Set mounted to true after component mounts to prevent hydration mismatch
    setIsMounted(true)
    
    const handleScroll = () => {
      const scrollTop = window.scrollY
      setIsScrolled(scrollTop > 50)
    }

    // Only add scroll listener after mount
    if (typeof window !== 'undefined') {
      window.addEventListener('scroll', handleScroll)
      // Check initial scroll position
      handleScroll()
    }

    return () => {
      if (typeof window !== 'undefined') {
        window.removeEventListener('scroll', handleScroll)
      }
    }
  }, [])

  // Don't render navigation on any admin page
  if (isAdminPage) {
    return null
  }

  // Use isMounted to ensure consistent rendering between server and client
  const shouldShowScrollStyles = isMounted && isScrolled

  return (
    <nav className={`fixed top-0 left-0 right-0 z-[100] transition-all duration-300 ${
      shouldShowScrollStyles
        ? 'bg-black/95 backdrop-blur-lg border-b border-amber-500/20 shadow-lg' 
        : 'bg-black/80 backdrop-blur-sm'
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16 sm:h-20">
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-2 group">
            <div className="p-2 sm:p-3 rounded-full bg-gradient-to-br from-amber-500/20 to-yellow-600/20 group-hover:from-amber-400/30 group-hover:to-yellow-500/30 transition-all duration-300 border border-amber-500/30">
              <Scissors className="h-5 w-5 sm:h-6 sm:w-6 text-amber-400 group-hover:rotate-12 transition-transform duration-300" />
            </div>
            <span className="text-lg sm:text-xl font-bold text-white group-hover:text-amber-300 transition-colors duration-300">
              E & E Barbershop
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-6 lg:space-x-8">
            <Link 
              href="/" 
              className="text-white/90 hover:text-amber-300 transition-all duration-200 font-medium relative group px-2 py-1"
            >
              Home
              <div className="absolute inset-x-0 -bottom-1 h-0.5 bg-gradient-to-r from-amber-400 to-yellow-500 scale-x-0 group-hover:scale-x-100 transition-transform duration-300"></div>
            </Link>
            <Link 
              href="/about-us" 
              className="text-white/90 hover:text-amber-300 transition-all duration-200 font-medium relative group px-2 py-1"
            >
              About Us
              <div className="absolute inset-x-0 -bottom-1 h-0.5 bg-gradient-to-r from-amber-400 to-yellow-500 scale-x-0 group-hover:scale-x-100 transition-transform duration-300"></div>
            </Link>
            <Link 
              href="/book" 
              className="text-white/90 hover:text-amber-300 transition-all duration-200 font-medium relative group px-2 py-1"
            >
              Book Now
              <div className="absolute inset-x-0 -bottom-1 h-0.5 bg-gradient-to-r from-amber-400 to-yellow-500 scale-x-0 group-hover:scale-x-100 transition-transform duration-300"></div>
            </Link>
            <Link href="/admin">
              <Button 
                variant="outline" 
                size="sm"
                className="bg-white/10 backdrop-blur-sm border-amber-500/30 text-white hover:bg-amber-500/20 hover:border-amber-400/50 hover:text-amber-300 transition-all duration-300 font-medium"
              >
                Admin Login
              </Button>
            </Link>
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden">
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="p-2 rounded-lg hover:bg-amber-500/20 transition-colors duration-300 border border-amber-500/30 hover:border-amber-400/50"
              aria-label="Toggle mobile menu"
            >
              {isMobileMenuOpen ? (
                <X className="h-6 w-6 text-white" />
              ) : (
                <Menu className="h-6 w-6 text-white" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Menu - Only render after mount to prevent hydration mismatch */}
        {isMounted && isMobileMenuOpen && (
          <div className="md:hidden border-t border-amber-500/20 bg-black/95 backdrop-blur-lg">
            <div className="px-2 pt-2 pb-3 space-y-1">
              <Link 
                href="/" 
                className="block px-3 py-2 text-base text-white/90 hover:text-amber-300 hover:bg-amber-500/10 rounded-lg transition-all duration-200 font-medium"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                Home
              </Link>
              <Link 
                href="/about-us" 
                className="block px-3 py-2 text-base text-white/90 hover:text-amber-300 hover:bg-amber-500/10 rounded-lg transition-all duration-200 font-medium"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                About Us
              </Link>
              <Link 
                href="/book" 
                className="block px-3 py-2 text-base text-white/90 hover:text-amber-300 hover:bg-amber-500/10 rounded-lg transition-all duration-200 font-medium"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                Book Now
              </Link>
              <Link 
                href="/admin" 
                className="block px-3 py-2 text-base text-white/90 hover:text-amber-300 hover:bg-amber-500/10 rounded-lg transition-all duration-200 font-medium"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                Admin Login
              </Link>
            </div>
          </div>
        )}
      </div>
    </nav>
  )
} 