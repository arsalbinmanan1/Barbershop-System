'use client'

import { useState, useEffect, ReactNode } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { createSupabaseClient } from '@/lib/supabase'
import { 
  LayoutDashboard, 
  Calendar, 
  Users, 
  Settings, 
  Scissors, 
  LogOut, 
  Menu, 
  X,
  Download,
  UserCheck,
  UserPlus
} from 'lucide-react'

interface AdminLayoutProps {
  children: ReactNode
}

export function AdminLayout({ children }: AdminLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const pathname = usePathname()
  const router = useRouter()
  const supabase = createSupabaseClient()

  useEffect(() => {
    checkAuth()
  }, [])

  const checkAuth = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        setIsAuthenticated(true)
      } else {
        router.push('/admin/login')
      }
    } catch (error) {
      console.error('Error checking auth:', error)
      router.push('/admin/login')
    } finally {
      setIsLoading(false)
    }
  }

  const onLogout = async () => {
    await supabase.auth.signOut()
    setIsAuthenticated(false)
    router.push('/admin/login')
  }

  const navigation = [
    {
      name: 'Dashboard',
      href: '/admin',
      icon: LayoutDashboard,
      current: pathname === '/admin'
    },
    {
      name: 'Bookings',
      href: '/admin/bookings',
      icon: Calendar,
      current: pathname === '/admin/bookings'
    },
    {
      name: 'Create Booking',
      href: '/admin/bookings/create',
      icon: UserPlus,
      current: pathname === '/admin/bookings/create'
    },
    {
      name: 'Customers',
      href: '/admin/customers',
      icon: Users,
      current: pathname === '/admin/customers'
    },
    {
      name: 'Services',
      href: '/admin/services',
      icon: Scissors,
      current: pathname === '/admin/services'
    },
    {
      name: 'Working Hours',
      href: '/admin/working-hours',
      icon: Settings,
      current: pathname === '/admin/working-hours'
    }
  ]

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return null // Will redirect to login
  }

  return (
    <div className="h-screen bg-gray-100">
      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 flex z-40 md:hidden">
          <div className="fixed inset-0 bg-gray-600 bg-opacity-75" onClick={() => setSidebarOpen(false)} />
          <div className="relative flex-1 flex flex-col max-w-xs w-full bg-white">
            <div className="absolute top-0 right-0 -mr-12 pt-2">
              <button
                onClick={() => setSidebarOpen(false)}
                className="ml-1 flex items-center justify-center h-10 w-10 rounded-full focus:outline-none focus:ring-2 focus:ring-inset focus:ring-white"
              >
                <X className="h-6 w-6 text-white" />
              </button>
            </div>
            <SidebarContent navigation={navigation} onLogout={onLogout} />
          </div>
        </div>
      )}

      {/* Desktop sidebar - Fixed position */}
      <div className="hidden md:block fixed inset-y-0 left-0 z-30 w-64">
        <SidebarContent navigation={navigation} onLogout={onLogout} />
      </div>

      {/* Main content - Offset for fixed sidebar */}
      <div className="md:ml-64 flex flex-col h-screen">
        {/* Mobile header */}
        <div className="md:hidden pl-1 pt-1 sm:pl-3 sm:pt-3 bg-white border-b border-gray-200">
          <button
            onClick={() => setSidebarOpen(true)}
            className="-ml-0.5 -mt-0.5 h-12 w-12 inline-flex items-center justify-center rounded-md text-gray-500 hover:text-gray-900 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-blue-500"
          >
            <Menu className="h-6 w-6" />
          </button>
        </div>

        {/* Main content area - Scrollable */}
        <main className="flex-1 overflow-y-auto bg-gray-100 focus:outline-none">
          <div className="py-6">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8">
              {children}
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}

interface SidebarContentProps {
  navigation: Array<{
    name: string
    href: string
    icon: any
    current: boolean
  }>
  onLogout: () => void
}

function SidebarContent({ navigation, onLogout }: SidebarContentProps) {
  return (
    <div className="flex flex-col h-screen pt-5 pb-4 bg-white border-r border-gray-200">
      {/* Logo */}
      <div className="flex items-center flex-shrink-0 px-4 mb-8">
        <div className="flex items-center space-x-2">
          <div className="p-2 rounded-lg bg-blue-600">
            <Scissors className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">E & E Admin</h1>
            <p className="text-sm text-gray-500">Management Portal</p>
          </div>
        </div>
      </div>

      {/* Navigation - Scrollable if needed */}
      <nav className="flex-1 px-2 overflow-y-auto">
        <div className="space-y-1">
          {navigation.map((item) => {
            const Icon = item.icon
            return (
              <Link
                key={item.name}
                href={item.href}
                className={`
                  group flex items-center px-2 py-2 text-sm font-medium rounded-md transition-colors duration-200
                  ${item.current
                    ? 'bg-blue-100 text-blue-900 border-r-2 border-blue-600'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                  }
                `}
              >
                <Icon
                  className={`
                    mr-3 h-5 w-5 transition-colors duration-200
                    ${item.current ? 'text-blue-600' : 'text-gray-400 group-hover:text-gray-500'}
                  `}
                />
                {item.name}
              </Link>
            )
          })}
        </div>
      </nav>

      {/* Bottom section - Always visible */}
      <div className="flex-shrink-0 px-2 space-y-2 mt-4">
        <div className="px-2 py-3 bg-gray-50 rounded-lg">
          <div className="flex items-center space-x-2">
            <UserCheck className="h-5 w-5 text-green-500" />
            <div>
              <p className="text-sm font-medium text-gray-900">Admin User</p>
              <p className="text-xs text-gray-500">Logged in</p>
            </div>
          </div>
        </div>
        
        <Button
          onClick={onLogout}
          variant="outline"
          className="w-full flex items-center justify-center"
        >
          <LogOut className="h-4 w-4 mr-2" />
          Sign Out
        </Button>
      </div>
    </div>
  )
} 