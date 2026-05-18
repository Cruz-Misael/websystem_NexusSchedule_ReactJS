import { Link } from 'react-router-dom'
import { Sparkles, Heart, Leaf, Sun, ArrowRight, Star, Clock, Shield } from 'lucide-react'
import { Button } from '@/components/ui/Button'

const services = [
  { icon: Sparkles, name: 'Reiki', desc: 'Equilíbrio de energia e relaxamento profundo.' },
  { icon: Leaf,     name: 'Reflexologia', desc: 'Estimulação de pontos reflexos para bem-estar.' },
  { icon: Sun,      name: 'Aromaterapia', desc: 'Terapia com óleos essenciais naturais.' },
  { icon: Heart,    name: 'Terapia Floral', desc: 'Equilíbrio emocional com essências florais.' },
]

const benefits = [
  { icon: Clock,   title: 'Agendamento Online', desc: 'Marque sua sessão em qualquer hora e lugar, sem ligações.' },
  { icon: Star,    title: 'Profissional Certificada', desc: 'Atendimento especializado com formação reconhecida.' },
  { icon: Shield,  title: 'Ambiente Acolhedor', desc: 'Espaço seguro, tranquilo e totalmente preparado para você.' },
]

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="border-b border-gray-100 sticky top-0 bg-white/80 backdrop-blur-sm z-30">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-brand-600 rounded-lg flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <span className="font-serif font-semibold text-gray-900">Terapias Integrativas</span>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/login" className="text-sm font-medium text-gray-600 hover:text-brand-600 transition-colors">
              Entrar
            </Link>
            <Link to="/register">
              <Button size="sm">Agendar agora</Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="max-w-5xl mx-auto px-4 pt-20 pb-24 text-center">
        <div className="inline-flex items-center gap-2 bg-brand-50 text-brand-700 rounded-full px-4 py-1.5 text-sm font-medium mb-6">
          <Sparkles className="w-3.5 h-3.5" />
          Terapias Integrativas e Holísticas
        </div>
        <h1 className="font-serif text-5xl md:text-6xl font-semibold text-gray-900 leading-tight mb-6">
          Cuide do seu<br />
          <span className="text-brand-600">bem-estar</span> com<br />
          quem entende
        </h1>
        <p className="text-lg text-gray-500 max-w-xl mx-auto mb-10">
          Agende sessões de terapias integrativas de forma simples e rápida. Reiki, reflexologia, aromaterapia e muito mais.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link to="/register">
            <Button size="lg" className="w-full sm:w-auto">
              Criar minha conta <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
          <Link to="/login">
            <Button size="lg" variant="secondary" className="w-full sm:w-auto">
              Já tenho conta
            </Button>
          </Link>
        </div>
      </section>

      {/* Services */}
      <section className="bg-gray-50 py-20">
        <div className="max-w-5xl mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="font-serif text-3xl font-semibold text-gray-900 mb-3">Nossas Terapias</h2>
            <p className="text-gray-500">Técnicas naturais para o equilíbrio do corpo, mente e espírito</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {services.map(({ icon: Icon, name, desc }) => (
              <div key={name} className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm hover:border-brand-200 hover:shadow-md transition-all">
                <div className="w-10 h-10 bg-brand-50 rounded-xl flex items-center justify-center mb-4">
                  <Icon className="w-5 h-5 text-brand-600" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-1">{name}</h3>
                <p className="text-sm text-gray-500">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section className="py-20">
        <div className="max-w-5xl mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="font-serif text-3xl font-semibold text-gray-900 mb-3">Por que nos escolher?</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {benefits.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="text-center">
                <div className="w-12 h-12 bg-brand-100 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <Icon className="w-6 h-6 text-brand-600" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">{title}</h3>
                <p className="text-sm text-gray-500">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-brand-600 py-16">
        <div className="max-w-5xl mx-auto px-4 text-center">
          <h2 className="font-serif text-3xl font-semibold text-white mb-4">Pronta para se cuidar?</h2>
          <p className="text-brand-200 mb-8">Crie sua conta gratuitamente e agende sua primeira sessão hoje</p>
          <Link to="/register">
            <Button size="lg" className="bg-white text-brand-700 hover:bg-brand-50">
              Começar agora <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 py-8">
        <div className="max-w-5xl mx-auto px-4 text-center text-sm">
          <div className="flex items-center justify-center gap-2 mb-3">
            <Sparkles className="w-4 h-4 text-brand-400" />
            <span className="font-serif text-white">Terapias Integrativas</span>
          </div>
          <p>© {new Date().getFullYear()} Todos os direitos reservados</p>
        </div>
      </footer>
    </div>
  )
}
