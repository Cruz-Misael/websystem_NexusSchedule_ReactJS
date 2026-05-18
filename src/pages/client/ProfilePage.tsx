import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { User, Save } from 'lucide-react'
import { ClientLayout } from '@/components/layout/ClientLayout'
import { Card } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/context/AuthContext'
import { useState } from 'react'

interface FormData {
  full_name: string
  phone: string
  birth_date: string
}

export default function ProfilePage() {
  const { user, profile, refreshProfile } = useAuth()
  const [saved, setSaved] = useState(false)
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<FormData>()

  useEffect(() => {
    if (profile) {
      reset({
        full_name: profile.full_name,
        phone: profile.phone ?? '',
        birth_date: profile.birth_date ?? '',
      })
    }
  }, [profile])

  async function onSubmit(data: FormData) {
    if (!user) return
    await supabase.from('profiles').update({
      full_name: data.full_name,
      phone: data.phone,
      birth_date: data.birth_date,
      updated_at: new Date().toISOString(),
    }).eq('id', user.id)
    await refreshProfile()
    setSaved(true)
    setTimeout(() => setSaved(false), 3000)
  }

  return (
    <ClientLayout>
      <div className="max-w-lg">
        <h1 className="font-serif text-2xl font-semibold text-gray-900 mb-2">Meu Perfil</h1>
        <p className="text-gray-500 text-sm mb-8">Mantenha seus dados atualizados</p>

        <Card>
          <div className="flex items-center gap-4 mb-6 pb-6 border-b border-gray-100">
            <div className="w-14 h-14 bg-brand-100 rounded-full flex items-center justify-center text-brand-600 text-xl font-semibold">
              {profile?.full_name?.[0] ?? <User className="w-6 h-6" />}
            </div>
            <div>
              <p className="font-semibold text-gray-900">{profile?.full_name}</p>
              <p className="text-sm text-gray-400">{user?.email}</p>
            </div>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
            <Input
              label="Nome completo"
              error={errors.full_name?.message}
              {...register('full_name', { required: 'Campo obrigatório' })}
            />
            <Input
              label="Telefone"
              type="tel"
              placeholder="(11) 99999-9999"
              {...register('phone')}
            />
            <Input
              label="Data de nascimento"
              type="date"
              {...register('birth_date')}
            />

            <div className="flex items-center gap-3 mt-2">
              <Button type="submit" loading={isSubmitting}>
                <Save className="w-4 h-4" /> Salvar alterações
              </Button>
              {saved && <span className="text-sm text-emerald-600 font-medium">Salvo com sucesso!</span>}
            </div>
          </form>
        </Card>
      </div>
    </ClientLayout>
  )
}
