import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'
import { apiCache, CACHE_KEYS } from '@/lib/cache'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { 
      fullName, 
      email, 
      phone, 
      services, 
      preferredDate, 
      preferredTime, 
      status = 'pending',
      notes = ''
    } = body

    // Validate required fields
    if (!fullName || !email || !phone || !services?.length || !preferredDate || !preferredTime) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Validate status
    const validStatuses = ['pending', 'missed', 'completed']
    if (!validStatuses.includes(status)) {
      return NextResponse.json(
        { error: 'Invalid status' },
        { status: 400 }
      )
    }

    // Insert booking into database
    const { data: booking, error: bookingError } = await supabase
      .from('bookings')
      .insert({
        full_name: fullName,
        email,
        phone,
        services,
        preferred_date: preferredDate,
        preferred_time: preferredTime,
        status,
        notes
      })
      .select()
      .single()

    if (bookingError) {
      console.error('Error creating booking:', bookingError)
      return NextResponse.json(
        { error: 'Failed to create booking' },
        { status: 500 }
      )
    }

    // No email confirmation needed with new simplified status system

    return NextResponse.json({
      success: true,
      message: 'Booking created successfully',
      booking: {
        id: booking.id,
        status: booking.status,
        fullName: booking.full_name,
        email: booking.email,
        phone: booking.phone,
        services: booking.services,
        preferredDate: booking.preferred_date,
        preferredTime: booking.preferred_time,
        notes: booking.notes,
        createdAt: booking.created_at
      }
    })

  } catch (error) {
    console.error('Error in admin booking creation API:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status')
    const limit = parseInt(searchParams.get('limit') || '25') // Reduce default limit
    const offset = parseInt(searchParams.get('offset') || '0')
    const search = searchParams.get('search')

    let query = supabase
      .from('bookings')
      .select(`
        *,
        customers (
          id,
          full_name,
          email,
          phone,
          total_visits,
          total_spent
        )
      `)
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1)

    // Filter by status
    if (status && status !== 'all') {
      query = query.eq('status', status)
    }

    // Search functionality
    if (search) {
      query = query.or(`full_name.ilike.%${search}%,email.ilike.%${search}%,phone.ilike.%${search}%`)
    }

    const { data: bookings, error } = await query

    if (error) {
      console.error('Error fetching bookings:', error)
      return NextResponse.json(
        { error: 'Failed to fetch bookings' },
        { status: 500 }
      )
    }

    // Fetch all services once with caching to avoid N+1 queries
    let serviceMap = apiCache.get<Map<string, {name: string, price: number}>>(CACHE_KEYS.SERVICES)
    
    if (!serviceMap) {
      const { data: allServices } = await supabase
        .from('services')
        .select('id, name, price')
        .eq('active', true)
      
      // Create a service lookup map by ID
      serviceMap = new Map(
        (allServices || []).map(service => [service.id, { name: service.name, price: service.price }])
      )
      
      // Cache for 10 minutes (services don't change frequently)
      apiCache.set(CACHE_KEYS.SERVICES, serviceMap, 10)
    }

    // Calculate service totals for each booking (much faster now)
    const bookingsWithTotals = (bookings || []).map((booking) => {
      let subtotal = 0
      const serviceNames: string[] = []
      
      // Get service prices and names from the lookup map (O(1) instead of O(n) queries)
      for (const serviceId of booking.services) {
        const service = serviceMap.get(serviceId)
        if (service) {
          subtotal += service.price
          serviceNames.push(service.name)
        }
      }
      
      // Calculate total after discount
      const total = subtotal - (booking.discount_amount || 0)
      
      return {
        ...booking,
        services: serviceNames, // Replace IDs with names for display
        subtotal, // Original price before discount
        total,    // Final price after discount
        isPastDue: new Date(booking.preferred_date) < new Date() && booking.status === 'pending'
      }
    })

    return NextResponse.json({ 
      bookings: bookingsWithTotals,
      total: bookings?.length || 0
    })

  } catch (error) {
    console.error('Error in admin bookings GET API:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
} 