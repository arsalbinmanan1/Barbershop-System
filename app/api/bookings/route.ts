import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'
import { sendBookingConfirmation } from '@/lib/resend'
import { formatDate } from '@/lib/utils'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { 
      fullName, 
      customerName, 
      email, 
      phone, 
      services, 
      preferredDate, 
      appointmentDate, 
      preferredTime, 
      appointmentTime, 
      notes, 
      discountAmount, 
      isAdminBooking 
    } = body

    // Handle both customer and admin booking formats
    const name = fullName || customerName
    const date = preferredDate || appointmentDate
    const time = preferredTime || appointmentTime

    // Validate required fields
    if (!name || !email || !phone || !services?.length || !date || !time) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Insert booking into database
    const { data: booking, error: bookingError } = await supabase
      .from('bookings')
      .insert({
        full_name: name,
        email,
        phone,
        services,
        preferred_date: date,
        preferred_time: time,
        status: 'pending',
        notes: notes || null,
        discount_amount: discountAmount || 0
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

    // Send booking confirmation email for all bookings (including walk-ins)
    try {
      const appointmentDate = formatDate(new Date(date))
      
      // Convert service IDs to names for email display
      let serviceNames = services
      if (isAdminBooking) {
        // For admin bookings, services contains IDs, need to convert to names
        const { data: allServices } = await supabase
          .from('services')
          .select('id, name')
          .eq('active', true)

        const serviceMap = new Map(
          (allServices || []).map(service => [service.id, service.name])
        )

        serviceNames = services.map((serviceId: string) => 
          serviceMap.get(serviceId) || serviceId
        )
      }
      
      await sendBookingConfirmation(email, {
        customerName: name,
        appointmentDate,
        appointmentTime: time,
        services: serviceNames
      })
    } catch (emailError) {
      console.error('Error sending booking confirmation email:', emailError)
      // Don't fail the booking if email fails
    }

    return NextResponse.json({
      success: true,
      booking: {
        id: booking.id,
        status: booking.status,
        isAdminBooking: isAdminBooking || false
      }
    })

  } catch (error) {
    console.error('Error in booking API:', error)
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
    const limit = parseInt(searchParams.get('limit') || '50')
    const offset = parseInt(searchParams.get('offset') || '0')

    let query = supabase
      .from('bookings')
      .select('*')
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1)

    if (status) {
      query = query.eq('status', status)
    }

    const { data: bookings, error } = await query

    if (error) {
      console.error('Error fetching bookings:', error)
      return NextResponse.json(
        { error: 'Failed to fetch bookings' },
        { status: 500 }
      )
    }

    return NextResponse.json({ bookings })

  } catch (error) {
    console.error('Error in bookings GET API:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
} 