import type { Database } from './database'

export type Profile = Database['public']['Tables']['profiles']['Row']
export type Service = Database['public']['Tables']['services']['Row']
export type TherapistAvailability = Database['public']['Tables']['therapist_availability']['Row']
export type AvailabilityException = Database['public']['Tables']['availability_exceptions']['Row']
export type Appointment = Database['public']['Tables']['appointments']['Row']
export type BusinessSettings = Database['public']['Tables']['business_settings']['Row']
export type StaffInvite = Database['public']['Tables']['staff_invites']['Row']

export type AppointmentStatus = Appointment['status']

export interface AppointmentWithDetails extends Appointment {
  client: Pick<Profile, 'id' | 'full_name' | 'phone'>
  service: Pick<Service, 'id' | 'name' | 'duration_minutes'>
}

export interface TimeSlot {
  start: string
  end: string
  available: boolean
}

export const BUSINESS_TYPES: Record<string, string> = {
  general:     'Geral',
  barbershop:  'Barbearia',
  beauty:      'Salão de Beleza',
  aesthetics:  'Estética',
  therapy:     'Terapias e Bem-Estar',
  health:      'Saúde e Nutrição',
  fitness:     'Personal Trainer / Academia',
  clinic:      'Clínica',
  nails:       'Nail Designer',
  spa:         'Spa',
  other:       'Outro',
}

export const STAFF_ROLE_LABELS: Record<string, string> = {
  owner:   'Proprietário',
  manager: 'Gerente',
  staff:   'Profissional',
}

export const STATUS_LABELS: Record<AppointmentStatus, string> = {
  scheduled: 'Agendado',
  confirmed: 'Confirmado',
  completed: 'Concluído',
  cancelled: 'Cancelado',
  no_show:   'Não compareceu',
}

export const STATUS_COLORS: Record<AppointmentStatus, string> = {
  scheduled: 'bg-blue-100 text-blue-700',
  confirmed: 'bg-brand-100 text-brand-700',
  completed: 'bg-emerald-100 text-emerald-700',
  cancelled: 'bg-red-100 text-red-700',
  no_show:   'bg-gray-100 text-gray-600',
}
