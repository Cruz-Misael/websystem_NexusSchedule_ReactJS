import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard, Calendar, BarChart3, Users,
  Briefcase, Clock, LogOut, Menu, X, Settings, UserPlus,
  Slash, Bell, HelpCircle, Sparkles, ChevronDown, Search, Command,
} from 'lucide-react'
import { useState, useEffect, useRef } from 'react'
import { useAuth } from '@/context/AuthContext'
import { useBusiness } from '@/context/BusinessContext'
import { cn } from '@/utils/cn'

const mainNavItems = [
  { to: '/admin',                icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/admin/calendar',       icon: Calendar,        label: 'Agenda' },
  { to: '/admin/analytics',      icon: BarChart3,       label: 'Análises' },
  { to: '/admin/clients',        icon: Users,           label: 'Clientes' },
  { to: '/admin/services',       icon: Briefcase,       label: 'Serviços' },
  { to: '/admin/availability',   icon: Clock,           label: 'Disponibilidade' },
  { to: '/admin/team',           icon: UserPlus,        label: 'Equipe' },
]

const staffNavItems = [
  { to: '/admin',               icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/admin/calendar',      icon: Calendar,        label: 'Agenda' },
  { to: '/admin/clients',       icon: Users,           label: 'Clientes' },
  { to: '/admin/services',      icon: Briefcase,       label: 'Serviços' },
  { to: '/admin/availability',  icon: Clock,           label: 'Disponibilidade' },
]

const pageLabels: Record<string, string> = {
  '/admin':                'Dashboard',
  '/admin/calendar':       'Agenda',
  '/admin/analytics':      'Análises',
  '/admin/clients':        'Clientes',
  '/admin/services':       'Serviços',
  '/admin/availability':   'Disponibilidade',
  '/admin/team':           'Equipe',
  '/admin/configuracoes':  'Configurações',
}

const ROLE_LABELS: Record<string, string> = {
  therapist: 'Proprietário',
  staff:     'Profissional',
  client:    'Cliente',
}

function NavLink({
  to, icon: Icon, label, onClick,
}: { to: string; icon: React.ElementType; label: string; onClick?: () => void }) {
  const location = useLocation()
  const isActive = location.pathname === to

  return (
    <Link
      to={to}
      onClick={onClick}
      className={cn(
        'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200',
        isActive
          ? 'bg-brand-800 text-white shadow-md shadow-brand-900/30'
          : 'hover:bg-zinc-900 hover:text-white',
      )}
    >
      <Icon size={18} className={isActive ? 'text-white' : 'text-zinc-400'} />
      <span className="flex-1">{label}</span>
    </Link>
  )
}

export function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, profile, signOut } = useAuth()
  const { business, isOwner } = useBusiness()
  const location = useLocation()
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  const navItems = isOwner ? mainNavItems : staffNavItems
  const businessName = business?.business_name ?? 'Nexus Scheduling'
  const currentPage = pageLabels[location.pathname] ?? 'Painel'
  const initials = (profile?.full_name ?? 'N').split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase()
  const roleLabel = ROLE_LABELS[profile?.role ?? ''] ?? profile?.role ?? ''

  useEffect(() => {
    function onClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false)
      }
    }
    document.addEventListener('mousedown', onClickOutside)
    return () => document.removeEventListener('mousedown', onClickOutside)
  }, [])

  async function handleSignOut() {
    await signOut()
    navigate('/')
  }

  const SidebarContent = ({ onNavigate }: { onNavigate?: () => void }) => (
    <>
      <nav className="flex-1 px-4 py-4 space-y-1 overflow-y-auto">
        <p className="px-2 text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-4">
          Principal
        </p>
        {navItems.map(item => (
          <NavLink key={item.to} {...item} onClick={onNavigate} />
        ))}
      </nav>

      <div className="p-4 border-t border-zinc-800">
        <nav className="space-y-1">
          <Link
            to="/admin/configuracoes"
            onClick={onNavigate}
            className={cn(
              'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200',
              location.pathname === '/admin/configuracoes'
                ? 'bg-brand-800 text-white shadow-md shadow-brand-900/30'
                : 'hover:bg-zinc-900 hover:text-white',
            )}
          >
            <Settings size={18} className={location.pathname === '/admin/configuracoes' ? 'text-white' : 'text-zinc-400'} />
            Configurações
          </Link>
          <button
            onClick={handleSignOut}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-red-400 hover:bg-red-950/30 hover:text-red-300 transition-colors"
          >
            <LogOut size={18} /> Sair
          </button>
        </nav>

        <div className="mt-4 flex items-center gap-3 px-2 py-2 rounded-lg bg-zinc-900/50">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-brand-600 to-brand-900 flex items-center justify-center text-xs text-white font-bold shrink-0">
            {initials}
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-xs font-medium text-white truncate">{profile?.full_name}</span>
            <span className="text-[10px] text-zinc-500 truncate">{roleLabel}</span>
          </div>
        </div>
      </div>
    </>
  )

  return (
    <div className="min-h-screen bg-zinc-100 flex">
      {/* Sidebar desktop */}
      <aside className="fixed top-0 left-0 w-64 h-screen bg-zinc-950 text-zinc-400 border-r border-zinc-800 flex flex-col transition-all duration-300 z-20 hidden lg:flex">
        <div className="p-6 flex items-center gap-3 text-white">
          <div className="bg-brand-700 p-2 rounded-lg shadow-lg shadow-brand-900/40 shrink-0">
            <Calendar size={24} className="text-white" />
          </div>
          <span className="text-xl font-bold tracking-tight">Nexus Scheduling</span>
        </div>
        <SidebarContent />
      </aside>

      {/* Mobile header */}
      <header className="lg:hidden fixed top-0 left-0 right-0 z-30 bg-zinc-950 border-b border-zinc-800 h-14 flex items-center justify-between px-4">
        <button onClick={() => setSidebarOpen(true)} className="p-2 rounded-lg hover:bg-zinc-900 text-zinc-400">
          <Menu size={20} />
        </button>
        <span className="text-white font-bold text-sm">Nexus Scheduling</span>
        <div className="w-9" />
      </header>

      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div className="lg:hidden fixed inset-0 z-40">
          <div className="absolute inset-0 bg-black/50" onClick={() => setSidebarOpen(false)} />
          <aside className="absolute left-0 top-0 bottom-0 w-64 bg-zinc-950 border-r border-zinc-800 flex flex-col animate-slide-up">
            <div className="p-4 flex items-center justify-between border-b border-zinc-800">
              <div className="flex items-center gap-3">
                <div className="bg-brand-700 p-1.5 rounded-lg shrink-0">
                  <Calendar size={18} className="text-white" />
                </div>
                <span className="text-white font-bold text-sm">Nexus Scheduling</span>
              </div>
              <button onClick={() => setSidebarOpen(false)} className="p-1.5 rounded-lg hover:bg-zinc-900 text-zinc-400 shrink-0">
                <X size={16} />
              </button>
            </div>
            <SidebarContent onNavigate={() => setSidebarOpen(false)} />
          </aside>
        </div>
      )}

      {/* Main content */}
      <div className="lg:ml-64 flex-1 flex flex-col min-h-screen">
        {/* Topbar */}
        <header className="h-14 bg-white/80 backdrop-blur-md border-b border-zinc-200 sticky top-0 z-10 flex items-center justify-between px-4 mt-14 lg:mt-0">

          {/* Esquerda: Breadcrumb */}
          <div className="flex items-center gap-4">
            <nav className="hidden md:flex items-center gap-2 text-sm text-zinc-500">
              <span className="hover:text-zinc-900 cursor-pointer transition-colors">{businessName}</span>
              <Slash size={12} className="text-zinc-300" />
              <span className="font-medium text-zinc-900 bg-zinc-100 px-2 py-0.5 rounded-md">{currentPage}</span>
            </nav>
          </div>

          {/* Centro: Busca */}
          <div className="flex-1 max-w-md mx-4 hidden md:block">
            <div className="relative group">
              <Search
                size={14}
                className="absolute left-2.5 top-1/2 -translate-y-1/2 text-zinc-400 group-focus-within:text-brand-600 transition-colors"
              />
              <input
                type="text"
                placeholder="Buscar..."
                className="w-full bg-zinc-50 border border-zinc-200 text-zinc-800 text-sm rounded-lg pl-9 pr-12 py-1.5 outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-600 transition-all placeholder:text-zinc-400"
              />
              <div className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none">
                <kbd className="bg-white border border-zinc-200 rounded px-1.5 py-0.5 text-[10px] font-medium text-zinc-500 flex items-center gap-0.5 shadow-sm">
                  <Command size={10} /> K
                </kbd>
              </div>
            </div>
          </div>

          {/* Direita: Ações + Perfil */}
          <div className="flex items-center gap-3">
            {/* Upgrade */}
            <button className="hidden sm:flex items-center gap-2 bg-brand-700 hover:bg-brand-800 text-white px-3 py-1.5 rounded-full text-xs font-medium transition-all shadow-sm hover:shadow-md hover:-translate-y-0.5">
              <Sparkles size={12} fill="currentColor" className="opacity-90" />
              <span>Upgrade</span>
            </button>

            <div className="h-6 w-px bg-zinc-200 hidden sm:block mx-1" />

            {/* Ícones de ação */}
            <div className="flex items-center gap-1">
              <button className="p-2 text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100 rounded-md transition-colors relative">
                <Bell size={18} />
                <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white" />
              </button>
              <button className="p-2 text-zinc-400 hover:text-brand-700 hover:bg-brand-50 rounded-md transition-colors hidden sm:flex items-center">
                <HelpCircle size={18} />
              </button>
              <button
                onClick={() => navigate('/admin/configuracoes')}
                className={cn(
                  'p-2 rounded-md transition-colors hidden sm:block',
                  location.pathname === '/admin/configuracoes'
                    ? 'text-brand-700 bg-brand-50'
                    : 'text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100',
                )}
              >
                <Settings size={18} />
              </button>
            </div>

            {/* Perfil com dropdown */}
            <div className="pl-2 border-l border-zinc-200 ml-1 relative" ref={dropdownRef}>
              <button
                onClick={() => setDropdownOpen(o => !o)}
                className="flex items-center gap-2 p-1 hover:bg-zinc-50 rounded-lg transition-colors border border-transparent hover:border-zinc-200 group"
              >
                <div className="w-8 h-8 bg-gradient-to-br from-brand-600 to-brand-900 rounded-md flex items-center justify-center text-white font-bold text-xs shadow-sm group-hover:shadow-md transition-all">
                  {initials}
                </div>
                <div className="text-left hidden lg:block">
                  <p className="text-xs font-semibold text-zinc-800 leading-none">{profile?.full_name?.split(' ')[0]}</p>
                  <p className="text-[10px] text-zinc-500 leading-none mt-1">{roleLabel}</p>
                </div>
                <ChevronDown
                  size={14}
                  className={cn('text-zinc-400 hidden lg:block transition-transform duration-200', dropdownOpen && 'rotate-180')}
                />
              </button>

              {dropdownOpen && (
                <div className="absolute right-0 top-full mt-2 w-56 bg-white rounded-xl border border-zinc-200 shadow-lg overflow-hidden z-50">
                  <div className="px-4 py-3 border-b border-zinc-100">
                    <p className="text-xs font-semibold text-zinc-900 truncate">{profile?.full_name}</p>
                    <p className="text-[11px] text-zinc-400 truncate mt-0.5">{user?.email ?? ''}</p>
                    <span className="inline-block mt-1.5 text-[9px] font-black uppercase tracking-wider px-2 py-0.5 bg-brand-50 text-brand-700 rounded-full">
                      {roleLabel}
                    </span>
                  </div>
                  <div className="py-1">
                    <button
                      onClick={() => { navigate('/admin/configuracoes'); setDropdownOpen(false) }}
                      className="w-full flex items-center gap-2.5 px-4 py-2 text-xs text-zinc-700 hover:bg-zinc-50 transition-colors"
                    >
                      <Settings size={14} className="text-zinc-400" />
                      Configurações
                    </button>
                    <button
                      onClick={handleSignOut}
                      className="w-full flex items-center gap-2.5 px-4 py-2 text-xs text-red-500 hover:bg-red-50 transition-colors"
                    >
                      <LogOut size={14} />
                      Sair da conta
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 p-6 overflow-y-auto">{children}</main>
      </div>
    </div>
  )
}
