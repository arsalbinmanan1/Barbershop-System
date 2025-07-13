'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Calendar, DollarSign, Users, Clock, CheckCircle, XCircle, AlertCircle, UserPlus, Zap } from 'lucide-react'
import { createSupabaseClient } from '@/lib/supabase'
import { formatCurrency } from '@/lib/utils'
import { AdminLayout } from '@/components/AdminLayout'
import Link from 'next/link'

interface Booking {
  id: string
  full_name: string
  email: string
  phone: string
  services: string[]
  preferred_date: string
  preferred_time: string
  status: 'pending' | 'missed' | 'completed'
  created_at: string
  notes?: string
}

interface Stats {
  totalBookings: number
  pendingBookings: number
  completedBookings: number
  missedBookings: number
  todaysBookings: number
  totalRevenue: number
  weeklyRevenue: number
  monthlyRevenue: number
  totalCustomers: number
  weeklyBookings: number
  monthlyBookings: number
}

export default function AdminDashboardPage() {
  const [bookings, setBookings] = useState<Booking[]>([])
  const [stats, setStats] = useState<Stats | null>(null)
  const [filter, setFilter] = useState<string>('all')
  const [currentDate, setCurrentDate] = useState<string>('')
  
  const supabase = createSupabaseClient()

  useEffect(() => {
    // Set current date
    const today = new Date()
    setCurrentDate(today.toLocaleDateString('en-US', { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    }))

    // Auto-update missed appointments first, then fetch data
    updateMissedAppointments().then(() => {
      fetchBookings()
      fetchStats()
    })
  }, [filter])

  const fetchBookings = async () => {
    try {
      let query = supabase
        .from('bookings')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(10) // Show only recent bookings on dashboard

      if (filter !== 'all') {
        query = query.eq('status', filter)
      }

      const { data, error } = await query

      if (error) {
        console.error('Error fetching bookings:', error)
        return
      }

      // Fetch services to convert IDs to names
      const { data: allServices } = await supabase
        .from('services')
        .select('id, name')
        .eq('active', true)

      const serviceMap = new Map(
        (allServices || []).map(service => [service.id, service.name])
      )

      // Convert service IDs to names
      const bookingsWithServiceNames = (data || []).map(booking => ({
        ...booking,
        services: booking.services.map((serviceId: string) => 
          serviceMap.get(serviceId) || serviceId
        )
      }))

      setBookings(bookingsWithServiceNames)
    } catch (error) {
      console.error('Error fetching bookings:', error)
    }
  }

  const updateMissedAppointments = async () => {
    try {
      // Use the database function to mark missed appointments
      const { error } = await supabase.rpc('mark_missed_appointments')

      if (error) {
        console.error('Error marking missed appointments:', error)
        return
      }

      // Refresh the data after updating
      fetchBookings()
      fetchStats()
    } catch (error) {
      console.error('Error in updateMissedAppointments:', error)
    }
  }

  const fetchStats = async () => {
    try {
      // Fetch all bookings for stats
      const { data: allBookings, error: bookingsError } = await supabase
        .from('bookings')
        .select('*')

      if (bookingsError) {
        console.error('Error fetching bookings for stats:', bookingsError)
        return
      }

      // Fetch customers for stats
      const { data: customers, error: customersError } = await supabase
        .from('customers')
        .select('id')

      if (customersError) {
        console.error('Error fetching customers for stats:', customersError)
      }

      // Fetch invoice stats
      const { data: invoices, error: invoicesError } = await supabase
        .from('invoices')
        .select('total, created_at, status')
        .eq('status', 'paid')

      if (invoicesError) {
        console.error('Error fetching invoices for stats:', invoicesError)
      }

      const now = new Date()
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
      const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
      const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)

      const totalRevenue = invoices?.reduce((sum, invoice) => sum + invoice.total, 0) || 0
      const weeklyRevenue = invoices?.filter(invoice => 
        new Date(invoice.created_at) >= weekAgo
      ).reduce((sum, invoice) => sum + invoice.total, 0) || 0
      const monthlyRevenue = invoices?.filter(invoice => 
        new Date(invoice.created_at) >= monthAgo
      ).reduce((sum, invoice) => sum + invoice.total, 0) || 0

      // Calculate booking stats
      const todaysBookings = allBookings?.filter(b => {
        const bookingDate = new Date(b.preferred_date)
        return bookingDate >= today && bookingDate < new Date(today.getTime() + 24 * 60 * 60 * 1000)
      }).length || 0

      const weeklyBookings = allBookings?.filter(b => 
        new Date(b.created_at) >= weekAgo
      ).length || 0

      const monthlyBookings = allBookings?.filter(b => 
        new Date(b.created_at) >= monthAgo
      ).length || 0

      const stats: Stats = {
        totalBookings: allBookings?.length || 0,
        pendingBookings: allBookings?.filter(b => b.status === 'pending').length || 0,
        completedBookings: allBookings?.filter(b => b.status === 'completed').length || 0,
        missedBookings: allBookings?.filter(b => b.status === 'missed').length || 0,
        todaysBookings,
        totalRevenue,
        weeklyRevenue,
        monthlyRevenue,
        totalCustomers: customers?.length || 0,
        weeklyBookings,
        monthlyBookings
      }

      setStats(stats)
    } catch (error) {
      console.error('Error fetching stats:', error)
    }
  }

  const updateBookingStatus = async (bookingId: string, status: string) => {
    try {
      const { error } = await supabase
        .from('bookings')
        .update({ status })
        .eq('id', bookingId)

      if (error) {
        console.error('Error updating booking status:', error)
        return
      }

      // Refresh bookings and stats
      fetchBookings()
      fetchStats()
    } catch (error) {
      console.error('Error updating booking status:', error)
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
        return <AlertCircle className="h-4 w-4 text-yellow-500" />
      case 'missed':
        return <XCircle className="h-4 w-4 text-red-500" />
      case 'completed':
        return <CheckCircle className="h-4 w-4 text-green-500" />
      default:
        return <AlertCircle className="h-4 w-4 text-gray-500" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'text-yellow-600 bg-yellow-50'
      case 'missed':
        return 'text-red-600 bg-red-50'
      case 'completed':
        return 'text-green-600 bg-green-50'
      default:
        return 'text-gray-600 bg-gray-50'
    }
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600">Overview of your barbershop operations</p>
          <p className="text-sm text-gray-500 mt-1">Today: {currentDate}</p>
        </div>

        {/* Stats Cards */}
        {stats && (
          <>
            {/* Today's Overview */}
            <Card className="bg-gradient-to-r from-blue-50 to-blue-100">
              <CardHeader>
                <CardTitle className="text-lg font-semibold text-blue-800">Today's Overview</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-blue-600">{stats.todaysBookings}</div>
                    <p className="text-sm text-blue-600">Appointments Today</p>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-600">{formatCurrency(stats.weeklyRevenue)}</div>
                    <p className="text-sm text-green-600">This Week's Revenue</p>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-purple-600">{stats.weeklyBookings}</div>
                    <p className="text-sm text-purple-600">This Week's Bookings</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Main Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card className="hover-lift">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Bookings</CardTitle>
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.totalBookings}</div>
                  <p className="text-xs text-muted-foreground">
                    Since ever
                  </p>
                </CardContent>
              </Card>

              <Card className="hover-lift">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Completed</CardTitle>
                  <CheckCircle className="h-4 w-4 text-green-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-green-600">{stats.completedBookings}</div>
                  <p className="text-xs text-muted-foreground">
                    Services completed
                  </p>
                </CardContent>
              </Card>

              <Card className="hover-lift">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Pending</CardTitle>
                  <Clock className="h-4 w-4 text-orange-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-orange-600">{stats.pendingBookings}</div>
                  <p className="text-xs text-muted-foreground">
                    Awaiting treatment
                  </p>
                </CardContent>
              </Card>

              <Card className="hover-lift">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Missed</CardTitle>
                  <XCircle className="h-4 w-4 text-red-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-red-600">{stats?.missedBookings || 0}</div>
                  <p className="text-xs text-muted-foreground">
                    No-shows
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Revenue and Customer Stats */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card className="hover-lift">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <DollarSign className="h-5 w-5 text-green-600" />
                    Revenue Statistics
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium">Total Revenue</span>
                      <span className="text-lg font-bold text-green-600">{formatCurrency(stats.totalRevenue)}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-muted-foreground">Monthly</span>
                      <span className="font-semibold">{formatCurrency(stats.monthlyRevenue)}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-muted-foreground">Weekly</span>
                      <span className="font-semibold">{formatCurrency(stats.weeklyRevenue)}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="hover-lift">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Users className="h-5 w-5 text-blue-600" />
                    Customer Statistics
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium">Total Customers</span>
                      <span className="text-lg font-bold text-blue-600">{stats?.totalCustomers || 0}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-muted-foreground">Monthly Bookings</span>
                      <span className="font-semibold">{stats.monthlyBookings}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-muted-foreground">Weekly Bookings</span>
                      <span className="font-semibold">{stats.weeklyBookings}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Quick Actions */}
            <Card className="hover-lift">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Zap className="h-5 w-5 text-amber-600" />
                  Quick Actions
                </CardTitle>
                <CardDescription>
                  Common tasks to help you manage your barbershop
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-3">
                  <Link href="/admin/bookings/create">
                    <Button className="bg-blue-600 hover:bg-blue-700">
                      <UserPlus className="h-4 w-4 mr-2" />
                      Create Walk-in Booking
                    </Button>
                  </Link>
                  <Link href="/admin/bookings">
                    <Button variant="outline">
                      <Calendar className="h-4 w-4 mr-2" />
                      View All Bookings
                    </Button>
                  </Link>
                  <Link href="/admin/customers">
                    <Button variant="outline">
                      <Users className="h-4 w-4 mr-2" />
                      Manage Customers
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </>
        )}

        {/* Recent Bookings */}
        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <div>
                <CardTitle>Recent Bookings</CardTitle>
                <CardDescription>Latest customer appointments</CardDescription>
              </div>
              <div className="flex gap-2">
                <select
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                  className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="all">All Status</option>
                  <option value="pending">Pending</option>
                  <option value="completed">Completed</option>
                  <option value="missed">Missed</option>
                </select>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="border-b">
                    <th className="text-left p-4 font-medium">Customer</th>
                    <th className="text-left p-4 font-medium">Services</th>
                    <th className="text-left p-4 font-medium">Date & Time</th>
                    <th className="text-left p-4 font-medium">Status</th>
                    <th className="text-left p-4 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {bookings.map((booking) => (
                    <tr key={booking.id} className="border-b hover:bg-gray-50">
                      <td className="p-4">
                        <div>
                          <div className="font-medium">{booking.full_name}</div>
                          <div className="text-sm text-gray-500">{booking.email}</div>
                          <div className="text-sm text-gray-500">{booking.phone}</div>
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="text-sm">
                          {booking.services.join(', ')}
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="text-sm">
                          <div>{booking.preferred_date}</div>
                          <div className="text-gray-500">{booking.preferred_time}</div>
                        </div>
                      </td>
                      <td className="p-4">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(booking.status)}`}>
                          {getStatusIcon(booking.status)}
                          <span className="ml-1 capitalize">{booking.status.replace('_', ' ')}</span>
                        </span>
                      </td>
                      <td className="p-4">
                        <div className="flex gap-2">
                          {booking.status === 'pending' && (
                            <Button
                              size="sm"
                              onClick={() => updateBookingStatus(booking.id, 'completed')}
                            >
                              Complete
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              
              {bookings.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  <Calendar className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                  <p>No bookings found</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  )
} 