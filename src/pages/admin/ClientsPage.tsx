import { useEffect, useState } from 'react'
import { Search, Calendar, ChevronDown, ChevronUp } from 'lucide-react'
import { AdminLayout } from '@/components/layout/AdminLayout'
import { Card } from '@/components/ui/Card'
import { StatusBadge } from '@/components/ui/Badge'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/context/AuthContext'
import { formatCurrency, formatDate, formatTime } from '@/utils/cn'
import type { Profile, Appointment, Service } from '@/types'

type ClientWithStats = Profile & { total: number; spent: number; last_appointment: string | null }
type AppointmentFull = Appointment & { service: Service }

export default function ClientsPage() {
  const { profile } = useAuth()
  const [clients, setClients] = useState<ClientWithStats[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [expanded, setExpanded] = useState<string | null>(null)
  const [clientAppts, setClientAppts] = useState<AppointmentFull[]>([])

  useEffect(() => { loadClients() }, [profile])

  async function loadClients() {
    if (!profile) return
    setLoading(true)

    type RawAppt = {
      client_id: string
      price: number
      status: string
      scheduled_date: string
      client: Profile
    }

    const { data: appts } = await supabase
      .from('appointments')
      .select('client_id, price, status, scheduled_date, client:profiles!client_id(id, full_name, phone, birth_date, created_at, updated_at, role, avatar_url)')
      .eq('therapist_id', profile.id)
      .not('status', 'eq', 'cancelled')
      .order('scheduled_date', { ascending: false }) as { data: RawAppt[] | null }

    const map = new Map<string, ClientWithStats>()
    for (const a of (appts ?? [])) {
      const c = a.client
      if (!c) continue
      const prev = map.get(c.id)
      if (!prev) {
        map.set(c.id, { ...c, total: 1, spent: a.status === 'completed' ? a.price : 0, last_appointment: a.scheduled_date })
      } else {
        map.set(c.id, {
          ...prev,
          total: prev.total + 1,
          spent: prev.spent + (a.status === 'completed' ? a.price : 0),
          last_appointment: prev.last_appointment ?? a.scheduled_date,
        })
      }
    }
    setClients(Array.from(map.values()).sort((a, b) => b.total - a.total))
    setLoading(false)
  }

  async function toggleClient(clientId: string) {
    if (expanded === clientId) { setExpanded(null); return }
    setExpanded(clientId)
    const { data } = await supabase
      .from('appointments')
      .select('*, service:services(*)')
      .eq('client_id', clientId)
      .eq('therapist_id', profile!.id)
      .order('scheduled_date', { ascending: false })
      .limit(5)
    setClientAppts((data ?? []) as AppointmentFull[])
  }

  const filtered = clients.filter(c =>
    c.full_name.toLowerCase().includes(search.toLowerCase()) ||
    (c.phone ?? '').includes(search),
  )

  return (
    <AdminLayout>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-serif text-2xl font-semibold text-gray-900">Clientes</h1>
          <p className="text-sm text-gray-500 mt-1">{clients.length} clientes ativos</p>
        </div>
      </div>

      {/* Search */}
      <div className="relative mb-5">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Buscar por nome ou telefone..."
          className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100 bg-white"
        />
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <div className="w-6 h-6 border-2 border-brand-600 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {filtered.map(c => (
            <Card key={c.id} className="p-0 overflow-hidden">
              <button
                className="w-full flex items-center gap-4 p-4 hover:bg-gray-50 transition-colors text-left"
                onClick={() => toggleClient(c.id)}
              >
                <div className="w-10 h-10 bg-brand-100 rounded-full flex items-center justify-center text-brand-600 font-semibold text-sm flex-shrink-0">
                  {c.full_name[0]}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-gray-900">{c.full_name}</p>
                  <p className="text-sm text-gray-400">{c.phone ?? 'Sem telefone'}</p>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="text-sm font-semibold text-brand-600">{formatCurrency(c.spent)}</p>
                  <p className="text-xs text-gray-400">{c.total} consulta{c.total !== 1 ? 's' : ''}</p>
                </div>
                {expanded === c.id ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
              </button>

              {expanded === c.id && (
                <div className="border-t border-gray-50 bg-gray-50 px-4 py-3 animate-fade-in">
                  <p className="text-xs font-medium text-gray-500 mb-2 uppercase tracking-wide">Últimas consultas</p>
                  {clientAppts.length === 0 ? (
                    <p className="text-sm text-gray-400">Nenhuma consulta encontrada.</p>
                  ) : (
                    <div className="flex flex-col gap-2">
                      {clientAppts.map(a => (
                        <div key={a.id} className="flex items-center gap-3 bg-white rounded-xl p-3 border border-gray-100">
                          <Calendar className="w-4 h-4 text-gray-400 flex-shrink-0" />
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-gray-900">{a.service.name}</p>
                            <p className="text-xs text-gray-400">{formatDate(a.scheduled_date)} às {formatTime(a.start_time)}</p>
                          </div>
                          <StatusBadge status={a.status} />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </Card>
          ))}
        </div>
      )}
    </AdminLayout>
  )
}
