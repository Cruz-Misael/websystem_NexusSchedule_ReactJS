import { useState, useEffect, useMemo } from 'react'
import { ChevronLeft, ChevronRight, TrendingUp, Users, DollarSign, CheckCircle } from 'lucide-react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from 'recharts'
import { AdminLayout } from '@/components/layout/AdminLayout'
import { Card, StatCard } from '@/components/ui/Card'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/context/AuthContext'
import { formatCurrency } from '@/utils/cn'
import type { AppointmentWithDetails } from '@/types'

const MONTHS = ['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez']
const COLORS  = ['#9333ea','#10b981','#3b82f6','#f59e0b','#ef4444']

export default function AnalyticsPage() {
  const { profile } = useAuth()
  const [current, setCurrent] = useState(new Date())
  const [appointments, setAppointments] = useState<AppointmentWithDetails[]>([])
  const [loading, setLoading] = useState(true)

  const year  = current.getFullYear()
  const month = current.getMonth()

  useEffect(() => { loadData() }, [year, month, profile])

  async function loadData() {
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
    setAppointments((data ?? []) as AppointmentWithDetails[])
    setLoading(false)
  }

  const completed  = useMemo(() => appointments.filter(a => a.status === 'completed'), [appointments])
  const revenue    = useMemo(() => completed.reduce((s, a) => s + a.price, 0), [completed])
  const cancelled  = useMemo(() => appointments.filter(a => a.status === 'cancelled').length, [appointments])
  const uniqueClients = useMemo(() => new Set(appointments.map(a => a.client_id)).size, [appointments])
  const completionRate = appointments.length ? Math.round(completed.length / appointments.length * 100) : 0

  // Daily revenue bar chart
  const dailyData = useMemo(() => {
    const daysInMonth = new Date(year, month + 1, 0).getDate()
    return Array.from({ length: daysInMonth }, (_, i) => {
      const d = String(i + 1).padStart(2, '0')
      const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${d}`
      const dayAppts = completed.filter(a => a.scheduled_date === dateStr)
      return { dia: i + 1, receita: dayAppts.reduce((s, a) => s + a.price, 0), consultas: dayAppts.length }
    })
  }, [completed, year, month])

  // Services breakdown pie chart
  const servicesData = useMemo(() => {
    const map = new Map<string, { name: string; count: number }>()
    completed.forEach(a => {
      const prev = map.get(a.service_id) ?? { name: a.service.name, count: 0 }
      map.set(a.service_id, { ...prev, count: prev.count + 1 })
    })
    return Array.from(map.values())
  }, [completed])

  return (
    <AdminLayout>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-serif text-2xl font-semibold text-gray-900">Análises</h1>
          <p className="text-sm text-gray-500 mt-1">Desempenho mensal</p>
        </div>
        <div className="flex items-center gap-2 bg-white border border-gray-100 rounded-xl px-3 py-2 shadow-sm">
          <button onClick={() => setCurrent(new Date(year, month - 1))} className="p-1 hover:bg-gray-100 rounded-lg">
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="text-sm font-medium text-gray-700 w-24 text-center">{MONTHS[month]} {year}</span>
          <button onClick={() => setCurrent(new Date(year, month + 1))} className="p-1 hover:bg-gray-100 rounded-lg">
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="w-8 h-8 border-2 border-brand-600 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <>
          {/* KPIs */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <StatCard label="Receita"         value={formatCurrency(revenue)} icon={<DollarSign className="w-5 h-5" />} color="purple" />
            <StatCard label="Consultas"        value={appointments.length}     icon={<TrendingUp className="w-5 h-5" />}  color="blue" />
            <StatCard label="Clientes únicos"  value={uniqueClients}           icon={<Users className="w-5 h-5" />}       color="green" />
            <StatCard label="Taxa de conclusão" value={`${completionRate}%`}   icon={<CheckCircle className="w-5 h-5" />} color="orange" />
          </div>

          {/* Extra row */}
          <div className="grid grid-cols-2 gap-4 mb-6">
            <Card className="flex items-center gap-4">
              <div className="w-10 h-10 bg-emerald-50 rounded-xl flex items-center justify-center text-emerald-600">
                <CheckCircle className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Concluídas</p>
                <p className="text-2xl font-semibold">{completed.length}</p>
              </div>
            </Card>
            <Card className="flex items-center gap-4">
              <div className="w-10 h-10 bg-red-50 rounded-xl flex items-center justify-center text-red-500">
                <TrendingUp className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Canceladas</p>
                <p className="text-2xl font-semibold">{cancelled}</p>
              </div>
            </Card>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            {/* Daily revenue */}
            <div className="xl:col-span-2">
              <Card>
                <h2 className="font-semibold text-gray-900 mb-4">Receita Diária</h2>
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={dailyData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
                    <XAxis dataKey="dia" tick={{ fontSize: 11, fill: '#9ca3af' }} />
                    <YAxis tick={{ fontSize: 11, fill: '#9ca3af' }} />
                    <Tooltip
                      formatter={(v: number) => formatCurrency(v)}
                      contentStyle={{ borderRadius: '12px', border: '1px solid #e5e7eb', fontSize: 12 }}
                    />
                    <Bar dataKey="receita" fill="#9333ea" radius={[4, 4, 0, 0]} name="Receita" />
                  </BarChart>
                </ResponsiveContainer>
              </Card>
            </div>

            {/* Services breakdown */}
            <Card>
              <h2 className="font-semibold text-gray-900 mb-4">Por Serviço</h2>
              {servicesData.length === 0 ? (
                <p className="text-sm text-gray-400 text-center py-8">Nenhum dado</p>
              ) : (
                <ResponsiveContainer width="100%" height={220}>
                  <PieChart>
                    <Pie data={servicesData} dataKey="count" nameKey="name" cx="50%" cy="50%" outerRadius={80} label={false}>
                      {servicesData.map((_, i) => (
                        <Cell key={i} fill={COLORS[i % COLORS.length]} />
                      ))}
                    </Pie>
                    <Legend iconType="circle" iconSize={8} formatter={(v) => <span className="text-xs text-gray-600">{v}</span>} />
                    <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #e5e7eb', fontSize: 12 }} />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </Card>
          </div>
        </>
      )}
    </AdminLayout>
  )
}
