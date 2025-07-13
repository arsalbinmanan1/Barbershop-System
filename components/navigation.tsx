'use client'

import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Scissors } from 'lucide-react'
import { useState, useEffect } from 'react'
import { usePathname } from 'next/navigation'

export function Navigation() {
  const [isScrolled, setIsScrolled] = useState(false)
  const pathname = usePathname()
  
  const isAdminPage = pathname?.startsWith('/admin')

  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY
      setIsScrolled(scrollTop > 50)
    }

    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  // Don't render navigation on any admin page
  if (isAdminPage) {
    return null
  }

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
      isScrolled
        ? 'glass backdrop-blur-lg bg-black/90 border-b border-cyan-500/30 shadow-lg shadow-cyan-500/10' 
        : 'bg-transparent'
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20 py-2">
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-2 group">
            <div className="p-3 rounded-full bg-gradient-to-br from-cyan-500/20 to-blue-600/20 group-hover:from-cyan-400/30 group-hover:to-blue-500/30 transition-all duration-300 border border-cyan-500/30 group-hover:border-cyan-400/50">
              <Scissors className="h-7 w-7 text-cyan-400 group-hover:rotate-12 transition-transform duration-300 group-hover:text-cyan-300" />
            </div>
            <span className="text-xl font-bold text-white drop-shadow-lg group-hover:text-cyan-300 transition-colors duration-300">
              E & E Barbershop
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            <Link 
              href="/" 
              className="text-white/90 hover:text-cyan-300 transition-all duration-200 font-medium drop-shadow-lg hover:scale-105 transform relative group"
            >
              Home
              <div className="absolute inset-x-0 -bottom-1 h-0.5 bg-gradient-to-r from-cyan-400 to-blue-500 scale-x-0 group-hover:scale-x-100 transition-transform duration-300"></div>
            </Link>
            <Link 
              href="/about-us" 
              className="text-white/90 hover:text-cyan-300 transition-all duration-200 font-medium drop-shadow-lg hover:scale-105 transform relative group"
            >
              About Us
              <div className="absolute inset-x-0 -bottom-1 h-0.5 bg-gradient-to-r from-cyan-400 to-blue-500 scale-x-0 group-hover:scale-x-100 transition-transform duration-300"></div>
            </Link>
            <Link 
              href="/book" 
              className="text-white/90 hover:text-cyan-300 transition-all duration-200 font-medium drop-shadow-lg hover:scale-105 transform relative group"
            >
              Book Now
              <div className="absolute inset-x-0 -bottom-1 h-0.5 bg-gradient-to-r from-cyan-400 to-blue-500 scale-x-0 group-hover:scale-x-100 transition-transform duration-300"></div>
            </Link>
            <Link href="/admin">
              <Button 
                variant="outline" 
                size="sm"
                className="glass border-cyan-500/30 text-white hover:bg-cyan-500/20 hover:border-cyan-400/50 hover:text-cyan-300 transition-all duration-300 font-medium backdrop-blur-sm"
              >
                Admin Login
              </Button>
            </Link>
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden">
            <MobileMenu />
          </div>
        </div>
      </div>
    </nav>
  )
}

function MobileMenu() {
  return (
    <div className="relative">
      <details className="group">
        <summary className="list-none cursor-pointer p-3 rounded-lg hover:bg-cyan-500/20 transition-colors duration-300 border border-cyan-500/30 hover:border-cyan-400/50">
          <div className="flex flex-col space-y-1.5">
            <div className="w-7 h-0.5 bg-white/90 group-hover:bg-cyan-300 transition-colors duration-300 drop-shadow-lg"></div>
            <div className="w-7 h-0.5 bg-white/90 group-hover:bg-cyan-300 transition-colors duration-300 drop-shadow-lg"></div>
            <div className="w-7 h-0.5 bg-white/90 group-hover:bg-cyan-300 transition-colors duration-300 drop-shadow-lg"></div>
          </div>
        </summary>
        
        <div className="absolute right-0 mt-2 w-48 glass bg-black/80 backdrop-blur-lg rounded-xl shadow-2xl py-2 z-50 border border-cyan-500/30 shadow-cyan-500/10">
          <Link 
            href="/" 
            className="block px-4 py-3 text-sm text-white/90 hover:text-cyan-300 hover:bg-cyan-500/20 transition-all duration-200 font-medium first:rounded-t-xl drop-shadow-lg"
          >
            Home
          </Link>
          <Link 
            href="/about-us" 
            className="block px-4 py-3 text-sm text-white/90 hover:text-cyan-300 hover:bg-cyan-500/20 transition-all duration-200 font-medium drop-shadow-lg"
          >
            About Us
          </Link>
          <Link 
            href="/book" 
            className="block px-4 py-3 text-sm text-white/90 hover:text-cyan-300 hover:bg-cyan-500/20 transition-all duration-200 font-medium drop-shadow-lg"
          >
            Book Now
          </Link>
          <Link 
            href="/admin" 
            className="block px-4 py-3 text-sm text-white/90 hover:text-cyan-300 hover:bg-cyan-500/20 transition-all duration-200 font-medium last:rounded-b-xl drop-shadow-lg"
          >
            Admin Login
          </Link>
        </div>
      </details>
    </div>
  )
} 