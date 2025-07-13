import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'
import { sendInvoice } from '@/lib/resend'
import { formatDate } from '@/lib/utils'

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: bookingId } = await params
    const body = await request.json()
    const { discountAmount = 0 } = body

    // Get the booking details first
    const { data: booking, error: fetchError } = await supabase
      .from('bookings')
      .select(`
        *,
        customers (
          id,
          full_name,
          email,
          phone
        )
      `)
      .eq('id', bookingId)
      .single()

    if (fetchError || !booking) {
      return NextResponse.json(
        { error: 'Booking not found' },
        { status: 404 }
      )
    }

    // Check if booking is already completed
    if (booking.status === 'completed') {
      return NextResponse.json(
        { error: 'Booking is already completed' },
        { status: 400 }
      )
    }

    // Call the database function to complete the booking
    const { data: result, error: completeError } = await supabase
      .rpc('complete_booking', {
        booking_id: bookingId,
        discount_amount: discountAmount
      })

    if (completeError) {
      console.error('Error completing booking:', completeError)
      return NextResponse.json(
        { error: 'Failed to complete booking' },
        { status: 500 }
      )
    }

    // Check if the function returned an error
    if (result?.error) {
      return NextResponse.json(
        { error: result.error },
        { status: 400 }
      )
    }

    // Get the created invoice for email
    const { data: invoice, error: invoiceError } = await supabase
      .from('invoices')
      .select('*')
      .eq('id', result.invoice_id)
      .single()

    if (invoiceError) {
      console.error('Error fetching invoice:', invoiceError)
      return NextResponse.json(
        { error: 'Booking completed but failed to fetch invoice' },
        { status: 500 }
      )
    }

    // Send invoice email
    try {
      const appointmentDate = formatDate(new Date(booking.preferred_date))
      const invoiceNumber = `INV-${invoice.id.slice(-8).toUpperCase()}`
      
      // Fetch services to convert IDs to names
      const { data: allServices } = await supabase
        .from('services')
        .select('id, name')
        .eq('active', true)

      const serviceMap = new Map(
        (allServices || []).map(service => [service.id, service.name])
      )

      // Convert service IDs to names
      const serviceNames = booking.services.map((serviceId: string) => 
        serviceMap.get(serviceId) || serviceId
      )
      
      // Parse service items from invoice
      const items = invoice.items.map((item: any) => ({
        service: item.service_name,
        price: item.price,
        quantity: item.quantity
      }))

      await sendInvoice(booking.customers.email, {
        customerName: booking.customers.full_name,
        appointmentDate,
        appointmentTime: booking.preferred_time,
        services: serviceNames, // Use converted service names instead of IDs
        invoiceData: {
          invoiceNumber,
          items,
          subtotal: invoice.subtotal,
          discount: invoice.discount_amount,
          tax: invoice.tax_amount,
          total: invoice.total
        }
      })
    } catch (emailError) {
      console.error('Error sending invoice email:', emailError)
      // Don't fail the completion if email fails
    }

    return NextResponse.json({
      success: true,
      message: 'Booking completed successfully',
      booking: {
        id: booking.id,
        status: 'completed'
      },
      invoice: {
        id: invoice.id,
        total: invoice.total
      }
    })

  } catch (error) {
    console.error('Error in complete booking API:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
} 