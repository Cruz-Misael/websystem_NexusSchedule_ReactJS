import { Link } from 'react-router-dom'
import {
  Calendar, BarChart3, Users, ArrowRight,
  Star, Clock, Shield, CheckCircle2, Smartphone, Bell, Sparkles,
} from 'lucide-react'

const sectors = [
  { icon: Star,          name: 'Salão de Beleza',   desc: 'Cabelo, unhas, maquiagem e estética.' },
  { icon: Users,         name: 'Barbearia',          desc: 'Cortes, barba e tratamentos masculinos.' },
  { icon: CheckCircle2,  name: 'Terapias',           desc: 'Massagem, reiki, reflexologia e bem-estar.' },
  { icon: Sparkles,      name: 'Personal Trainer',   desc: 'Treinos personalizados e acompanhamento.' },
]

const features = [
  { icon: Calendar,    title: 'Agenda Online',         desc: 'Seus clientes agendam sozinhos, 24h por dia, sem precisar ligar.' },
  { icon: Bell,        title: 'Sem furo de agenda',    desc: 'Confirmações, status e histórico completo em tempo real.' },
  { icon: BarChart3,   title: 'Relatórios completos',  desc: 'Receita, taxa de conclusão e clientes frequentes numa tela só.' },
  { icon: Smartphone,  title: 'Funciona no celular',   desc: 'Interface responsiva para você e seus clientes acessarem de qualquer lugar.' },
  { icon: Users,       title: 'Gestão de equipe',      desc: 'Adicione profissionais, defina agendas individuais e controle acessos.' },
  { icon: Shield,      title: 'Seguro e confiável',    desc: 'Dados protegidos com autenticação segura e armazenamento em nuvem.' },
]

const stats = [
  { value: '500+',  label: 'Negócios ativos' },
  { value: '10k+',  label: 'Agendamentos/mês' },
  { value: '98%',   label: 'Taxa de satisfação' },
  { value: '24/7',  label: 'Disponível' },
]

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-zinc-200">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3">
            <div className="w-8 h-8 bg-brand-700 rounded-lg flex items-center justify-center shadow-sm">
              <Calendar className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-zinc-900 tracking-tight">Nexus Scheduling</span>
          </Link>
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-zinc-500">
            <a href="#funcionalidades" className="hover:text-zinc-900 transition-colors">Funcionalidades</a>
            <a href="#segmentos" className="hover:text-zinc-900 transition-colors">Segmentos</a>
          </nav>
          <div className="flex items-center gap-3">
            <Link to="/login" className="text-sm font-medium text-zinc-600 hover:text-zinc-900 transition-colors hidden sm:block">
              Entrar
            </Link>
            <Link
              to="/register"
              className="flex items-center gap-1.5 bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-black uppercase tracking-[1.5px] px-4 py-2.5 rounded-xl shadow-md transition-colors"
            >
              Começar grátis <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero — dark */}
      <section className="relative overflow-hidden bg-zinc-950 py-24 md:py-32">
        {/* Gradient blobs */}
        <div className="absolute top-0 left-0 w-[500px] h-[500px] bg-brand-900 rounded-full opacity-20 blur-3xl -translate-x-1/2 -translate-y-1/2" />
        <div className="absolute bottom-0 right-0 w-[600px] h-[400px] bg-brand-800 rounded-full opacity-15 blur-3xl translate-x-1/3 translate-y-1/3" />
        <div className="absolute top-1/2 left-1/2 w-[300px] h-[300px] bg-brand-700 rounded-full opacity-10 blur-2xl -translate-x-1/2 -translate-y-1/2" />

        <div className="relative z-10 max-w-4xl mx-auto px-4 text-center">
          <div className="inline-flex items-center gap-2 bg-brand-900/50 border border-brand-800/60 text-brand-300 rounded-full px-4 py-1.5 text-xs font-bold uppercase tracking-widest mb-8">
            <div className="w-1.5 h-1.5 rounded-full bg-brand-400 animate-pulse" />
            Sistema de agendamento profissional
          </div>

          <h1 className="text-5xl md:text-6xl lg:text-7xl font-black text-white tracking-tighter leading-[1.05] mb-6">
            Chega de<br />
            <span className="text-brand-400">Google Agenda.</span><br />
            Seu negócio<br className="sm:hidden" /> merece mais
          </h1>

          <p className="text-lg text-zinc-400 max-w-xl mx-auto mb-10 leading-relaxed">
            Agenda online, histórico de clientes, relatórios e gestão de equipe —
            tudo em um sistema feito para profissionais autônomos e pequenos negócios.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              to="/register"
              className="flex items-center justify-center gap-2 bg-brand-700 hover:bg-brand-800 text-white font-black text-xs uppercase tracking-[1.5px] px-8 py-4 rounded-xl shadow-xl shadow-brand-900/40 transition-all hover:-translate-y-0.5"
            >
              Criar minha conta <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/login"
              className="flex items-center justify-center gap-2 bg-white/10 hover:bg-white/15 border border-white/20 text-white font-bold text-sm px-8 py-4 rounded-xl transition-colors"
            >
              Já tenho conta
            </Link>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="border-b border-zinc-200 bg-zinc-50">
        <div className="max-w-4xl mx-auto px-4 py-10 grid grid-cols-2 md:grid-cols-4 divide-x divide-zinc-200 text-center">
          {stats.map(({ value, label }) => (
            <div key={label} className="px-6 py-4">
              <p className="text-3xl font-black text-zinc-900 tracking-tight">{value}</p>
              <p className="text-xs text-zinc-500 uppercase tracking-wider mt-1 font-semibold">{label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Sectors */}
      <section id="segmentos" className="py-20 bg-white">
        <div className="max-w-5xl mx-auto px-4">
          <div className="text-center mb-12">
            <p className="text-xs font-black uppercase tracking-widest text-brand-700 mb-3">Segmentos</p>
            <h2 className="text-3xl font-black text-zinc-900 tracking-tight mb-3">Para qualquer tipo de negócio</h2>
            <p className="text-zinc-500 text-sm max-w-md mx-auto">Funciona para barbearias, salões, terapeutas, personal trainers e muito mais</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {sectors.map(({ icon: Icon, name, desc }) => (
              <div
                key={name}
                className="bg-white rounded-xl border border-zinc-200 p-6 shadow-sm hover:border-brand-300 hover:shadow-md transition-all group"
              >
                <div className="w-10 h-10 bg-brand-50 rounded-xl flex items-center justify-center mb-4 group-hover:bg-brand-100 transition-colors">
                  <Icon className="w-5 h-5 text-brand-700" />
                </div>
                <h3 className="font-bold text-zinc-900 mb-1">{name}</h3>
                <p className="text-sm text-zinc-500">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="funcionalidades" className="py-20 bg-zinc-50 border-t border-zinc-100">
        <div className="max-w-5xl mx-auto px-4">
          <div className="text-center mb-12">
            <p className="text-xs font-black uppercase tracking-widest text-brand-700 mb-3">Funcionalidades</p>
            <h2 className="text-3xl font-black text-zinc-900 tracking-tight mb-3">Por que vale a pena?</h2>
            <p className="text-zinc-500 text-sm">Tudo que o Google Agenda não tem — feito para o seu dia a dia</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="flex gap-4 p-5 bg-white rounded-xl border border-zinc-200 shadow-sm hover:border-brand-200 hover:shadow-md transition-all">
                <div className="w-10 h-10 bg-brand-50 rounded-xl flex items-center justify-center flex-shrink-0">
                  <Icon className="w-5 h-5 text-brand-700" />
                </div>
                <div>
                  <h3 className="font-bold text-zinc-900 mb-1 text-sm">{title}</h3>
                  <p className="text-xs text-zinc-500 leading-relaxed">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative overflow-hidden bg-zinc-950 py-20">
        <div className="absolute inset-0 bg-brand-900 opacity-10 blur-3xl" />
        <div className="relative z-10 max-w-2xl mx-auto px-4 text-center">
          <h2 className="text-3xl font-black text-white tracking-tight mb-4">
            Pronto para profissionalizar sua agenda?
          </h2>
          <p className="text-zinc-400 text-sm mb-8 leading-relaxed">
            Crie sua conta gratuitamente e veja a diferença em minutos. Sem cartão de crédito.
          </p>
          <Link
            to="/register"
            className="inline-flex items-center gap-2 bg-brand-700 hover:bg-brand-800 text-white font-black text-xs uppercase tracking-[1.5px] px-8 py-4 rounded-xl shadow-xl shadow-brand-900/50 transition-all hover:-translate-y-0.5"
          >
            Começar agora — é grátis <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-zinc-950 border-t border-zinc-800 text-zinc-500 py-10">
        <div className="max-w-5xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 bg-brand-700 rounded-lg flex items-center justify-center">
              <Calendar className="w-3.5 h-3.5 text-white" />
            </div>
            <span className="text-white font-bold tracking-tight">Nexus Scheduling</span>
          </div>
          <p className="text-zinc-600 text-xs">© {new Date().getFullYear()} Nexus Scheduling. Todos os direitos reservados.</p>
          <div className="flex items-center gap-4 text-xs">
            <Link to="/login" className="hover:text-zinc-300 transition-colors">Entrar</Link>
            <Link to="/register" className="hover:text-zinc-300 transition-colors">Criar conta</Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
