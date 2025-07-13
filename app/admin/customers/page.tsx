'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Users, Download, Search, Calendar, Mail, Phone, MapPin } from 'lucide-react'
import { createSupabaseClient } from '@/lib/supabase'
import { AdminLayout } from '@/components/AdminLayout'
import * as XLSX from 'xlsx'

interface Customer {
  id: string
  full_name: string
  email: string
  phone: string
  total_bookings: number
  last_visit: string
  total_spent: number
  created_at: string
  status: 'active' | 'inactive'
}

export default function CustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>([])
  const [filteredCustomers, setFilteredCustomers] = useState<Customer[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  
  const supabase = createSupabaseClient()

  useEffect(() => {
    fetchCustomers()
  }, [])

  useEffect(() => {
    filterCustomers()
  }, [searchTerm, statusFilter, customers])

  const fetchCustomers = async () => {
    setIsLoading(true)
    try {
      // Get all unique customers from bookings
      const { data: bookings, error: bookingsError } = await supabase
        .from('bookings')
        .select(`
          full_name,
          email,
          phone,
          created_at,
          status
        `)

      if (bookingsError) {
        console.error('Error fetching bookings:', bookingsError)
        return
      }

      // Get invoice data for total spent calculation (optional - table may not exist yet)
      let invoices: any[] = []
      try {
        const { data: invoiceData, error: invoicesError } = await supabase
          .from('invoices')
          .select('customer_email, total, status')
          .eq('status', 'paid')

        if (invoicesError) {
          console.warn('Invoices table not available yet, continuing without invoice data:', invoicesError.message)
        } else {
          invoices = invoiceData || []
        }
      } catch (invoiceError) {
        console.warn('Invoices functionality not available yet, continuing without invoice data')
      }

      // Process customer data
      const customerMap = new Map<string, Customer>()

      bookings?.forEach((booking) => {
        const email = booking.email.toLowerCase()
        
        if (customerMap.has(email)) {
          const customer = customerMap.get(email)!
          customer.total_bookings += 1
          
          // Update last visit if this booking is more recent
          if (new Date(booking.created_at) > new Date(customer.last_visit)) {
            customer.last_visit = booking.created_at
          }
        } else {
          customerMap.set(email, {
            id: email, // Using email as ID since we don't have separate customer table
            full_name: booking.full_name,
            email: booking.email,
            phone: booking.phone,
            total_bookings: 1,
            last_visit: booking.created_at,
            total_spent: 0,
            created_at: booking.created_at,
            status: 'active'
          })
        }
      })

      // Add spending data
      invoices?.forEach((invoice) => {
        const email = invoice.customer_email.toLowerCase()
        const customer = customerMap.get(email)
        if (customer) {
          customer.total_spent += invoice.total
        }
      })

      // Convert to array and determine status based on last visit
      const customersArray = Array.from(customerMap.values()).map(customer => {
        const daysSinceLastVisit = Math.floor(
          (new Date().getTime() - new Date(customer.last_visit).getTime()) / (1000 * 60 * 60 * 24)
        )
        
        return {
          ...customer,
          status: daysSinceLastVisit > 90 ? 'inactive' : 'active' as 'active' | 'inactive'
        }
      })

      // Sort by last visit (most recent first)
      customersArray.sort((a, b) => new Date(b.last_visit).getTime() - new Date(a.last_visit).getTime())

      setCustomers(customersArray)
    } catch (error) {
      console.error('Error fetching customers:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const filterCustomers = () => {
    let filtered = customers

    if (searchTerm) {
      const term = searchTerm.toLowerCase()
      filtered = filtered.filter(
        customer =>
          customer.full_name.toLowerCase().includes(term) ||
          customer.email.toLowerCase().includes(term) ||
          customer.phone.includes(term)
      )
    }

    if (statusFilter !== 'all') {
      filtered = filtered.filter(customer => customer.status === statusFilter)
    }

    setFilteredCustomers(filtered)
  }

  const exportToExcel = () => {
    const exportData = filteredCustomers.map(customer => ({
      'Full Name': customer.full_name,
      'Email': customer.email,
      'Phone': customer.phone,
      'Total Bookings': customer.total_bookings,
      'Total Spent': `$${customer.total_spent.toFixed(2)}`,
      'Last Visit': new Date(customer.last_visit).toLocaleDateString(),
      'Customer Since': new Date(customer.created_at).toLocaleDateString(),
      'Status': customer.status.charAt(0).toUpperCase() + customer.status.slice(1)
    }))

    const worksheet = XLSX.utils.json_to_sheet(exportData)
    const workbook = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Customers')

    // Auto-size columns
    const colWidths = Object.keys(exportData[0] || {}).map(key => ({
      wch: Math.max(key.length, 15)
    }))
    worksheet['!cols'] = colWidths

    const fileName = `customers_export_${new Date().toISOString().split('T')[0]}.xlsx`
    XLSX.writeFile(workbook, fileName)
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount)
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  const getStatusBadge = (status: string) => {
    const baseClasses = "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium"
    
    if (status === 'active') {
      return `${baseClasses} bg-green-100 text-green-800`
    } else {
      return `${baseClasses} bg-gray-100 text-gray-800`
    }
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Customers</h1>
            <p className="text-gray-600">Manage and export customer information</p>
          </div>
          <Button 
            onClick={exportToExcel} 
            className="bg-green-600 hover:bg-green-700 text-white"
            disabled={filteredCustomers.length === 0}
          >
            <Download className="h-4 w-4 mr-2" />
            Export to Excel
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card className="hover-lift">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Customers</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{customers.length}</div>
              <p className="text-xs text-muted-foreground">
                Unique customers
              </p>
            </CardContent>
          </Card>

          <Card className="hover-lift">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Customers</CardTitle>
              <Users className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {customers.filter(c => c.status === 'active').length}
              </div>
              <p className="text-xs text-muted-foreground">
                Visited in last 90 days
              </p>
            </CardContent>
          </Card>

          <Card className="hover-lift">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {formatCurrency(customers.reduce((sum, c) => sum + c.total_spent, 0))}
              </div>
              <p className="text-xs text-muted-foreground">
                All-time customer spending
              </p>
            </CardContent>
          </Card>

          <Card className="hover-lift">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Avg. Spent</CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {customers.length > 0 
                  ? formatCurrency(customers.reduce((sum, c) => sum + c.total_spent, 0) / customers.length)
                  : '$0.00'
                }
              </div>
              <p className="text-xs text-muted-foreground">
                Per customer
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <Card>
          <CardHeader>
            <CardTitle>Customer List</CardTitle>
            <CardDescription>
              Search and filter customers, export data to Excel
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col sm:flex-row gap-4 mb-6">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search by name, email, or phone..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All Status</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>

            {/* Customer Table */}
            {isLoading ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                <p className="mt-2 text-gray-600">Loading customers...</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left p-4 font-medium">Customer</th>
                      <th className="text-left p-4 font-medium">Contact</th>
                      <th className="text-left p-4 font-medium">Bookings</th>
                      <th className="text-left p-4 font-medium">Total Spent</th>
                      <th className="text-left p-4 font-medium">Last Visit</th>
                      <th className="text-left p-4 font-medium">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredCustomers.map((customer) => (
                      <tr key={customer.id} className="border-b hover:bg-gray-50">
                        <td className="p-4">
                          <div className="flex items-center space-x-3">
                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white font-semibold">
                              {customer.full_name.charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <div className="font-medium">{customer.full_name}</div>
                              <div className="text-sm text-gray-500">
                                Customer since {formatDate(customer.created_at)}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="p-4">
                          <div className="space-y-1">
                            <div className="flex items-center text-sm">
                              <Mail className="h-3 w-3 mr-2 text-gray-400" />
                              {customer.email}
                            </div>
                            <div className="flex items-center text-sm">
                              <Phone className="h-3 w-3 mr-2 text-gray-400" />
                              {customer.phone}
                            </div>
                          </div>
                        </td>
                        <td className="p-4">
                          <div className="text-lg font-semibold">{customer.total_bookings}</div>
                          <div className="text-sm text-gray-500">appointments</div>
                        </td>
                        <td className="p-4">
                          <div className="text-lg font-semibold">{formatCurrency(customer.total_spent)}</div>
                          <div className="text-sm text-gray-500">
                            Avg: {formatCurrency(customer.total_spent / customer.total_bookings)}
                          </div>
                        </td>
                        <td className="p-4">
                          <div className="text-sm">{formatDate(customer.last_visit)}</div>
                          <div className="text-xs text-gray-500">
                            {Math.floor((new Date().getTime() - new Date(customer.last_visit).getTime()) / (1000 * 60 * 60 * 24))} days ago
                          </div>
                        </td>
                        <td className="p-4">
                          <span className={getStatusBadge(customer.status)}>
                            {customer.status.charAt(0).toUpperCase() + customer.status.slice(1)}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                {filteredCustomers.length === 0 && !isLoading && (
                  <div className="text-center py-8 text-gray-500">
                    <Users className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                    <p>No customers found</p>
                    {searchTerm && (
                      <p className="text-sm">Try adjusting your search criteria</p>
                    )}
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  )
} 