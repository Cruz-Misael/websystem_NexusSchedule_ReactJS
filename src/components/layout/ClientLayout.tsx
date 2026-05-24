import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Calendar, User, LogOut, Menu, X, Slash } from 'lucide-react'
import { useState } from 'react'
import { useAuth } from '@/context/AuthContext'
import { useBusiness } from '@/context/BusinessContext'
import { cn } from '@/utils/cn'

const navItems = [
  { to: '/book',            icon: Calendar, label: 'Agendar' },
  { to: '/my-appointments', icon: Calendar, label: 'Meus Agendamentos' },
  { to: '/profile',         icon: User,     label: 'Perfil' },
]

const pageLabels: Record<string, string> = {
  '/book':            'Agendar',
  '/my-appointments': 'Meus Agendamentos',
  '/profile':         'Perfil',
}

export function ClientLayout({ children }: { children: React.ReactNode }) {
  const { profile, signOut } = useAuth()
  const { business } = useBusiness()
  const location = useLocation()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)

  const businessName = business?.business_name ?? 'Nexus Scheduling'
  const currentPage = pageLabels[location.pathname] ?? ''
  const initials = (profile?.full_name ?? 'C').split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase()

  async function handleSignOut() {
    await signOut()
    navigate('/')
  }

  return (
    <div className="min-h-screen bg-zinc-100">
      <header className="bg-white/80 backdrop-blur-md border-b border-zinc-200 sticky top-0 z-30">
        <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between">

          {/* Logo + Breadcrumb */}
          <div className="flex items-center gap-3">
            <Link to="/book" className="flex items-center gap-2.5 shrink-0">
              <div className="w-7 h-7 bg-brand-700 rounded-lg flex items-center justify-center shadow-sm">
                <Calendar className="w-3.5 h-3.5 text-white" />
              </div>
              <span className="font-bold text-zinc-900 text-sm hidden sm:block tracking-tight">{businessName}</span>
            </Link>
            {currentPage && (
              <nav className="hidden md:flex items-center gap-2 text-sm text-zinc-500">
                <Slash className="w-3 h-3 text-zinc-300" />
                <span className="font-medium text-zinc-900 bg-zinc-100 px-2 py-0.5 rounded-md text-xs">{currentPage}</span>
              </nav>
            )}
          </div>

          {/* Desktop nav */}
          <nav className="hidden sm:flex items-center gap-1">
            {navItems.map(({ to, icon: Icon, label }) => (
              <Link
                key={to}
                to={to}
                className={cn(
                  'flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-colors uppercase tracking-wide',
                  location.pathname === to
                    ? 'bg-brand-50 text-brand-700'
                    : 'text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900',
                )}
              >
                <Icon className="w-3.5 h-3.5" />
                {label}
              </Link>
            ))}
          </nav>

          {/* Right: user + logout */}
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2 border-l border-zinc-200 pl-3">
              <div className="w-7 h-7 rounded-full bg-gradient-to-br from-brand-600 to-brand-900 flex items-center justify-center text-[10px] text-white font-bold">
                {initials}
              </div>
              <span className="text-xs font-medium text-zinc-700">{profile?.full_name?.split(' ')[0]}</span>
              <button
                onClick={handleSignOut}
                className="p-1.5 text-zinc-400 hover:text-red-500 hover:bg-red-50 rounded-md transition-colors"
                title="Sair"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
            <button onClick={() => setMenuOpen(o => !o)} className="sm:hidden p-2 rounded-lg hover:bg-zinc-100 text-zinc-600">
              {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile nav */}
        {menuOpen && (
          <div className="sm:hidden border-t border-zinc-100 bg-white px-4 pb-3 flex flex-col gap-1 animate-fade-in">
            {navItems.map(({ to, icon: Icon, label }) => (
              <Link
                key={to}
                to={to}
                onClick={() => setMenuOpen(false)}
                className={cn(
                  'flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors',
                  location.pathname === to ? 'bg-brand-50 text-brand-700' : 'text-zinc-600 hover:bg-zinc-50',
                )}
              >
                <Icon className="w-4 h-4" /> {label}
              </Link>
            ))}
            <button onClick={handleSignOut} className="flex items-center gap-2 px-3 py-2.5 text-sm text-red-500 hover:bg-red-50 rounded-xl">
              <LogOut className="w-4 h-4" /> Sair
            </button>
          </div>
        )}
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8">{children}</main>
    </div>
  )
}
