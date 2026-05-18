import { useEffect, useState } from 'react'
import { Plus, Trash2, CalendarOff } from 'lucide-react'
import { AdminLayout } from '@/components/layout/AdminLayout'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/context/AuthContext'
import type { TherapistAvailability, AvailabilityException } from '@/types'

const DAYS = ['Domingo','Segunda','Terça','Quarta','Quinta','Sexta','Sábado']

export default function AvailabilityPage() {
  const { profile } = useAuth()
  const [availability, setAvailability] = useState<TherapistAvailability[]>([])
  const [exceptions, setExceptions] = useState<AvailabilityException[]>([])
  const [loading, setLoading] = useState(true)
  const [addingDay, setAddingDay] = useState<number | null>(null)
  const [newStart, setNewStart] = useState('09:00')
  const [newEnd, setNewEnd] = useState('18:00')
  const [saving, setSaving] = useState(false)
  const [newException, setNewException] = useState({ date: '', reason: '' })
  const [savingEx, setSavingEx] = useState(false)

  useEffect(() => { load() }, [profile])

  async function load() {
    if (!profile) return
    setLoading(true)
    const [{ data: av }, { data: ex }] = await Promise.all([
      supabase.from('therapist_availability').select('*').eq('therapist_id', profile.id).order('day_of_week'),
      supabase.from('availability_exceptions').select('*').eq('therapist_id', profile.id)
        .gte('exception_date', new Date().toISOString().split('T')[0]).order('exception_date'),
    ])
    setAvailability(av ?? [])
    setExceptions(ex ?? [])
    setLoading(false)
  }

  async function saveAvailability() {
    if (!profile || addingDay === null) return
    setSaving(true)
    await supabase.from('therapist_availability').insert({
      therapist_id: profile.id,
      day_of_week: addingDay,
      start_time: newStart,
      end_time: newEnd,
    })
    setAddingDay(null)
    await load()
    setSaving(false)
  }

  async function removeAvailability(id: string) {
    await supabase.from('therapist_availability').delete().eq('id', id)
    await load()
  }

  async function saveException() {
    if (!profile || !newException.date) return
    setSavingEx(true)
    await supabase.from('availability_exceptions').insert({
      therapist_id: profile.id,
      exception_date: newException.date,
      is_day_off: true,
      reason: newException.reason || null,
    })
    setNewException({ date: '', reason: '' })
    await load()
    setSavingEx(false)
  }

  async function removeException(id: string) {
    await supabase.from('availability_exceptions').delete().eq('id', id)
    await load()
  }

  const availableDays = availability.map(a => a.day_of_week)

  return (
    <AdminLayout>
      <h1 className="font-serif text-2xl font-semibold text-gray-900 mb-2">Disponibilidade</h1>
      <p className="text-sm text-gray-500 mb-8">Configure seus horários de atendimento e dias de folga</p>

      {loading ? (
        <div className="flex justify-center py-16">
          <div className="w-6 h-6 border-2 border-brand-600 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Weekly schedule */}
          <Card>
            <h2 className="font-semibold text-gray-900 mb-4">Horários Semanais</h2>
            <div className="flex flex-col gap-2 mb-4">
              {DAYS.map((day, i) => {
                const slot = availability.find(a => a.day_of_week === i)
                return (
                  <div key={day} className="flex items-center gap-3 py-2 border-b border-gray-50 last:border-0">
                    <span className={`text-sm w-20 font-medium ${slot ? 'text-gray-900' : 'text-gray-400'}`}>{day}</span>
                    {slot ? (
                      <>
                        <span className="text-sm text-brand-600 flex-1">
                          {slot.start_time.slice(0, 5)} – {slot.end_time.slice(0, 5)}
                        </span>
                        <button onClick={() => removeAvailability(slot.id)} className="p-1.5 hover:bg-red-50 rounded-lg text-gray-400 hover:text-red-500">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </>
                    ) : (
                      <button
                        onClick={() => setAddingDay(i)}
                        className="text-xs text-brand-600 hover:underline flex items-center gap-1"
                      >
                        <Plus className="w-3 h-3" /> Adicionar
                      </button>
                    )}
                  </div>
                )
              })}
            </div>

            {/* Add day form */}
            {addingDay !== null && (
              <div className="bg-brand-50 rounded-xl p-4 animate-fade-in">
                <p className="text-sm font-medium text-brand-700 mb-3">Horário para {DAYS[addingDay]}</p>
                <div className="flex gap-3 mb-3">
                  <Input label="Início" type="time" value={newStart} onChange={e => setNewStart(e.target.value)} />
                  <Input label="Fim"    type="time" value={newEnd}   onChange={e => setNewEnd(e.target.value)} />
                </div>
                <div className="flex gap-2">
                  <Button size="sm" loading={saving} onClick={saveAvailability}>Salvar</Button>
                  <Button size="sm" variant="ghost" onClick={() => setAddingDay(null)}>Cancelar</Button>
                </div>
              </div>
            )}
          </Card>

          {/* Exceptions / Days off */}
          <Card>
            <h2 className="font-semibold text-gray-900 mb-4">Dias de Folga</h2>

            {/* Add exception */}
            <div className="bg-gray-50 rounded-xl p-4 mb-4">
              <p className="text-sm font-medium text-gray-700 mb-3">Adicionar folga</p>
              <div className="flex flex-col gap-3">
                <Input
                  label="Data"
                  type="date"
                  min={new Date().toISOString().split('T')[0]}
                  value={newException.date}
                  onChange={e => setNewException(ex => ({ ...ex, date: e.target.value }))}
                />
                <Input
                  label="Motivo (opcional)"
                  placeholder="Feriado, viagem..."
                  value={newException.reason}
                  onChange={e => setNewException(ex => ({ ...ex, reason: e.target.value }))}
                />
                <Button size="sm" loading={savingEx} onClick={saveException} disabled={!newException.date}>
                  <Plus className="w-4 h-4" /> Adicionar
                </Button>
              </div>
            </div>

            {/* List */}
            {exceptions.length === 0 ? (
              <div className="text-center py-6 text-gray-400">
                <CalendarOff className="w-8 h-8 mx-auto mb-2 opacity-30" />
                <p className="text-sm">Nenhum dia de folga cadastrado</p>
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                {exceptions.map(ex => (
                  <div key={ex.id} className="flex items-center gap-3 bg-red-50 rounded-xl px-3 py-2.5">
                    <CalendarOff className="w-4 h-4 text-red-400 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900">
                        {new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' })
                          .format(new Date(ex.exception_date + 'T12:00:00'))}
                      </p>
                      {ex.reason && <p className="text-xs text-gray-500">{ex.reason}</p>}
                    </div>
                    <button onClick={() => removeException(ex.id)} className="p-1.5 hover:bg-red-100 rounded-lg text-red-400">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      )}
    </AdminLayout>
  )
}
