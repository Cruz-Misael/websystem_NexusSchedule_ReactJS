import { useState, useEffect } from 'react'
import { Check, ChevronRight } from 'lucide-react'
import { ClientLayout } from '@/components/layout/ClientLayout'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/context/AuthContext'
import type { Service, TimeSlot, Profile } from '@/types'
import { formatCurrency, formatDate, formatTime, addMinutes } from '@/utils/cn'

export default function BookPage() {
  const { user } = useAuth()
  const [professionals, setProfessionals] = useState<Profile[]>([])
  const [selectedProfessional, setSelectedProfessional] = useState<Profile | null>(null)
  const [services, setServices] = useState<Service[]>([])
  const [selectedService, setSelectedService] = useState<Service | null>(null)
  const [selectedDate, setSelectedDate] = useState('')
  const [slots, setSlots] = useState<TimeSlot[]>([])
  const [selectedSlot, setSelectedSlot] = useState<TimeSlot | null>(null)
  const [notes, setNotes] = useState('')
  const [loading, setLoading] = useState(false)
  const [slotsLoading, setSlotsLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [step, setStep] = useState(0)

  const multiPro = professionals.length > 1
  // Steps: [Professional?] → Service → Date → Time → Confirm
  const steps = multiPro
    ? ['Profissional', 'Serviço', 'Data', 'Horário', 'Confirmação']
    : ['Serviço', 'Data', 'Horário', 'Confirmação']

  // Map logical steps to internal step indices
  const serviceStep  = multiPro ? 1 : 0
  const dateStep     = multiPro ? 2 : 1
  const timeStep     = multiPro ? 3 : 2
  const confirmStep  = multiPro ? 4 : 3

  useEffect(() => {
    async function load() {
      const [{ data: srv }, { data: profs }] = await Promise.all([
        supabase.from('services').select('*').eq('is_active', true).order('name'),
        supabase.from('profiles').select('*').eq('role', 'therapist').order('full_name'),
      ])
      const profList = profs ?? []
      setServices(srv ?? [])
      setProfessionals(profList)
      if (profList.length === 1) setSelectedProfessional(profList[0])
    }
    load()
  }, [])

  useEffect(() => {
    if (!selectedDate || !selectedService || !selectedProfessional) return
    loadSlots()
  }, [selectedDate, selectedService, selectedProfessional])

  async function loadSlots() {
    if (!selectedDate || !selectedService || !selectedProfessional) return
    setSlotsLoading(true)

    const date = new Date(selectedDate + 'T00:00:00')
    const dayOfWeek = date.getDay()
    const therapistId = selectedProfessional.id

    const [{ data: avail }, { data: exception }, { data: booked }] = await Promise.all([
      supabase.from('therapist_availability')
        .select('*').eq('therapist_id', therapistId).eq('day_of_week', dayOfWeek).eq('is_active', true),
      supabase.from('availability_exceptions')
        .select('*').eq('therapist_id', therapistId).eq('exception_date', selectedDate).maybeSingle(),
      supabase.from('appointments')
        .select('start_time, end_time').eq('therapist_id', therapistId)
        .eq('scheduled_date', selectedDate)
        .in('status', ['scheduled', 'confirmed']),
    ])

    if (exception?.is_day_off || !avail?.length) {
      setSlots([])
      setSlotsLoading(false)
      return
    }

    const raw = exception ?? avail[0]
    const startTime = raw.start_time ?? avail[0].start_time
    const endTime   = raw.end_time   ?? avail[0].end_time
    const duration  = selectedService.duration_minutes
    const generated: TimeSlot[] = []
    let cursor = startTime.slice(0, 5)

    while (cursor < endTime.slice(0, 5)) {
      const end = addMinutes(cursor, duration)
      if (end > endTime.slice(0, 5)) break
      const conflict = booked?.some(b => b.start_time.slice(0, 5) < end && b.end_time.slice(0, 5) > cursor)
      generated.push({ start: cursor, end, available: !conflict })
      cursor = addMinutes(cursor, 30)
    }

    setSlots(generated)
    setSlotsLoading(false)
  }

  async function confirmBooking() {
    if (!user || !selectedProfessional || !selectedService || !selectedSlot || !selectedDate) return
    setLoading(true)
    const { error } = await supabase.from('appointments').insert({
      client_id:      user.id,
      therapist_id:   selectedProfessional.id,
      service_id:     selectedService.id,
      scheduled_date: selectedDate,
      start_time:     selectedSlot.start,
      end_time:       selectedSlot.end,
      price:          selectedService.price,
      client_notes:   notes || null,
      status:         'scheduled',
    })
    setLoading(false)
    if (!error) setSuccess(true)
  }

  function reset() {
    setSuccess(false)
    setStep(0)
    if (professionals.length > 1) setSelectedProfessional(null)
    setSelectedService(null)
    setSelectedDate('')
    setSelectedSlot(null)
    setNotes('')
  }

  if (success) {
    return (
      <ClientLayout>
        <div className="flex items-center justify-center py-20">
          <div className="text-center max-w-sm animate-fade-in">
            <div className="w-16 h-16 bg-brand-50 border-2 border-brand-200 rounded-full flex items-center justify-center mx-auto mb-4">
              <Check className="w-8 h-8 text-brand-700" />
            </div>
            <h2 className="text-2xl font-black text-zinc-900 tracking-tight mb-2">Agendamento confirmado!</h2>
            <p className="text-zinc-500 text-sm mb-2">
              <strong>{selectedService?.name}</strong> em {formatDate(selectedDate)} às {formatTime(selectedSlot!.start)}
            </p>
            {selectedProfessional && professionals.length > 1 && (
              <p className="text-zinc-400 text-sm mb-2">com {selectedProfessional.full_name}</p>
            )}
            <p className="text-zinc-400 text-sm mb-6">Em breve você receberá uma confirmação.</p>
            <Button onClick={reset}>Fazer novo agendamento</Button>
          </div>
        </div>
      </ClientLayout>
    )
  }

  return (
    <ClientLayout>
      <div className="max-w-2xl mx-auto">
        <h1 className="text-2xl font-black text-zinc-900 tracking-tight mb-1">Novo Agendamento</h1>
        <p className="text-zinc-500 text-sm mb-8">Escolha o serviço, data e horário disponíveis</p>

        {/* Step indicator */}
        <div className="flex items-center gap-2 mb-8">
          {steps.map((label, i) => (
            <div key={label} className="flex items-center gap-2">
              <button
                onClick={() => i < step && setStep(i)}
                className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                  i < step ? 'bg-brand-100 text-brand-700' : i === step ? 'bg-brand-700 text-white shadow-md shadow-brand-900/30' : 'bg-zinc-200 text-zinc-400'
                }`}
              >
                {i < step ? <Check className="w-3.5 h-3.5" /> : i + 1}
              </button>
              <span className={`text-xs font-semibold hidden sm:block ${i === step ? 'text-brand-700' : 'text-zinc-400'}`}>{label}</span>
              {i < steps.length - 1 && <ChevronRight className="w-4 h-4 text-zinc-300" />}
            </div>
          ))}
        </div>

        {/* Step: Professional (only if multiple) */}
        {multiPro && step === 0 && (
          <div className="animate-fade-in">
            <h2 className="font-bold text-zinc-700 mb-4 text-sm uppercase tracking-wide">Escolha o profissional</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {professionals.map(p => (
                <Card
                  key={p.id}
                  onClick={() => { setSelectedProfessional(p); setStep(serviceStep) }}
                  selected={selectedProfessional?.id === p.id}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-brand-600 to-brand-900 rounded-full flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                      {p.full_name[0]}
                    </div>
                    <div>
                      <p className="font-bold text-zinc-900">{p.full_name}</p>
                      {p.phone && <p className="text-sm text-zinc-400">{p.phone}</p>}
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Step: Service */}
        {step === serviceStep && (
          <div className="animate-fade-in">
            <h2 className="font-bold text-zinc-700 mb-4 text-sm uppercase tracking-wide">Escolha o serviço</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {services.map(s => (
                <Card key={s.id} onClick={() => { setSelectedService(s); setStep(dateStep) }} selected={selectedService?.id === s.id}>
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-semibold text-gray-900">{s.name}</p>
                      {s.description && <p className="text-sm text-gray-500 mt-1">{s.description}</p>}
                    </div>
                  </div>
                  <div className="flex items-center gap-3 mt-3">
                    <span className="text-sm text-gray-500">{s.duration_minutes} min</span>
                    <span className="text-sm font-semibold text-brand-600">{formatCurrency(s.price)}</span>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Step: Date */}
        {step === dateStep && (
          <div className="animate-fade-in">
            <h2 className="font-bold text-zinc-700 mb-4 text-sm uppercase tracking-wide">Escolha a data</h2>
            <Card>
              <input
                type="date"
                min={new Date().toISOString().split('T')[0]}
                value={selectedDate}
                onChange={e => setSelectedDate(e.target.value)}
                className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100"
              />
            </Card>
            <div className="flex gap-3 mt-6">
              <Button variant="secondary" onClick={() => setStep(serviceStep)}>Voltar</Button>
              <Button onClick={() => setStep(timeStep)} disabled={!selectedDate}>Continuar</Button>
            </div>
          </div>
        )}

        {/* Step: Time */}
        {step === timeStep && (
          <div className="animate-fade-in">
            <h2 className="font-bold text-zinc-700 mb-1 text-sm uppercase tracking-wide">Escolha o horário</h2>
            <p className="text-sm text-zinc-400 mb-4">{formatDate(selectedDate)}</p>
            {slotsLoading ? (
              <div className="flex items-center justify-center py-12">
                <div className="w-6 h-6 border-2 border-brand-700 border-t-transparent rounded-full animate-spin" />
              </div>
            ) : slots.length === 0 ? (
              <Card><p className="text-sm text-zinc-500 text-center py-4">Sem horários disponíveis nesta data.</p></Card>
            ) : (
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                {slots.map(slot => (
                  <button
                    key={slot.start}
                    disabled={!slot.available}
                    onClick={() => setSelectedSlot(slot)}
                    className={`rounded-xl py-2.5 text-sm font-semibold border transition-all ${
                      !slot.available
                        ? 'bg-zinc-50 text-zinc-300 border-zinc-100 cursor-not-allowed'
                        : selectedSlot?.start === slot.start
                        ? 'bg-brand-700 text-white border-brand-700 shadow-md shadow-brand-900/20'
                        : 'bg-white text-zinc-700 border-zinc-200 hover:border-brand-400 hover:text-brand-700'
                    }`}
                  >
                    {formatTime(slot.start)}
                  </button>
                ))}
              </div>
            )}
            <div className="flex gap-3 mt-6">
              <Button variant="secondary" onClick={() => setStep(dateStep)}>Voltar</Button>
              <Button onClick={() => setStep(confirmStep)} disabled={!selectedSlot}>Continuar</Button>
            </div>
          </div>
        )}

        {/* Step: Confirm */}
        {step === confirmStep && selectedService && selectedSlot && (
          <div className="animate-fade-in">
            <h2 className="font-bold text-zinc-700 mb-4 text-sm uppercase tracking-wide">Confirmar agendamento</h2>
            <Card className="mb-4">
              <div className="space-y-3">
                {multiPro && selectedProfessional && (
                  <Row label="Profissional" value={selectedProfessional.full_name} />
                )}
                <Row label="Serviço"  value={selectedService.name} />
                <Row label="Data"     value={formatDate(selectedDate)} />
                <Row label="Horário"  value={`${formatTime(selectedSlot.start)} – ${formatTime(selectedSlot.end)}`} />
                <Row label="Duração"  value={`${selectedService.duration_minutes} min`} />
                <Row label="Valor"    value={formatCurrency(selectedService.price)} highlight />
              </div>
            </Card>
            <Card>
              <label className="text-sm font-medium text-gray-700 block mb-2">Observações (opcional)</label>
              <textarea
                rows={3}
                value={notes}
                onChange={e => setNotes(e.target.value)}
                placeholder="Alguma informação importante para o profissional..."
                className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100 resize-none"
              />
            </Card>
            <div className="flex gap-3 mt-6">
              <Button variant="secondary" onClick={() => setStep(timeStep)}>Voltar</Button>
              <Button loading={loading} onClick={confirmBooking}>Confirmar agendamento</Button>
            </div>
          </div>
        )}
      </div>
    </ClientLayout>
  )
}

function Row({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div className="flex items-center justify-between py-1.5 border-b border-zinc-50 last:border-0">
      <span className="text-sm text-zinc-500">{label}</span>
      <span className={`text-sm font-bold ${highlight ? 'text-brand-700' : 'text-zinc-900'}`}>{value}</span>
    </div>
  )
}
