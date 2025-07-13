'use client'

import { useState, useEffect, useMemo, useCallback } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Calendar, Users, Clock, CheckCircle, XCircle, AlertCircle, DollarSign, Mail, Printer, Search, Filter, UserPlus } from 'lucide-react'
import { AdminLayout } from '@/components/AdminLayout'
import { formatCurrency } from '@/lib/utils'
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
  discount_amount?: number
  subtotal: number
  total: number
  isPastDue: boolean
  customers?: {
    id: string
    full_name: string
    email: string
    phone: string
    total_visits: number
    total_spent: number
  }
}

export default function BookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [searchTerm, setSearchTerm] = useState('')
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('')
  const [isCompleting, setIsCompleting] = useState<string | null>(null)
  const [discountInputs, setDiscountInputs] = useState<{ [key: string]: number }>({})

  // Debounce search term
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm)
    }, 300)
    return () => clearTimeout(timer)
  }, [searchTerm])

  useEffect(() => {
    fetchBookings()
  }, [statusFilter, debouncedSearchTerm]) // Fetch from server instead of client filtering

  const fetchBookings = useCallback(async () => {
    setIsLoading(true)
    try {
      // Build query parameters for server-side filtering
      const params = new URLSearchParams()
      if (statusFilter !== 'all') params.set('status', statusFilter)
      if (debouncedSearchTerm) params.set('search', debouncedSearchTerm)
      params.set('limit', '25') // Pagination
      
      const response = await fetch(`/api/bookings/admin?${params.toString()}`)
      if (!response.ok) {
        throw new Error('Failed to fetch bookings')
      }
      const data = await response.json()
      setBookings(data.bookings || [])
      
      // Initialize discount inputs
      const initialDiscounts: { [key: string]: number } = {}
      data.bookings?.forEach((booking: Booking) => {
        initialDiscounts[booking.id] = booking.discount_amount || 0
      })
      setDiscountInputs(initialDiscounts)
    } catch (error) {
      console.error('Error fetching bookings:', error)
      alert('Failed to load bookings')
    } finally {
      setIsLoading(false)
    }
  }, [statusFilter, debouncedSearchTerm])

  // No need for client-side filtering anymore - using server-side filtering

  const handleCompleteBooking = async (bookingId: string) => {
    const discountAmount = discountInputs[bookingId] || 0
    
    setIsCompleting(bookingId)
    try {
      const response = await fetch(`/api/bookings/${bookingId}/complete`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ discountAmount }),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to complete booking')
      }

      await fetchBookings()
      alert('Booking completed successfully! Invoice has been sent to customer.')
    } catch (error) {
      console.error('Error completing booking:', error)
      alert(`Failed to complete booking: ${error instanceof Error ? error.message : 'Unknown error'}`)
    } finally {
      setIsCompleting(null)
    }
  }

  const handleDiscountChange = (bookingId: string, discount: number) => {
    // Find the booking to get the subtotal for validation
    const booking = bookings.find(b => b.id === bookingId)
    if (booking) {
      // Ensure discount doesn't exceed subtotal
      const validDiscount = Math.min(Math.max(0, discount), booking.subtotal)
      setDiscountInputs(prev => ({
        ...prev,
        [bookingId]: validDiscount
      }))
    }
  }

  const handlePrintInvoice = (booking: Booking) => {
    // Create a simple invoice print window
    const discountAmount = discountInputs[booking.id] || 0
    const subtotal = booking.subtotal
    const finalTotal = Math.max(0, subtotal - discountAmount)

    const printWindow = window.open('', '_blank')
    if (printWindow) {
      printWindow.document.write(`
        <html>
          <head>
            <title>Invoice - ${booking.full_name}</title>
            <style>
              body { font-family: Arial, sans-serif; margin: 20px; }
              .header { text-align: center; margin-bottom: 30px; }
              .invoice-details { margin-bottom: 20px; }
              .services { margin-bottom: 20px; }
              .total { font-weight: bold; font-size: 18px; margin-top: 10px; }
              table { width: 100%; border-collapse: collapse; }
              th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
              th { background-color: #f2f2f2; }
            </style>
          </head>
          <body>
            <div class="header">
              <h1>E & E Barbershop</h1>
              <h2>Invoice</h2>
            </div>
            <div class="invoice-details">
              <p><strong>Customer:</strong> ${booking.full_name}</p>
              <p><strong>Email:</strong> ${booking.email}</p>
              <p><strong>Phone:</strong> ${booking.phone}</p>
              <p><strong>Date:</strong> ${booking.preferred_date}</p>
              <p><strong>Time:</strong> ${booking.preferred_time}</p>
            </div>
            <div class="services">
              <h3>Services</h3>
              <table>
                <thead>
                  <tr>
                    <th>Service</th>
                    <th>Price</th>
                  </tr>
                </thead>
                <tbody>
                  ${booking.services.map(service => `
                    <tr>
                      <td>${service}</td>
                      <td>Included in total</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
            <div class="total">
              <p>Subtotal: ${formatCurrency(subtotal)}</p>
              ${discountAmount > 0 ? `<p>Discount: -${formatCurrency(discountAmount)}</p>` : ''}
              <p>Total: ${formatCurrency(finalTotal)}</p>
            </div>
          </body>
        </html>
      `)
      printWindow.document.close()
      printWindow.focus()
      printWindow.print()
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
        return <Clock className="h-4 w-4" />
      case 'completed':
        return <CheckCircle className="h-4 w-4" />
      case 'missed':
        return <AlertCircle className="h-4 w-4" />
      default:
        return <Clock className="h-4 w-4" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800'
      case 'completed':
        return 'bg-green-100 text-green-800'
      case 'missed':
        return 'bg-red-100 text-red-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  if (isLoading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-64">
          <div className="text-lg">Loading bookings...</div>
        </div>
      </AdminLayout>
    )
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Bookings</h1>
            <p className="text-gray-600">Manage all customer appointments and bookings</p>
          </div>
          <div className="flex gap-2">
            <Link href="/admin/bookings/create">
              <Button className="bg-blue-600 hover:bg-blue-700">
                <UserPlus className="h-4 w-4 mr-2" />
                Create Booking
              </Button>
            </Link>
            <Button onClick={fetchBookings} variant="outline">
              Refresh
            </Button>
          </div>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Total</p>
                  <p className="text-2xl font-bold">{bookings.length}</p>
                </div>
                <Calendar className="h-6 w-6 text-gray-400" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Pending</p>
                  <p className="text-2xl font-bold text-yellow-600">
                    {bookings.filter(b => b.status === 'pending').length}
                  </p>
                </div>
                <Clock className="h-6 w-6 text-yellow-400" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Completed</p>
                  <p className="text-2xl font-bold text-green-600">
                    {bookings.filter(b => b.status === 'completed').length}
                  </p>
                </div>
                <CheckCircle className="h-6 w-6 text-green-400" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Missed</p>
                  <p className="text-2xl font-bold text-red-600">
                    {bookings.filter(b => b.status === 'missed').length}
                  </p>
                </div>
                <XCircle className="h-6 w-6 text-red-400" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Missed</p>
                  <p className="text-2xl font-bold text-red-600">
                    {bookings.filter(b => b.status === 'missed').length}
                  </p>
                </div>
                <XCircle className="h-6 w-6 text-gray-400" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Filter className="h-5 w-5" />
              Filters
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex gap-4 items-end">
              <div className="flex-1">
                <Label htmlFor="search">Search</Label>
                <div className="relative">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <Input
                    id="search"
                    placeholder="Search by name, email, or phone..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="status">Status</Label>
                <select
                  id="status"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="all">All Status</option>
                  <option value="pending">Pending</option>

                  <option value="completed">Completed</option>
                  <option value="missed">Missed</option>

                </select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Bookings Table */}
        <Card>
          <CardHeader>
            <CardTitle>All Bookings</CardTitle>
            <CardDescription>
              Manage customer appointments, apply discounts, and complete bookings
            </CardDescription>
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
                    <th className="text-left p-4 font-medium">Discount</th>
                    <th className="text-left p-4 font-medium">Total</th>
                    <th className="text-left p-4 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {bookings.map((booking: Booking) => (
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
                          <div className={booking.isPastDue ? 'text-red-600 font-medium' : ''}>
                            {booking.preferred_date}
                          </div>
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
                        <div className="flex items-center gap-2">
                          <DollarSign className="h-4 w-4 text-gray-400" />
                          <Input
                            type="number"
                            min="0"
                            max={booking.subtotal}
                            step="0.01"
                            value={discountInputs[booking.id] || 0}
                            onChange={(e) => handleDiscountChange(booking.id, parseFloat(e.target.value) || 0)}
                            className="w-20 text-sm"
                            disabled={booking.status === 'completed'}
                            title={`Maximum discount: ${formatCurrency(booking.subtotal)}`}
                          />
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="text-sm font-medium">
                          {formatCurrency(Math.max(0, booking.subtotal - (discountInputs[booking.id] || 0)))}
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="flex gap-2">
                          {booking.status === 'pending' && (
                            <Button
                              size="sm"
                              onClick={() => handleCompleteBooking(booking.id)}
                              disabled={isCompleting === booking.id}
                              className="bg-green-600 hover:bg-green-700"
                            >
                              {isCompleting === booking.id ? 'Completing...' : 'Complete'}
                            </Button>
                          )}
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handlePrintInvoice(booking)}
                          >
                            <Printer className="h-4 w-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              
              {bookings.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  <Users className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                  <p>No bookings found</p>
                  <p className="text-sm mt-2">Try adjusting your filters or search terms</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  )
} 