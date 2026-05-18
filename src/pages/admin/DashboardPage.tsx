import { useEffect, useState } from 'react'
import { Calendar, Clock, Users, DollarSign, CheckCircle, XCircle } from 'lucide-react'
import { AdminLayout } from '@/components/layout/AdminLayout'
import { Card, StatCard } from '@/components/ui/Card'
import { StatusBadge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/context/AuthContext'
import { formatCurrency, formatTime } from '@/utils/cn'
import type { AppointmentWithDetails } from '@/types'

export default function DashboardPage() {
  const { profile } = useAuth()
  const [appointments, setAppointments] = useState<AppointmentWithDetails[]>([])
  const [loading, setLoading] = useState(true)
  const [updating, setUpdating] = useState<string | null>(null)

  const today = new Date().toISOString().split('T')[0]

  const todayStr = new Intl.DateTimeFormat('pt-BR', {
    weekday: 'long', day: '2-digit', month: 'long', year: 'numeric',
  }).format(new Date())

  useEffect(() => {
    load()
  }, [profile])

  async function load() {
    if (!profile) return
    setLoading(true)
    const { data } = await supabase
      .from('appointments')
      .select('*, client:profiles!client_id(id, full_name, phone), service:services(id, name, duration_minutes)')
      .eq('therapist_id', profile.id)
      .eq('scheduled_date', today)
      .order('start_time')
    setAppointments((data ?? []) as AppointmentWithDetails[])
    setLoading(false)
  }

  async function updateStatus(id: string, status: 'confirmed' | 'completed' | 'no_show') {
    setUpdating(id)
    await supabase.from('appointments').update({ status, updated_at: new Date().toISOString() }).eq('id', id)
    await load()
    setUpdating(null)
  }

  const active    = appointments.filter(a => !['cancelled', 'no_show'].includes(a.status))
  const confirmed = appointments.filter(a => a.status === 'confirmed').length
  const completed = appointments.filter(a => a.status === 'completed').length
  const revenue   = appointments.filter(a => a.status === 'completed').reduce((s, a) => s + a.price, 0)

  return (
    <AdminLayout>
      <div className="mb-8">
        <h1 className="font-serif text-2xl font-semibold text-gray-900 capitalize">{todayStr}</h1>
        <p className="text-sm text-gray-500 mt-1">Visão geral da sua agenda de hoje</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard label="Consultas hoje"  value={active.length}         icon={<Calendar className="w-5 h-5" />} color="purple" />
        <StatCard label="Confirmadas"     value={confirmed}             icon={<Clock className="w-5 h-5" />}    color="blue" />
        <StatCard label="Concluídas"      value={completed}             icon={<Users className="w-5 h-5" />}    color="green" />
        <StatCard label="Faturamento"     value={formatCurrency(revenue)} icon={<DollarSign className="w-5 h-5" />} color="orange" />
      </div>

      {/* Appointment list */}
      <Card>
        <h2 className="font-semibold text-gray-900 mb-4">Consultas de Hoje</h2>
        {loading ? (
          <div className="flex justify-center py-10">
            <div className="w-6 h-6 border-2 border-brand-600 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : appointments.length === 0 ? (
          <div className="text-center py-10 text-gray-400">
            <Calendar className="w-10 h-10 mx-auto mb-2 opacity-30" />
            <p className="text-sm">Nenhuma consulta agendada para hoje.</p>
          </div>
        ) : (
          <div className="flex flex-col divide-y divide-gray-50">
            {appointments.map(a => (
              <div key={a.id} className="py-4 flex items-center gap-4">
                <div className="text-center w-16 flex-shrink-0">
                  <p className="text-lg font-semibold text-gray-900">{formatTime(a.start_time)}</p>
                  <p className="text-xs text-gray-400">{formatTime(a.end_time)}</p>
                </div>
                <div className="w-px h-10 bg-gray-100 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-medium text-gray-900">{a.client.full_name}</p>
                    <StatusBadge status={a.status} />
                  </div>
                  <p className="text-sm text-gray-500">{a.service.name} · {a.service.duration_minutes} min · {formatCurrency(a.price)}</p>
                  {a.client.phone && <p className="text-xs text-gray-400">{a.client.phone}</p>}
                </div>
                {/* Actions */}
                {a.status === 'scheduled' && (
                  <div className="flex gap-2 flex-shrink-0">
                    <Button size="sm" variant="secondary" loading={updating === a.id} onClick={() => updateStatus(a.id, 'confirmed')}>
                      Confirmar
                    </Button>
                  </div>
                )}
                {a.status === 'confirmed' && (
                  <div className="flex gap-2 flex-shrink-0">
                    <Button size="sm" variant="secondary" loading={updating === a.id} onClick={() => updateStatus(a.id, 'no_show')}>
                      <XCircle className="w-3.5 h-3.5" />
                    </Button>
                    <Button size="sm" loading={updating === a.id} onClick={() => updateStatus(a.id, 'completed')}>
                      <CheckCircle className="w-3.5 h-3.5" /> Concluir
                    </Button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </Card>
    </AdminLayout>
  )
}
