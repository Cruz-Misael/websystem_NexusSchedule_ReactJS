export type Json = string | number | boolean | null | { [key: string]: Json } | Json[]

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          full_name: string
          phone: string | null
          birth_date: string | null
          role: 'client' | 'therapist'
          avatar_url: string | null
          business_id: string | null
          staff_role: 'owner' | 'manager' | 'staff' | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          full_name: string
          phone?: string | null
          birth_date?: string | null
          role?: 'client' | 'therapist'
          avatar_url?: string | null
          business_id?: string | null
          staff_role?: 'owner' | 'manager' | 'staff' | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          full_name?: string
          phone?: string | null
          birth_date?: string | null
          role?: 'client' | 'therapist'
          avatar_url?: string | null
          business_id?: string | null
          staff_role?: 'owner' | 'manager' | 'staff' | null
          updated_at?: string
        }
        Relationships: []
      }
      services: {
        Row: {
          id: string
          name: string
          description: string | null
          duration_minutes: number
          price: number
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          description?: string | null
          duration_minutes: number
          price: number
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          description?: string | null
          duration_minutes?: number
          price?: number
          is_active?: boolean
          updated_at?: string
        }
        Relationships: []
      }
      therapist_availability: {
        Row: {
          id: string
          therapist_id: string
          day_of_week: number
          start_time: string
          end_time: string
          is_active: boolean
          created_at: string
        }
        Insert: {
          id?: string
          therapist_id: string
          day_of_week: number
          start_time: string
          end_time: string
          is_active?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          therapist_id?: string
          day_of_week?: number
          start_time?: string
          end_time?: string
          is_active?: boolean
        }
        Relationships: []
      }
      availability_exceptions: {
        Row: {
          id: string
          therapist_id: string
          exception_date: string
          is_day_off: boolean
          start_time: string | null
          end_time: string | null
          reason: string | null
          created_at: string
        }
        Insert: {
          id?: string
          therapist_id: string
          exception_date: string
          is_day_off?: boolean
          start_time?: string | null
          end_time?: string | null
          reason?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          therapist_id?: string
          exception_date?: string
          is_day_off?: boolean
          start_time?: string | null
          end_time?: string | null
          reason?: string | null
        }
        Relationships: []
      }
      appointments: {
        Row: {
          id: string
          client_id: string
          therapist_id: string
          service_id: string
          scheduled_date: string
          start_time: string
          end_time: string
          status: 'scheduled' | 'confirmed' | 'completed' | 'cancelled' | 'no_show'
          price: number
          client_notes: string | null
          therapist_notes: string | null
          cancelled_at: string | null
          cancellation_reason: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          client_id: string
          therapist_id: string
          service_id: string
          scheduled_date: string
          start_time: string
          end_time: string
          status?: 'scheduled' | 'confirmed' | 'completed' | 'cancelled' | 'no_show'
          price: number
          client_notes?: string | null
          therapist_notes?: string | null
          cancelled_at?: string | null
          cancellation_reason?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          client_id?: string
          therapist_id?: string
          service_id?: string
          scheduled_date?: string
          start_time?: string
          end_time?: string
          status?: 'scheduled' | 'confirmed' | 'completed' | 'cancelled' | 'no_show'
          price?: number
          client_notes?: string | null
          therapist_notes?: string | null
          cancelled_at?: string | null
          cancellation_reason?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      business_settings: {
        Row: {
          id: string
          owner_id: string
          business_name: string
          business_type: string
          description: string | null
          cnpj: string | null
          email: string | null
          phone: string | null
          address: string | null
          logo_url: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          owner_id: string
          business_name?: string
          business_type?: string
          description?: string | null
          cnpj?: string | null
          email?: string | null
          phone?: string | null
          address?: string | null
          logo_url?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          business_name?: string
          business_type?: string
          description?: string | null
          cnpj?: string | null
          email?: string | null
          phone?: string | null
          address?: string | null
          logo_url?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      staff_invites: {
        Row: {
          id: string
          business_id: string
          email: string
          name: string | null
          role: string
          token: string
          status: 'pending' | 'accepted' | 'expired'
          created_at: string
          expires_at: string
        }
        Insert: {
          id?: string
          business_id: string
          email: string
          name?: string | null
          role?: string
          token: string
          status?: 'pending' | 'accepted' | 'expired'
          created_at?: string
          expires_at?: string
        }
        Update: {
          status?: 'pending' | 'accepted' | 'expired'
        }
        Relationships: []
      }
    }
    Views: Record<string, never>
    Functions: Record<string, never>
    Enums: Record<string, never>
    CompositeTypes: Record<string, never>
  }
}
