import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { Calendar, ArrowRight, CheckCircle2, Mail, Lock } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { Input } from '@/components/ui/Input'

interface FormData {
  email: string
  password: string
}

const highlights = [
  'Agenda online 24h para seus clientes',
  'Controle completo de horários e equipe',
  'Relatórios e análises em tempo real',
  'Notificações automáticas de agendamento',
]

export default function LoginPage() {
  const { signIn } = useAuth()
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>()

  async function onSubmit({ email, password }: FormData) {
    setError('')
    const { error } = await signIn(email, password)
    if (error) {
      setError('E-mail ou senha incorretos.')
      return
    }
    navigate('/book')
  }

  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      {/* Left — Form */}
      <div className="flex items-center justify-center p-8 bg-white">
        <div className="w-full max-w-[400px]">
          {/* Logo */}
          <Link to="/" className="inline-flex items-center gap-3 mb-10">
            <div className="w-10 h-10 bg-zinc-900 rounded-xl flex items-center justify-center shadow-xl flex-shrink-0">
              <Calendar className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-zinc-900 text-lg tracking-tight">Nexus Scheduling</span>
          </Link>

          <h1 className="text-3xl font-black text-zinc-900 tracking-tighter mb-1">
            Bem-vindo de volta
          </h1>
          <p className="text-sm text-zinc-500 mb-8">
            Entre para acessar seu painel de agendamentos
          </p>

          <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400 mt-2.5" />
              <Input
                label="E-mail"
                type="email"
                placeholder="seu@email.com"
                error={errors.email?.message}
                className="pl-10"
                {...register('email', { required: 'Informe seu e-mail' })}
              />
            </div>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400 mt-2.5" />
              <Input
                label="Senha"
                type="password"
                placeholder="••••••••"
                error={errors.password?.message}
                className="pl-10"
                {...register('password', { required: 'Informe sua senha' })}
              />
            </div>

            {error && (
              <p className="text-sm text-red-500 bg-red-50 rounded-xl px-3 py-2">{error}</p>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-zinc-900 hover:bg-zinc-800 text-white py-4 rounded-xl font-black text-xs uppercase tracking-[2px] shadow-xl transition-colors flex items-center justify-center gap-2 mt-2 disabled:opacity-60"
            >
              {isSubmitting ? 'Entrando...' : (
                <>Entrar no Painel <ArrowRight className="w-4 h-4" /></>
              )}
            </button>
          </form>

          <p className="text-center text-sm text-zinc-500 mt-6">
            Não tem conta?{' '}
            <Link to="/register" className="text-brand-700 font-medium hover:underline">
              Criar conta grátis
            </Link>
          </p>
        </div>
      </div>

      {/* Right — Marketing */}
      <div className="hidden lg:flex relative overflow-hidden bg-zinc-900 items-center justify-center p-12">
        {/* Mesh gradient blobs */}
        <div className="absolute top-0 left-0 w-80 h-80 bg-brand-800 rounded-full opacity-30 blur-3xl -translate-x-1/3 -translate-y-1/3" />
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-brand-700 rounded-full opacity-20 blur-3xl translate-x-1/3 translate-y-1/3" />
        <div className="absolute top-1/2 left-1/2 w-64 h-64 bg-brand-900 rounded-full opacity-25 blur-2xl -translate-x-1/2 -translate-y-1/2" />

        <div className="relative z-10 max-w-sm w-full">
          {/* Heading */}
          <div className="mb-8">
            <div className="inline-flex items-center gap-2 bg-brand-800/40 border border-brand-700/40 rounded-full px-4 py-1.5 mb-6">
              <div className="w-2 h-2 rounded-full bg-brand-400 animate-pulse" />
              <span className="text-brand-300 text-xs font-bold uppercase tracking-widest">Nexus Scheduling</span>
            </div>
            <h2 className="text-3xl font-black text-white tracking-tight leading-tight mb-3">
              Gerencie sua agenda<br />com inteligência
            </h2>
            <p className="text-zinc-400 text-sm leading-relaxed">
              Centralize agendamentos, equipe e clientes em uma única plataforma profissional.
            </p>
          </div>

          {/* Feature list */}
          <ul className="flex flex-col gap-3 mb-8">
            {highlights.map(item => (
              <li key={item} className="flex items-center gap-3 text-sm text-zinc-300">
                <CheckCircle2 className="w-4 h-4 text-brand-400 flex-shrink-0" />
                {item}
              </li>
            ))}
          </ul>

          {/* Stats card */}
          <div className="bg-white/5 border border-white/10 rounded-2xl p-5 backdrop-blur-sm">
            <div className="grid grid-cols-3 divide-x divide-white/10 text-center">
              <div className="px-3">
                <p className="text-2xl font-black text-white">98%</p>
                <p className="text-[10px] text-zinc-500 uppercase tracking-wider mt-0.5">Satisfação</p>
              </div>
              <div className="px-3">
                <p className="text-2xl font-black text-white">+5k</p>
                <p className="text-[10px] text-zinc-500 uppercase tracking-wider mt-0.5">Agendamentos</p>
              </div>
              <div className="px-3">
                <p className="text-2xl font-black text-white">24h</p>
                <p className="text-[10px] text-zinc-500 uppercase tracking-wider mt-0.5">Disponível</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
