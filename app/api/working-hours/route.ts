import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function GET(request: NextRequest) {
  try {
    const { data: workingHours, error } = await supabase
      .from('working_hours')
      .select('*')
      .order('day_of_week', { ascending: true })

    if (error) {
      console.error('Error fetching working hours:', error)
      return NextResponse.json(
        { error: 'Failed to fetch working hours' },
        { status: 500 }
      )
    }

    // Transform the data to include day names
    const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
    const formattedHours = workingHours?.map(hour => ({
      ...hour,
      day_name: dayNames[hour.day_of_week],
      formatted_hours: hour.is_closed 
        ? 'Closed' 
        : `${hour.start_time.slice(0, 5)} - ${hour.end_time.slice(0, 5)}`
    }))

    return NextResponse.json({ workingHours: formattedHours })

  } catch (error) {
    console.error('Error in working hours GET API:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { dayOfWeek, startTime, endTime, isClosed = false } = body

    // Validate required fields
    if (dayOfWeek === undefined || (!isClosed && (!startTime || !endTime))) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Validate day of week
    if (dayOfWeek < 0 || dayOfWeek > 6) {
      return NextResponse.json(
        { error: 'Invalid day of week' },
        { status: 400 }
      )
    }

    // Check if working hours for this day already exist
    const { data: existing, error: existingError } = await supabase
      .from('working_hours')
      .select('id')
      .eq('day_of_week', dayOfWeek)
      .single()

    if (existingError && existingError.code !== 'PGRST116') {
      console.error('Error checking existing working hours:', existingError)
      return NextResponse.json(
        { error: 'Failed to check existing working hours' },
        { status: 500 }
      )
    }

    let result
    if (existing) {
      // Update existing working hours
      const { data: updatedHours, error: updateError } = await supabase
        .from('working_hours')
        .update({
          start_time: isClosed ? '00:00:00' : startTime,
          end_time: isClosed ? '00:00:00' : endTime,
          is_closed: isClosed,
          updated_at: new Date().toISOString()
        })
        .eq('id', existing.id)
        .select()
        .single()

      if (updateError) {
        console.error('Error updating working hours:', updateError)
        return NextResponse.json(
          { error: 'Failed to update working hours' },
          { status: 500 }
        )
      }

      result = updatedHours
    } else {
      // Create new working hours
      const { data: newHours, error: createError } = await supabase
        .from('working_hours')
        .insert({
          day_of_week: dayOfWeek,
          start_time: isClosed ? '00:00:00' : startTime,
          end_time: isClosed ? '00:00:00' : endTime,
          is_closed: isClosed
        })
        .select()
        .single()

      if (createError) {
        console.error('Error creating working hours:', createError)
        return NextResponse.json(
          { error: 'Failed to create working hours' },
          { status: 500 }
        )
      }

      result = newHours
    }

    return NextResponse.json({
      success: true,
      message: 'Working hours updated successfully',
      workingHours: result
    })

  } catch (error) {
    console.error('Error in working hours POST API:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    const { workingHours } = body

    // Validate input
    if (!Array.isArray(workingHours) || workingHours.length === 0) {
      return NextResponse.json(
        { error: 'Invalid working hours data' },
        { status: 400 }
      )
    }

    // Update all working hours
    const updatePromises = workingHours.map(async (hour) => {
      const { day_of_week, start_time, end_time, is_closed } = hour
      
      return supabase
        .from('working_hours')
        .upsert({
          day_of_week,
          start_time: is_closed ? '00:00:00' : start_time,
          end_time: is_closed ? '00:00:00' : end_time,
          is_closed,
          updated_at: new Date().toISOString()
        })
        .eq('day_of_week', day_of_week)
    })

    const results = await Promise.all(updatePromises)
    
    // Check for any errors
    const errors = results.filter(result => result.error)
    if (errors.length > 0) {
      console.error('Error updating working hours:', errors)
      return NextResponse.json(
        { error: 'Failed to update some working hours' },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      message: 'All working hours updated successfully'
    })

  } catch (error) {
    console.error('Error in working hours PUT API:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
} 