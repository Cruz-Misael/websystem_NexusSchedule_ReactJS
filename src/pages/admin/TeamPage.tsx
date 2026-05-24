import { useEffect, useState } from 'react'
import { UserPlus, Copy, Check, Trash2, UserCheck, UserX, Mail, AlertCircle } from 'lucide-react'
import { AdminLayout } from '@/components/layout/AdminLayout'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/context/AuthContext'
import { useBusiness } from '@/context/BusinessContext'
import { STAFF_ROLE_LABELS } from '@/types'
import type { Profile, StaffInvite } from '@/types'

function randomToken() {
  const arr = new Uint8Array(24)
  crypto.getRandomValues(arr)
  return Array.from(arr, b => b.toString(16).padStart(2, '0')).join('')
}

interface InviteForm {
  email: string
  name:  string
  role:  string
}

const EMPTY_INVITE: InviteForm = { email: '', name: '', role: 'staff' }

export default function TeamPage() {
  const { profile } = useAuth()
  const { business, isOwner, loading: businessLoading } = useBusiness()
  const [staff, setStaff] = useState<Profile[]>([])
  const [invites, setInvites] = useState<StaffInvite[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState<InviteForm>(EMPTY_INVITE)
  const [saving, setSaving] = useState(false)
  const [copiedToken, setCopiedToken] = useState<string | null>(null)

  useEffect(() => {
    if (businessLoading) return
    if (business) load()
    else setLoading(false)
  }, [business, businessLoading])

  async function load() {
    if (!business) return
    setLoading(true)
    const [{ data: staffData }, { data: inviteData }] = await Promise.all([
      supabase.from('profiles').select('*').eq('business_id', business.id).order('full_name'),
      supabase.from('staff_invites').select('*').eq('business_id', business.id)
        .eq('status', 'pending').order('created_at', { ascending: false }),
    ])
    setStaff(staffData ?? [])
    setInvites(inviteData ?? [])
    setLoading(false)
  }

  async function createInvite() {
    if (!business || !form.email.trim()) return
    setSaving(true)
    const token = randomToken()
    await supabase.from('staff_invites').insert({
      business_id: business.id,
      email:       form.email.trim().toLowerCase(),
      name:        form.name.trim() || null,
      role:        form.role,
      token,
    })
    setForm(EMPTY_INVITE)
    setShowForm(false)
    await load()
    setSaving(false)
  }

  async function revokeInvite(id: string) {
    await supabase.from('staff_invites').update({ status: 'expired' }).eq('id', id)
    await load()
  }

  async function removeStaff(staffId: string) {
    if (!confirm('Remover este profissional da equipe? O acesso será revogado.')) return
    await supabase.from('profiles').update({ business_id: null, staff_role: null }).eq('id', staffId)
    await load()
  }

  function copyInviteLink(token: string) {
    const link = `${window.location.origin}/register?invite=${token}`
    navigator.clipboard.writeText(link)
    setCopiedToken(token)
    setTimeout(() => setCopiedToken(null), 2500)
  }

  if (!isOwner) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center py-20 text-center">
          <div>
            <AlertCircle className="w-10 h-10 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 text-sm">Apenas o proprietário pode gerenciar a equipe.</p>
          </div>
        </div>
      </AdminLayout>
    )
  }

  if (!loading && !business) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center py-20 text-center">
          <div>
            <AlertCircle className="w-10 h-10 text-brand-300 mx-auto mb-3" />
            <p className="font-medium text-gray-700 mb-1">Configure seu negócio primeiro</p>
            <p className="text-sm text-gray-400 mb-4">
              Acesse <strong>Configurações</strong> e salve o nome do seu negócio antes de gerenciar a equipe.
            </p>
            <a
              href="/admin/configuracoes"
              className="inline-flex items-center gap-2 px-4 py-2 bg-brand-600 text-white text-sm font-medium rounded-xl hover:bg-brand-700 transition-colors"
            >
              Ir para Configurações
            </a>
          </div>
        </div>
      </AdminLayout>
    )
  }

  return (
    <AdminLayout>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Equipe</h1>
          <p className="text-sm text-gray-500 mt-1">Gerencie os profissionais do seu negócio</p>
        </div>
        {!showForm && (
          <Button onClick={() => setShowForm(true)}>
            <UserPlus className="w-4 h-4" /> Convidar profissional
          </Button>
        )}
      </div>

      {/* Invite form */}
      {showForm && (
        <Card className="mb-6 border-brand-200 animate-fade-in">
          <h2 className="font-semibold text-gray-900 mb-4">Novo convite</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
            <Input
              label="E-mail *"
              type="email"
              value={form.email}
              onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
              placeholder="profissional@email.com"
            />
            <Input
              label="Nome (opcional)"
              value={form.name}
              onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
              placeholder="Nome do profissional"
            />
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1">Função</label>
              <select
                value={form.role}
                onChange={e => setForm(f => ({ ...f, role: e.target.value }))}
                className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100 bg-white"
              >
                <option value="staff">Profissional</option>
                <option value="manager">Gerente</option>
              </select>
            </div>
          </div>
          <div className="bg-brand-50 rounded-xl p-4 mb-4">
            <p className="text-sm text-brand-700 flex items-start gap-2">
              <Mail className="w-4 h-4 flex-shrink-0 mt-0.5" />
              Um link de convite será gerado. Copie e envie para o profissional pelo canal de sua preferência.
            </p>
          </div>
          <div className="flex gap-3">
            <Button loading={saving} onClick={createInvite} disabled={!form.email.trim()}>
              <Check className="w-4 h-4" /> Gerar convite
            </Button>
            <Button variant="ghost" onClick={() => { setShowForm(false); setForm(EMPTY_INVITE) }}>
              Cancelar
            </Button>
          </div>
        </Card>
      )}

      {loading ? (
        <div className="flex justify-center py-16">
          <div className="w-6 h-6 border-2 border-brand-600 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Active staff */}
          <div>
            <h2 className="font-semibold text-gray-700 text-sm uppercase tracking-wide mb-3">
              Equipe ativa ({staff.length})
            </h2>
            {staff.length === 0 ? (
              <Card className="text-center py-10 text-gray-400">
                <UserCheck className="w-8 h-8 mx-auto mb-2 opacity-30" />
                <p className="text-sm">Nenhum profissional na equipe ainda.</p>
                <p className="text-xs mt-1">Convide alguém usando o botão acima.</p>
              </Card>
            ) : (
              <div className="flex flex-col gap-2">
                {staff.map(s => (
                  <Card key={s.id} className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-brand-100 rounded-full flex items-center justify-center text-brand-600 font-semibold flex-shrink-0">
                      {s.full_name[0]}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-gray-900">{s.full_name}</p>
                      <p className="text-sm text-gray-400">
                        {STAFF_ROLE_LABELS[s.staff_role ?? 'staff']}
                        {s.phone && ` · ${s.phone}`}
                      </p>
                    </div>
                    <button
                      onClick={() => removeStaff(s.id)}
                      className="p-2 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-500 flex-shrink-0"
                      title="Remover da equipe"
                    >
                      <UserX className="w-4 h-4" />
                    </button>
                  </Card>
                ))}
              </div>
            )}
          </div>

          {/* Pending invites */}
          <div>
            <h2 className="font-semibold text-gray-700 text-sm uppercase tracking-wide mb-3">
              Convites pendentes ({invites.length})
            </h2>
            {invites.length === 0 ? (
              <Card className="text-center py-10 text-gray-400">
                <Mail className="w-8 h-8 mx-auto mb-2 opacity-30" />
                <p className="text-sm">Nenhum convite pendente.</p>
              </Card>
            ) : (
              <div className="flex flex-col gap-2">
                {invites.map(inv => (
                  <Card key={inv.id}>
                    <div className="flex items-center gap-3">
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-gray-900 truncate">{inv.name || inv.email}</p>
                        <p className="text-sm text-gray-400 truncate">{inv.email}</p>
                        <p className="text-xs text-gray-400 mt-0.5">
                          {STAFF_ROLE_LABELS[inv.role] ?? inv.role} · expira em{' '}
                          {new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'short' })
                            .format(new Date(inv.expires_at))}
                        </p>
                      </div>
                      <div className="flex items-center gap-1 flex-shrink-0">
                        <button
                          onClick={() => copyInviteLink(inv.token)}
                          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-xl bg-brand-50 text-brand-700 hover:bg-brand-100 transition-colors"
                          title="Copiar link de convite"
                        >
                          {copiedToken === inv.token ? (
                            <><Check className="w-3.5 h-3.5" /> Copiado!</>
                          ) : (
                            <><Copy className="w-3.5 h-3.5" /> Copiar link</>
                          )}
                        </button>
                        <button
                          onClick={() => revokeInvite(inv.id)}
                          className="p-2 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-500"
                          title="Revogar convite"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </AdminLayout>
  )
}
