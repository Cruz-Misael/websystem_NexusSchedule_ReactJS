import { useEffect, useState } from 'react'
import { Plus, Pencil, Trash2, Check, X } from 'lucide-react'
import { AdminLayout } from '@/components/layout/AdminLayout'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/context/AuthContext'
import { formatCurrency } from '@/utils/cn'
import type { Service } from '@/types'

interface ServiceForm {
  name: string
  description: string
  duration_minutes: number
  price: number
}

const EMPTY_FORM: ServiceForm = { name: '', description: '', duration_minutes: 60, price: 0 }

export default function ServicesPage() {
  const { profile } = useAuth()
  const [services, setServices] = useState<Service[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<Service | null>(null)
  const [form, setForm] = useState<ServiceForm>(EMPTY_FORM)
  const [saving, setSaving] = useState(false)

  useEffect(() => { load() }, [])

  async function load() {
    setLoading(true)
    const { data } = await supabase.from('services').select('*').order('name')
    setServices(data ?? [])
    setLoading(false)
  }

  function openCreate() {
    setEditing(null)
    setForm(EMPTY_FORM)
    setShowForm(true)
  }

  function openEdit(s: Service) {
    setEditing(s)
    setForm({ name: s.name, description: s.description ?? '', duration_minutes: s.duration_minutes, price: s.price })
    setShowForm(true)
  }

  async function save() {
    if (!form.name || !form.price) return
    setSaving(true)
    if (editing) {
      await supabase.from('services').update({ ...form, updated_at: new Date().toISOString() }).eq('id', editing.id)
    } else {
      await supabase.from('services').insert({ ...form, is_active: true })
    }
    setShowForm(false)
    setEditing(null)
    await load()
    setSaving(false)
  }

  async function toggleActive(s: Service) {
    await supabase.from('services').update({ is_active: !s.is_active }).eq('id', s.id)
    await load()
  }

  async function remove(id: string) {
    if (!confirm('Remover este serviço?')) return
    await supabase.from('services').delete().eq('id', id)
    await load()
  }

  return (
    <AdminLayout>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-serif text-2xl font-semibold text-gray-900">Serviços</h1>
          <p className="text-sm text-gray-500 mt-1">Gerencie as terapias oferecidas</p>
        </div>
        <Button onClick={openCreate}><Plus className="w-4 h-4" /> Novo serviço</Button>
      </div>

      {/* Form */}
      {showForm && (
        <Card className="mb-6 border-brand-200 animate-fade-in">
          <h2 className="font-semibold text-gray-900 mb-4">{editing ? 'Editar serviço' : 'Novo serviço'}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
            <Input label="Nome" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="Ex: Reiki" />
            <div className="flex gap-3">
              <Input label="Duração (min)" type="number" value={form.duration_minutes} onChange={e => setForm(f => ({ ...f, duration_minutes: Number(e.target.value) }))} />
              <Input label="Preço (R$)" type="number" step="0.01" value={form.price} onChange={e => setForm(f => ({ ...f, price: Number(e.target.value) }))} />
            </div>
            <div className="sm:col-span-2">
              <label className="text-sm font-medium text-gray-700 block mb-1">Descrição</label>
              <textarea
                rows={2}
                value={form.description}
                onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                placeholder="Breve descrição do serviço..."
                className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100 resize-none"
              />
            </div>
          </div>
          <div className="flex gap-3">
            <Button loading={saving} onClick={save}><Check className="w-4 h-4" /> Salvar</Button>
            <Button variant="ghost" onClick={() => { setShowForm(false); setEditing(null) }}><X className="w-4 h-4" /> Cancelar</Button>
          </div>
        </Card>
      )}

      {/* List */}
      {loading ? (
        <div className="flex justify-center py-16"><div className="w-6 h-6 border-2 border-brand-600 border-t-transparent rounded-full animate-spin" /></div>
      ) : services.length === 0 ? (
        <Card className="text-center py-12 text-gray-400">
          <p className="text-sm">Nenhum serviço cadastrado. Clique em "Novo serviço" para começar.</p>
        </Card>
      ) : (
        <div className="flex flex-col gap-3">
          {services.map(s => (
            <Card key={s.id} className={!s.is_active ? 'opacity-60' : ''}>
              <div className="flex items-center gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="font-semibold text-gray-900">{s.name}</p>
                    {!s.is_active && <span className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">Inativo</span>}
                  </div>
                  {s.description && <p className="text-sm text-gray-500 mt-0.5">{s.description}</p>}
                  <div className="flex items-center gap-3 mt-1">
                    <span className="text-sm text-gray-400">{s.duration_minutes} min</span>
                    <span className="text-sm font-semibold text-brand-600">{formatCurrency(s.price)}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <button onClick={() => toggleActive(s)} className="text-xs text-gray-500 hover:text-brand-600 underline">
                    {s.is_active ? 'Desativar' : 'Ativar'}
                  </button>
                  <button onClick={() => openEdit(s)} className="p-2 rounded-lg hover:bg-gray-100 text-gray-500">
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button onClick={() => remove(s.id)} className="p-2 rounded-lg hover:bg-red-50 text-gray-500 hover:text-red-500">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </AdminLayout>
  )
}
