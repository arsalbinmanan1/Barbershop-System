'use client'

import { usePathname } from 'next/navigation'

export function ConditionalFooter() {
  const pathname = usePathname()
  
  // Don't show footer on admin pages
  if (pathname.startsWith('/admin')) {
    return null
  }

  return (
    <footer className="bg-gray-900 text-white py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <h3 className="text-lg font-semibold mb-4">E & E Barbershop</h3>
            <p className="text-gray-300">
              Professional hair care services with a personal touch. 
              Book your appointment online for convenience.
            </p>
          </div>
          
          <div>
            <h3 className="text-lg font-semibold mb-4">Quick Links</h3>
            <ul className="space-y-2 text-gray-300">
              <li><a href="/" className="hover:text-white transition-colors">Home</a></li>
              <li><a href="/about-us" className="hover:text-white transition-colors">About Us</a></li>
              <li><a href="/book" className="hover:text-white transition-colors">Book Now</a></li>
            </ul>
          </div>
          
          <div>
            <h3 className="text-lg font-semibold mb-4">Contact Info</h3>
            <ul className="space-y-2 text-gray-300">
              <li>📞 (555) 123-4567</li>
              <li>📧 info@eebarbershop.com</li>
              <li>📍 123 Main Street, City, State 12345</li>
              <li>🕒 Mon-Sat: 9AM-7PM, Sun: 10AM-5PM</li>
            </ul>
          </div>
        </div>
        
        <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400">
          <p>&copy; 2024 E & E Barbershop. All rights reserved.</p>
        </div>
      </div>
    </footer>
  )
} 