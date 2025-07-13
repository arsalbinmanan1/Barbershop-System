import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function GET(request: NextRequest) {
  try {
    const { data: services, error } = await supabase
      .from('services')
      .select('*')
      .order('name', { ascending: true })

    if (error) {
      console.error('Error fetching services:', error)
      return NextResponse.json(
        { error: 'Failed to fetch services' },
        { status: 500 }
      )
    }

    return NextResponse.json({ services })

  } catch (error) {
    console.error('Error in services GET API:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { name, description, price, duration_minutes, active = true } = body

    // Validate required fields
    if (!name || !description || price === undefined || !duration_minutes) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Validate data types
    if (typeof price !== 'number' || typeof duration_minutes !== 'number') {
      return NextResponse.json(
        { error: 'Price and duration must be numbers' },
        { status: 400 }
      )
    }

    // Create new service
    const { data: newService, error: createError } = await supabase
      .from('services')
      .insert({
        name,
        description,
        price,
        duration_minutes,
        active
      })
      .select()
      .single()

    if (createError) {
      console.error('Error creating service:', createError)
      return NextResponse.json(
        { error: 'Failed to create service' },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      message: 'Service created successfully',
      service: newService
    })

  } catch (error) {
    console.error('Error in services POST API:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    const { id, name, description, price, duration_minutes, active } = body

    // Validate required fields
    if (!id || !name || !description || price === undefined || !duration_minutes) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Validate data types
    if (typeof price !== 'number' || typeof duration_minutes !== 'number') {
      return NextResponse.json(
        { error: 'Price and duration must be numbers' },
        { status: 400 }
      )
    }

    // Update existing service
    const { data: updatedService, error: updateError } = await supabase
      .from('services')
      .update({
        name,
        description,
        price,
        duration_minutes,
        active
      })
      .eq('id', id)
      .select()
      .single()

    if (updateError) {
      console.error('Error updating service:', updateError)
      return NextResponse.json(
        { error: 'Failed to update service' },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      message: 'Service updated successfully',
      service: updatedService
    })

  } catch (error) {
    console.error('Error in services PUT API:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
} 