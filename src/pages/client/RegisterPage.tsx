import { useState, useEffect } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { Calendar, CheckCircle, CheckCircle2, ArrowRight } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { supabase } from '@/lib/supabase'
import { Input } from '@/components/ui/Input'
import type { StaffInvite } from '@/types'

interface FormData {
  full_name:        string
  email:            string
  phone:            string
  birth_date:       string
  password:         string
  confirm_password: string
}

const highlights = [
  'Agenda online 24h para seus clientes',
  'Gestão completa de equipe e serviços',
  'Relatórios e análises em tempo real',
  'Configuração em menos de 5 minutos',
]

export default function RegisterPage() {
  const { signUp } = useAuth()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const inviteToken = searchParams.get('invite')

  const [invite, setInvite] = useState<StaffInvite | null>(null)
  const [inviteLoading, setInviteLoading] = useState(!!inviteToken)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  const { register, handleSubmit, watch, setValue, formState: { errors, isSubmitting } } = useForm<FormData>()

  useEffect(() => {
    if (!inviteToken) return
    async function loadInvite() {
      const { data } = await supabase
        .from('staff_invites')
        .select('*')
        .eq('token', inviteToken!)
        .eq('status', 'pending')
        .gt('expires_at', new Date().toISOString())
        .maybeSingle()
      setInvite(data ?? null)
      if (data?.email) setValue('email', data.email)
      if (data?.name)  setValue('full_name', data.name)
      setInviteLoading(false)
    }
    loadInvite()
  }, [inviteToken])

  async function onSubmit({ full_name, email, phone, birth_date, password }: FormData) {
    setError('')
    const { error } = await signUp({ full_name, email, phone, birth_date, password })
    if (error) { setError(error); return }

    if (invite) {
      const { data: newUser } = await supabase.auth.getUser()
      if (newUser?.user) {
        await Promise.all([
          supabase.from('profiles').update({
            business_id: invite.business_id,
            staff_role:  invite.role as 'manager' | 'staff',
            role:        'therapist',
          }).eq('id', newUser.user.id),
          supabase.from('staff_invites').update({ status: 'accepted' }).eq('id', invite.id),
        ])
      }
    }

    setSuccess(true)
    setTimeout(() => navigate('/login'), 3000)
  }

  if (inviteLoading) {
    return (
      <div className="min-h-screen bg-zinc-50 flex items-center justify-center">
        <div className="w-6 h-6 border-2 border-brand-700 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (success) {
    return (
      <div className="min-h-screen bg-zinc-50 flex items-center justify-center p-4">
        <div className="text-center max-w-sm animate-fade-in">
          <div className="w-16 h-16 bg-brand-50 border-2 border-brand-200 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="w-8 h-8 text-brand-700" />
          </div>
          <h2 className="text-2xl font-black text-zinc-900 tracking-tight mb-2">Cadastro realizado!</h2>
          <p className="text-zinc-500 text-sm leading-relaxed">
            {invite
              ? 'Você foi adicionado à equipe. Verifique seu e-mail e faça login para acessar o painel.'
              : 'Verifique seu e-mail para confirmar o cadastro. Redirecionando para o login...'}
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      {/* Left — Form */}
      <div className="flex items-center justify-center p-8 bg-white overflow-y-auto">
        <div className="w-full max-w-[400px] py-8">
          <Link to="/" className="inline-flex items-center gap-3 mb-8">
            <div className="w-10 h-10 bg-zinc-900 rounded-xl flex items-center justify-center shadow-xl shrink-0">
              <Calendar className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-zinc-900 text-lg tracking-tight">Nexus Scheduling</span>
          </Link>

          <h1 className="text-3xl font-black text-zinc-900 tracking-tighter mb-1">
            {invite ? 'Aceitar convite' : 'Criar sua conta'}
          </h1>
          <p className="text-sm text-zinc-500 mb-6">
            {invite
              ? `Convite para a equipe como ${invite.role === 'manager' ? 'gerente' : 'profissional'}`
              : 'Preencha seus dados para se cadastrar gratuitamente'}
          </p>

          {inviteToken && !invite && (
            <div className="bg-red-50 border border-red-100 rounded-xl p-4 mb-4 text-sm text-red-600 text-center">
              Convite inválido ou expirado. Solicite um novo ao proprietário.
            </div>
          )}

          <div className="flex flex-col gap-3">
            <Input
              label="Nome completo"
              placeholder="Maria Silva"
              error={errors.full_name?.message}
              {...register('full_name', { required: 'Informe seu nome' })}
            />
            <Input
              label="E-mail"
              type="email"
              placeholder="seu@email.com"
              readOnly={!!invite?.email}
              error={errors.email?.message}
              {...register('email', { required: 'Informe seu e-mail' })}
            />
            <Input
              label="Telefone"
              type="tel"
              placeholder="(11) 99999-9999"
              error={errors.phone?.message}
              {...register('phone', { required: 'Informe seu telefone' })}
            />
            <Input
              label="Data de nascimento"
              type="date"
              error={errors.birth_date?.message}
              {...register('birth_date', { required: 'Informe sua data de nascimento' })}
            />
            <Input
              label="Senha"
              type="password"
              placeholder="Mínimo 6 caracteres"
              error={errors.password?.message}
              {...register('password', {
                required: 'Crie uma senha',
                minLength: { value: 6, message: 'Mínimo 6 caracteres' },
              })}
            />
            <Input
              label="Confirmar senha"
              type="password"
              placeholder="Repita a senha"
              error={errors.confirm_password?.message}
              {...register('confirm_password', {
                required: 'Confirme sua senha',
                validate: v => v === watch('password') || 'As senhas não coincidem',
              })}
            />

            {error && (
              <p className="text-sm text-red-500 bg-red-50 rounded-xl px-3 py-2">{error}</p>
            )}

            <button
              type="button"
              onClick={handleSubmit(onSubmit)}
              disabled={isSubmitting || (inviteToken !== null && !invite)}
              className="w-full bg-zinc-900 hover:bg-zinc-800 text-white py-4 rounded-xl font-black text-xs uppercase tracking-[2px] shadow-xl transition-colors flex items-center justify-center gap-2 mt-1 disabled:opacity-60"
            >
              {isSubmitting ? 'Criando conta...' : (
                <>{invite ? 'Entrar para a equipe' : 'Criar conta grátis'} <ArrowRight className="w-4 h-4" /></>
              )}
            </button>
          </div>

          <p className="text-center text-sm text-zinc-500 mt-5">
            Já tem conta?{' '}
            <Link to="/login" className="text-brand-700 font-medium hover:underline">
              Entrar
            </Link>
          </p>
        </div>
      </div>

      {/* Right — Marketing */}
      <div className="hidden lg:flex relative overflow-hidden bg-zinc-900 items-center justify-center p-12">
        <div className="absolute top-0 right-0 w-80 h-80 bg-brand-800 rounded-full opacity-25 blur-3xl translate-x-1/3 -translate-y-1/3" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-brand-900 rounded-full opacity-20 blur-3xl -translate-x-1/3 translate-y-1/3" />

        <div className="relative z-10 max-w-sm w-full">
          <div className="inline-flex items-center gap-2 bg-brand-800/40 border border-brand-700/40 rounded-full px-4 py-1.5 mb-6">
            <div className="w-2 h-2 rounded-full bg-brand-400 animate-pulse" />
            <span className="text-brand-300 text-xs font-bold uppercase tracking-widest">Cadastro gratuito</span>
          </div>

          <h2 className="text-3xl font-black text-white tracking-tight leading-tight mb-3">
            Junte-se a centenas<br />de profissionais
          </h2>
          <p className="text-zinc-400 text-sm leading-relaxed mb-8">
            Configure sua agenda em menos de 5 minutos e comece a receber agendamentos hoje mesmo.
          </p>

          <ul className="flex flex-col gap-3 mb-8">
            {highlights.map(item => (
              <li key={item} className="flex items-center gap-3 text-sm text-zinc-300">
                <CheckCircle2 className="w-4 h-4 text-brand-400 shrink-0" />
                {item}
              </li>
            ))}
          </ul>

          <div className="bg-white/5 border border-white/10 rounded-2xl p-5 backdrop-blur-sm">
            <div className="grid grid-cols-2 divide-x divide-white/10 text-center">
              <div className="px-4 py-2">
                <p className="text-2xl font-black text-white">5 min</p>
                <p className="text-[10px] text-zinc-500 uppercase tracking-wider mt-0.5">Para configurar</p>
              </div>
              <div className="px-4 py-2">
                <p className="text-2xl font-black text-white">Grátis</p>
                <p className="text-[10px] text-zinc-500 uppercase tracking-wider mt-0.5">Para começar</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
