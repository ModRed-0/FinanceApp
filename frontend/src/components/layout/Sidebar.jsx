import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import {
  LayoutDashboard, TrendingUp, TrendingDown, PiggyBank,
  Target, Bell, BarChart3, User, LogOut, Wallet, X
} from 'lucide-react'
import clsx from 'clsx'

const nav = [
  { to: '/dashboard',  icon: LayoutDashboard, label: 'Dashboard'     },
  { to: '/income',     icon: TrendingUp,      label: 'Income'        },
  { to: '/expenses',   icon: TrendingDown,    label: 'Expenses'      },
  { to: '/budgets',    icon: Wallet,          label: 'Budgets'       },
  { to: '/savings',    icon: Target,          label: 'Savings Goals' },
  { to: '/bills',      icon: Bell,            label: 'Bill Reminders'},
  { to: '/analytics',  icon: BarChart3,       label: 'Analytics'     },
  { to: '/profile',    icon: User,            label: 'Profile'       },
]

export default function Sidebar({ open, onClose }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => { logout(); navigate('/login') }

  return (
    <>
      {/* Mobile overlay */}
      {open && (
        <div className="fixed inset-0 bg-black/60 z-30 lg:hidden" onClick={onClose} />
      )}

      <aside className={clsx(
        'fixed top-0 left-0 h-full w-64 bg-surface-card border-r border-surface-border z-40',
        'flex flex-col transition-transform duration-300',
        'lg:translate-x-0',
        open ? 'translate-x-0' : '-translate-x-full'
      )}>
        {/* Logo */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-surface-border">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center shadow-glow">
              <PiggyBank size={16} className="text-white" />
            </div>
            <span className="font-display font-700 text-lg text-white tracking-tight">FinanceIQ</span>
          </div>
          <button onClick={onClose} className="btn-ghost lg:hidden p-1.5">
            <X size={16} />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
          {nav.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              onClick={onClose}
              className={({ isActive }) => clsx('sidebar-link', isActive && 'active')}
            >
              <Icon size={17} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        {/* User info */}
        <div className="p-4 border-t border-surface-border">
          <div className="flex items-center gap-3 px-2 mb-3">
            <div className="w-9 h-9 bg-primary-600/30 border border-primary-500/40 rounded-full flex items-center justify-center text-sm font-bold text-primary-400">
              {user?.firstName?.[0]}{user?.lastName?.[0]}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-white truncate">{user?.firstName} {user?.lastName}</p>
              <p className="text-xs text-gray-500 truncate">{user?.email}</p>
            </div>
          </div>
          <button onClick={handleLogout} className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-red-400 hover:bg-red-500/10 transition-colors">
            <LogOut size={15} />
            Sign out
          </button>
        </div>
      </aside>
    </>
  )
}
