import { useEffect, useState } from 'react'
import { Calendar, Clock, X } from 'lucide-react'
import { ClientLayout } from '@/components/layout/ClientLayout'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { StatusBadge } from '@/components/ui/Badge'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/context/AuthContext'
import { formatCurrency, formatDate, formatTime } from '@/utils/cn'
import type { Appointment, Service } from '@/types'

type AppointmentFull = Appointment & { service: Service }

export default function MyAppointmentsPage() {
  const { user } = useAuth()
  const [appointments, setAppointments] = useState<AppointmentFull[]>([])
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState<'upcoming' | 'past'>('upcoming')
  const [cancelling, setCancelling] = useState<string | null>(null)

  useEffect(() => {
    if (!user) return
    load()
  }, [user])

  async function load() {
    setLoading(true)
    const { data } = await supabase
      .from('appointments')
      .select('*, service:services(*)')
      .eq('client_id', user!.id)
      .order('scheduled_date', { ascending: false })
      .order('start_time', { ascending: true })
    setAppointments((data ?? []) as AppointmentFull[])
    setLoading(false)
  }

  async function cancel(id: string) {
    setCancelling(id)
    await supabase.from('appointments').update({
      status: 'cancelled',
      cancelled_at: new Date().toISOString(),
    }).eq('id', id)
    await load()
    setCancelling(null)
  }

  const today = new Date().toISOString().split('T')[0]
  const upcoming = appointments.filter(a => a.scheduled_date >= today && !['cancelled', 'completed', 'no_show'].includes(a.status))
  const past     = appointments.filter(a => a.scheduled_date < today || ['cancelled', 'completed', 'no_show'].includes(a.status))

  const list = tab === 'upcoming' ? upcoming : past

  return (
    <ClientLayout>
      <h1 className="font-serif text-2xl font-semibold text-gray-900 mb-2">Minhas Consultas</h1>
      <p className="text-gray-500 text-sm mb-6">Gerencie seus agendamentos</p>

      {/* Tabs */}
      <div className="flex gap-2 mb-6 border-b border-gray-100">
        {(['upcoming', 'past'] as const).map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`pb-3 px-1 text-sm font-medium border-b-2 transition-colors ${
              tab === t ? 'border-brand-600 text-brand-600' : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            {t === 'upcoming' ? `Próximas (${upcoming.length})` : `Histórico (${past.length})`}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <div className="w-6 h-6 border-2 border-brand-600 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : list.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <Calendar className="w-10 h-10 mx-auto mb-3 opacity-40" />
          <p className="text-sm">
            {tab === 'upcoming' ? 'Você não tem consultas agendadas.' : 'Nenhuma consulta no histórico.'}
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {list.map(a => (
            <Card key={a.id}>
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-semibold text-gray-900">{a.service.name}</p>
                    <StatusBadge status={a.status} />
                  </div>
                  <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" />
                      {formatDate(a.scheduled_date)}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      {formatTime(a.start_time)} – {formatTime(a.end_time)}
                    </span>
                  </div>
                  {a.client_notes && (
                    <p className="text-xs text-gray-400 mt-2 italic">"{a.client_notes}"</p>
                  )}
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="text-sm font-semibold text-brand-600">{formatCurrency(a.price)}</p>
                  {a.status === 'scheduled' && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="mt-2 text-red-500 hover:bg-red-50"
                      loading={cancelling === a.id}
                      onClick={() => cancel(a.id)}
                    >
                      <X className="w-3.5 h-3.5" /> Cancelar
                    </Button>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </ClientLayout>
  )
}
