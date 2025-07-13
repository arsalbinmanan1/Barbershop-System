import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co'
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'placeholder-key'
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || 'placeholder-service-key'

// Client-side Supabase client
export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Client component Supabase client (for use in client components)
export const createSupabaseClient = () => createClient(supabaseUrl, supabaseAnonKey)

// Service role client (for admin operations)
export const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
})

// Database types
export interface Database {
  public: {
    Tables: {
      bookings: {
        Row: {
          id: string
          created_at: string
          full_name: string
          email: string
          phone: string
          services: string[]
          preferred_date: string
          preferred_time: string
          status: 'pending' | 'missed' | 'completed'
          reminder_sent: boolean
          notes?: string
          discount_amount: number
        }
        Insert: {
          id?: string
          created_at?: string
          full_name: string
          email: string
          phone: string
          services: string[]
          preferred_date: string
          preferred_time: string
          status?: 'pending' | 'missed' | 'completed'
          reminder_sent?: boolean
          notes?: string
          discount_amount?: number
        }
        Update: {
          id?: string
          created_at?: string
          full_name?: string
          email?: string
          phone?: string
          services?: string[]
          preferred_date?: string
          preferred_time?: string
          status?: 'pending' | 'missed' | 'completed'
          reminder_sent?: boolean
          notes?: string
          discount_amount?: number
        }
      }
      services: {
        Row: {
          id: string
          name: string
          description: string
          price: number
          duration_minutes: number
          active: boolean
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          description: string
          price: number
          duration_minutes: number
          active?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          description?: string
          price?: number
          duration_minutes?: number
          active?: boolean
          created_at?: string
        }
      }
      customers: {
        Row: {
          id: string
          full_name: string
          email: string
          phone: string
          created_at: string
          total_visits: number
          total_spent: number
        }
        Insert: {
          id?: string
          full_name: string
          email: string
          phone: string
          created_at?: string
          total_visits?: number
          total_spent?: number
        }
        Update: {
          id?: string
          full_name?: string
          email?: string
          phone?: string
          created_at?: string
          total_visits?: number
          total_spent?: number
        }
      }
      invoices: {
        Row: {
          id: string
          booking_id?: string
          customer_id: string
          items: {
            service_id: string
            service_name: string
            price: number
            quantity: number
          }[]
          subtotal: number
          discount_amount: number
          tax_amount: number
          total: number
          status: 'draft' | 'sent' | 'paid'
          created_at: string
          paid_at?: string
        }
        Insert: {
          id?: string
          booking_id?: string
          customer_id: string
          items: {
            service_id: string
            service_name: string
            price: number
            quantity: number
          }[]
          subtotal: number
          discount_amount?: number
          tax_amount?: number
          total: number
          status?: 'draft' | 'sent' | 'paid'
          created_at?: string
          paid_at?: string
        }
        Update: {
          id?: string
          booking_id?: string
          customer_id?: string
          items?: {
            service_id: string
            service_name: string
            price: number
            quantity: number
          }[]
          subtotal?: number
          discount_amount?: number
          tax_amount?: number
          total?: number
          status?: 'draft' | 'sent' | 'paid'
          created_at?: string
          paid_at?: string
        }
      }
      working_hours: {
        Row: {
          id: string
          day_of_week: number
          start_time: string
          end_time: string
          is_closed: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          day_of_week: number
          start_time: string
          end_time: string
          is_closed?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          day_of_week?: number
          start_time?: string
          end_time?: string
          is_closed?: boolean
          created_at?: string
          updated_at?: string
        }
      }
    }
  }
} 