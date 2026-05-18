import { useState, useEffect } from 'react'
import { ChevronLeft, ChevronRight, Calendar } from 'lucide-react'
import { AdminLayout } from '@/components/layout/AdminLayout'
import { Card } from '@/components/ui/Card'
import { StatusBadge } from '@/components/ui/Badge'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/context/AuthContext'
import { formatTime, formatCurrency } from '@/utils/cn'
import type { AppointmentWithDetails } from '@/types'

const WEEKDAYS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb']
const MONTHS   = ['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro']

export default function CalendarPage() {
  const { profile } = useAuth()
  const [current, setCurrent] = useState(new Date())
  const [selected, setSelected] = useState<string | null>(null)
  const [appointments, setAppointments] = useState<AppointmentWithDetails[]>([])
  const [dayAppointments, setDayAppointments] = useState<AppointmentWithDetails[]>([])
  const [loading, setLoading] = useState(true)

  const year  = current.getFullYear()
  const month = current.getMonth()

  useEffect(() => {
    loadMonth()
  }, [year, month, profile])

  useEffect(() => {
    if (selected) {
      setDayAppointments(appointments.filter(a => a.scheduled_date === selected))
    }
  }, [selected, appointments])

  async function loadMonth() {
    if (!profile) return
    setLoading(true)
    const start = `${year}-${String(month + 1).padStart(2, '0')}-01`
    const end   = `${year}-${String(month + 1).padStart(2, '0')}-31`
    const { data } = await supabase
      .from('appointments')
      .select('*, client:profiles!client_id(id, full_name, phone), service:services(id, name, duration_minutes)')
      .eq('therapist_id', profile.id)
      .gte('scheduled_date', start)
      .lte('scheduled_date', end)
      .not('status', 'in', '("cancelled")')
    setAppointments((data ?? []) as AppointmentWithDetails[])
    setLoading(false)
  }

  const firstDay = new Date(year, month, 1).getDay()
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const today = new Date().toISOString().split('T')[0]

  function countForDay(d: number) {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`
    return appointments.filter(a => a.scheduled_date === dateStr).length
  }

  function selectDay(d: number) {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`
    setSelected(dateStr)
  }

  return (
    <AdminLayout>
      <h1 className="font-serif text-2xl font-semibold text-gray-900 mb-6">Agenda</h1>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Calendar */}
        <div className="xl:col-span-2">
          <Card>
            {/* Month nav */}
            <div className="flex items-center justify-between mb-6">
              <button onClick={() => setCurrent(new Date(year, month - 1))} className="p-2 rounded-xl hover:bg-gray-100">
                <ChevronLeft className="w-5 h-5" />
              </button>
              <h2 className="font-semibold text-gray-900">{MONTHS[month]} {year}</h2>
              <button onClick={() => setCurrent(new Date(year, month + 1))} className="p-2 rounded-xl hover:bg-gray-100">
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>

            {/* Weekday headers */}
            <div className="grid grid-cols-7 mb-2">
              {WEEKDAYS.map(d => (
                <div key={d} className="text-center text-xs font-medium text-gray-400 py-1">{d}</div>
              ))}
            </div>

            {/* Days */}
            {loading ? (
              <div className="flex justify-center py-10">
                <div className="w-6 h-6 border-2 border-brand-600 border-t-transparent rounded-full animate-spin" />
              </div>
            ) : (
              <div className="grid grid-cols-7 gap-1">
                {Array.from({ length: firstDay }).map((_, i) => <div key={`e${i}`} />)}
                {Array.from({ length: daysInMonth }).map((_, i) => {
                  const d = i + 1
                  const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`
                  const count = countForDay(d)
                  const isToday = dateStr === today
                  const isSelected = dateStr === selected
                  return (
                    <button
                      key={d}
                      onClick={() => selectDay(d)}
                      className={`aspect-square rounded-xl flex flex-col items-center justify-center text-sm transition-all p-1 ${
                        isSelected ? 'bg-brand-600 text-white' :
                        isToday    ? 'bg-brand-50 text-brand-700 font-semibold' :
                                     'hover:bg-gray-50 text-gray-700'
                      }`}
                    >
                      <span className="leading-none">{d}</span>
                      {count > 0 && (
                        <span className={`mt-1 text-[10px] font-medium leading-none ${isSelected ? 'text-brand-200' : 'text-brand-500'}`}>
                          {count}
                        </span>
                      )}
                    </button>
                  )
                })}
              </div>
            )}
          </Card>
        </div>

        {/* Day detail */}
        <div>
          <Card>
            <h2 className="font-semibold text-gray-900 mb-4">
              {selected
                ? new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'long' }).format(new Date(selected + 'T12:00:00'))
                : 'Selecione um dia'}
            </h2>
            {!selected ? (
              <div className="text-center py-8 text-gray-400">
                <Calendar className="w-8 h-8 mx-auto mb-2 opacity-30" />
                <p className="text-sm">Clique em um dia para ver as consultas</p>
              </div>
            ) : dayAppointments.length === 0 ? (
              <p className="text-sm text-gray-400 text-center py-8">Nenhuma consulta neste dia.</p>
            ) : (
              <div className="flex flex-col gap-3">
                {dayAppointments.map(a => (
                  <div key={a.id} className="border border-gray-100 rounded-xl p-3">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-medium text-gray-900">{formatTime(a.start_time)} – {formatTime(a.end_time)}</span>
                      <StatusBadge status={a.status} />
                    </div>
                    <p className="text-sm text-gray-700 font-medium">{a.client.full_name}</p>
                    <p className="text-xs text-gray-400">{a.service.name} · {formatCurrency(a.price)}</p>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>
    </AdminLayout>
  )
}
