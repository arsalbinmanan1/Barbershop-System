import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'
import { sendInvoice } from '@/lib/resend'

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: invoiceId } = await params

    // Get the invoice with customer data
    const { data: invoice, error: fetchError } = await supabase
      .from('invoices')
      .select(`
        *,
        customers (
          full_name,
          email
        )
      `)
      .eq('id', invoiceId)
      .single()

    if (fetchError || !invoice) {
      return NextResponse.json(
        { error: 'Invoice not found' },
        { status: 404 }
      )
    }

    // Generate invoice number if not exists
    const invoiceNumber = `INV-${invoice.id.slice(-8).toUpperCase()}`

    // Send invoice email
    try {
      await sendInvoice(invoice.customers.email, {
        customerName: invoice.customers.full_name,
        appointmentDate: '',
        appointmentTime: '',
        services: [],
        invoiceData: {
          invoiceNumber,
          items: invoice.items,
          subtotal: invoice.subtotal,
          discount: invoice.discount_amount,
          tax: invoice.tax_amount,
          total: invoice.total
        }
      })

      // Update invoice status to sent
      await supabase
        .from('invoices')
        .update({ status: 'sent' })
        .eq('id', invoiceId)

    } catch (emailError) {
      console.error('Error sending invoice email:', emailError)
      return NextResponse.json(
        { error: 'Failed to send invoice email' },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      message: 'Invoice sent successfully'
    })

  } catch (error) {
    console.error('Error in send invoice API:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
} 