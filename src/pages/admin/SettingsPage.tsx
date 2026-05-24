import { useEffect, useState, useRef } from 'react'
import { Save, Building2, ImagePlus, CheckCircle, Upload, X, Loader2 } from 'lucide-react'
import { AdminLayout } from '@/components/layout/AdminLayout'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/context/AuthContext'
import { useBusiness } from '@/context/BusinessContext'
import { BUSINESS_TYPES } from '@/types'

const BUCKET = 'logos'
const MAX_SIZE_MB = 2
const ALLOWED_TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml']

interface SettingsForm {
  business_name: string
  business_type: string
  description:   string
  cnpj:          string
  email:         string
  phone:         string
  address:       string
  logo_url:      string
}

const EMPTY: SettingsForm = {
  business_name: '',
  business_type: 'general',
  description:   '',
  cnpj:          '',
  email:         '',
  phone:         '',
  address:       '',
  logo_url:      '',
}

export default function SettingsPage() {
  const { profile } = useAuth()
  const { business, refresh } = useBusiness()
  const [form, setForm] = useState<SettingsForm>(EMPTY)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState('')
  const [dragOver, setDragOver] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (business) {
      setForm({
        business_name: business.business_name ?? '',
        business_type: business.business_type ?? 'general',
        description:   business.description   ?? '',
        cnpj:          business.cnpj          ?? '',
        email:         business.email         ?? '',
        phone:         business.phone         ?? '',
        address:       business.address       ?? '',
        logo_url:      business.logo_url      ?? '',
      })
    } else if (profile) {
      setForm(f => ({ ...f, business_name: profile.full_name }))
    }
    setLoading(false)
  }, [business, profile])

  function field(key: keyof SettingsForm) {
    return (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
      setForm(f => ({ ...f, [key]: e.target.value }))
  }

  async function uploadLogo(file: File) {
    setUploadError('')

    if (!ALLOWED_TYPES.includes(file.type)) {
      setUploadError('Formato não suportado. Use PNG, JPG, WebP ou SVG.')
      return
    }
    if (file.size > MAX_SIZE_MB * 1024 * 1024) {
      setUploadError(`Arquivo muito grande. Máximo ${MAX_SIZE_MB} MB.`)
      return
    }
    if (!profile) return

    setUploading(true)
    const ext = file.name.split('.').pop()
    const path = `${profile.id}/logo.${ext}`

    const { error } = await supabase.storage
      .from(BUCKET)
      .upload(path, file, { upsert: true, contentType: file.type })

    if (error) {
      setUploadError('Erro ao enviar imagem. Verifique se o bucket "logos" existe e é público.')
      setUploading(false)
      return
    }

    const { data: urlData } = supabase.storage.from(BUCKET).getPublicUrl(path)
    // Append timestamp to bust cache after re-upload
    const publicUrl = `${urlData.publicUrl}?t=${Date.now()}`
    setForm(f => ({ ...f, logo_url: publicUrl }))
    setUploading(false)
  }

  function handleFileInput(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (file) uploadLogo(file)
    e.target.value = ''
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault()
    setDragOver(false)
    const file = e.dataTransfer.files[0]
    if (file) uploadLogo(file)
  }

  function removeLogo() {
    setForm(f => ({ ...f, logo_url: '' }))
    setUploadError('')
  }

  async function save() {
    if (!profile) return
    setSaving(true)
    const payload = {
      business_name: form.business_name.trim() || 'Meu Negócio',
      business_type: form.business_type,
      description:   form.description.trim()   || null,
      cnpj:          form.cnpj.trim()           || null,
      email:         form.email.trim()          || null,
      phone:         form.phone.trim()          || null,
      address:       form.address.trim()        || null,
      logo_url:      form.logo_url.trim()       || null,
      updated_at:    new Date().toISOString(),
    }

    if (business) {
      await supabase.from('business_settings').update(payload).eq('id', business.id)
    } else {
      await supabase.from('business_settings').insert({ ...payload, owner_id: profile.id })
    }

    await refresh()
    setSaving(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 3000)
  }

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex justify-center py-20">
          <div className="w-6 h-6 border-2 border-brand-600 border-t-transparent rounded-full animate-spin" />
        </div>
      </AdminLayout>
    )
  }

  return (
    <AdminLayout>
      <div className="max-w-2xl">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900">Configurações</h1>
            <p className="text-sm text-gray-500 mt-1">Personalize as informações do seu negócio</p>
          </div>
          {saved && (
            <div className="flex items-center gap-2 text-emerald-600 bg-emerald-50 px-4 py-2 rounded-xl text-sm font-medium animate-fade-in">
              <CheckCircle className="w-4 h-4" /> Salvo com sucesso
            </div>
          )}
        </div>

        {/* Business Identity */}
        <Card className="mb-6">
          <div className="flex items-center gap-2 mb-5">
            <div className="w-8 h-8 bg-brand-50 rounded-lg flex items-center justify-center">
              <Building2 className="w-4 h-4 text-brand-600" />
            </div>
            <h2 className="font-semibold text-gray-900">Identidade do Negócio</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <Input
                label="Nome do negócio *"
                value={form.business_name}
                onChange={field('business_name')}
                placeholder="Ex: Barbearia do João"
              />
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1">Tipo de negócio</label>
              <select
                value={form.business_type}
                onChange={field('business_type')}
                className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100 bg-white"
              >
                {Object.entries(BUSINESS_TYPES).map(([value, label]) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </select>
            </div>

            <Input
              label="CNPJ / CPF"
              value={form.cnpj}
              onChange={field('cnpj')}
              placeholder="00.000.000/0001-00"
            />

            <div className="sm:col-span-2">
              <label className="text-sm font-medium text-gray-700 block mb-1">Descrição</label>
              <textarea
                rows={2}
                value={form.description}
                onChange={field('description')}
                placeholder="Breve descrição do seu negócio para os clientes..."
                className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100 resize-none"
              />
            </div>
          </div>
        </Card>

        {/* Contact */}
        <Card className="mb-6">
          <h2 className="font-semibold text-gray-900 mb-5">Contato</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="E-mail"
              type="email"
              value={form.email}
              onChange={field('email')}
              placeholder="contato@seunegocio.com.br"
            />
            <Input
              label="Telefone / WhatsApp"
              value={form.phone}
              onChange={field('phone')}
              placeholder="(11) 99999-9999"
            />
            <div className="sm:col-span-2">
              <Input
                label="Endereço"
                value={form.address}
                onChange={field('address')}
                placeholder="Rua, número, bairro — Cidade/UF"
              />
            </div>
          </div>
        </Card>

        {/* Appearance */}
        <Card className="mb-6">
          <div className="flex items-center gap-2 mb-5">
            <div className="w-8 h-8 bg-brand-50 rounded-lg flex items-center justify-center">
              <ImagePlus className="w-4 h-4 text-brand-600" />
            </div>
            <h2 className="font-semibold text-gray-900">Logotipo</h2>
          </div>

          {/* Preview */}
          {form.logo_url && (
            <div className="flex items-center gap-4 mb-4 p-3 bg-gray-50 rounded-xl">
              <img
                src={form.logo_url}
                alt="Logo"
                className="h-14 w-auto max-w-[160px] rounded-lg object-contain"
                onError={e => { (e.target as HTMLImageElement).style.display = 'none' }}
              />
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-700">Logo atual</p>
                <p className="text-xs text-gray-400">PNG, JPG, WebP ou SVG</p>
              </div>
              <button
                onClick={removeLogo}
                className="p-2 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-500 transition-colors"
                title="Remover logo"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Drop zone */}
          <input
            ref={fileInputRef}
            type="file"
            accept={ALLOWED_TYPES.join(',')}
            onChange={handleFileInput}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            onDragOver={e => { e.preventDefault(); setDragOver(true) }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
            disabled={uploading}
            className={`w-full border-2 border-dashed rounded-xl p-8 flex flex-col items-center gap-3 transition-colors ${
              dragOver
                ? 'border-brand-400 bg-brand-50'
                : 'border-gray-200 hover:border-brand-300 hover:bg-gray-50'
            } ${uploading ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
          >
            {uploading ? (
              <>
                <Loader2 className="w-8 h-8 text-brand-400 animate-spin" />
                <p className="text-sm text-gray-500">Enviando...</p>
              </>
            ) : (
              <>
                <Upload className="w-8 h-8 text-gray-300" />
                <div className="text-center">
                  <p className="text-sm font-medium text-gray-700">
                    {form.logo_url ? 'Trocar logo' : 'Enviar logo'}
                  </p>
                  <p className="text-xs text-gray-400 mt-0.5">
                    Clique ou arraste aqui · PNG, JPG, WebP, SVG · máx. {MAX_SIZE_MB} MB
                  </p>
                </div>
              </>
            )}
          </button>

          {uploadError && (
            <p className="text-sm text-red-500 mt-2 flex items-center gap-1.5">
              <X className="w-3.5 h-3.5 flex-shrink-0" /> {uploadError}
            </p>
          )}
        </Card>

        <Button onClick={save} loading={saving} disabled={uploading} className="w-full sm:w-auto">
          <Save className="w-4 h-4" /> Salvar configurações
        </Button>
      </div>
    </AdminLayout>
  )
}
