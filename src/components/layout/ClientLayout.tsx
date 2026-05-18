import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Calendar, User, LogOut, Sparkles, Menu, X } from 'lucide-react'
import { useState } from 'react'
import { useAuth } from '@/context/AuthContext'
import { cn } from '@/utils/cn'

const navItems = [
  { to: '/book',            icon: Sparkles, label: 'Agendar' },
  { to: '/my-appointments', icon: Calendar, label: 'Minhas Consultas' },
  { to: '/profile',         icon: User,     label: 'Perfil' },
]

export function ClientLayout({ children }: { children: React.ReactNode }) {
  const { profile, signOut } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)

  async function handleSignOut() {
    await signOut()
    navigate('/')
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top nav */}
      <header className="bg-white border-b border-gray-100 sticky top-0 z-30">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link to="/book" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-brand-600 rounded-lg flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <span className="font-serif font-semibold text-gray-900 hidden sm:block">Terapias Integrativas</span>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden sm:flex items-center gap-1">
            {navItems.map(({ to, icon: Icon, label }) => (
              <Link
                key={to}
                to={to}
                className={cn(
                  'flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium transition-colors',
                  location.pathname === to
                    ? 'bg-brand-50 text-brand-700'
                    : 'text-gray-600 hover:bg-gray-100',
                )}
              >
                <Icon className="w-4 h-4" />
                {label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <span className="hidden sm:block text-sm text-gray-500">{profile?.full_name?.split(' ')[0]}</span>
            <button onClick={handleSignOut} className="hidden sm:flex items-center gap-1 text-sm text-gray-500 hover:text-red-500 transition-colors">
              <LogOut className="w-4 h-4" />
            </button>
            {/* Mobile menu toggle */}
            <button onClick={() => setMenuOpen(o => !o)} className="sm:hidden p-2 rounded-lg hover:bg-gray-100">
              {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile nav */}
        {menuOpen && (
          <div className="sm:hidden border-t border-gray-100 bg-white px-4 pb-3 flex flex-col gap-1 animate-fade-in">
            {navItems.map(({ to, icon: Icon, label }) => (
              <Link
                key={to}
                to={to}
                onClick={() => setMenuOpen(false)}
                className={cn(
                  'flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors',
                  location.pathname === to ? 'bg-brand-50 text-brand-700' : 'text-gray-600',
                )}
              >
                <Icon className="w-4 h-4" /> {label}
              </Link>
            ))}
            <button onClick={handleSignOut} className="flex items-center gap-2 px-3 py-2.5 text-sm text-red-500">
              <LogOut className="w-4 h-4" /> Sair
            </button>
          </div>
        )}
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8">{children}</main>
    </div>
  )
}
