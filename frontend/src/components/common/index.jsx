// StatCard, EmptyState, LoadingSpinner, ConfirmModal, PageHeader
import { AlertTriangle, X } from 'lucide-react'
import clsx from 'clsx'

// ─── StatCard ────────────────────────────────────────────────────────────────
export function StatCard({ title, value, sub, icon: Icon, color = 'primary', trend, style }) {
  const colors = {
    primary: 'bg-primary-500/10 text-primary-400',
    income:  'bg-emerald-500/10 text-emerald-400',
    expense: 'bg-red-500/10 text-red-400',
    warning: 'bg-amber-500/10 text-amber-400',
    info:    'bg-blue-500/10 text-blue-400',
  }
  return (
    <div className="stat-card" style={style}>
      <div className="flex items-start justify-between">
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">{title}</p>
        {Icon && (
          <span className={clsx('p-2 rounded-lg', colors[color])}>
            <Icon size={16} />
          </span>
        )}
      </div>
      <div>
        <p className="text-2xl font-display font-bold text-white">{value}</p>
        {sub && <p className="text-xs text-gray-500 mt-0.5">{sub}</p>}
      </div>
      {trend !== undefined && (
        <p className={clsx('text-xs font-medium', trend >= 0 ? 'text-emerald-400' : 'text-red-400')}>
          {trend >= 0 ? '↑' : '↓'} {Math.abs(trend).toFixed(1)}% vs last month
        </p>
      )}
    </div>
  )
}

// ─── EmptyState ──────────────────────────────────────────────────────────────
export function EmptyState({ icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
      <div className="text-4xl mb-4">{icon || '📊'}</div>
      <h3 className="text-lg font-semibold text-white mb-1">{title}</h3>
      {description && <p className="text-sm text-gray-500 mb-6 max-w-xs">{description}</p>}
      {action}
    </div>
  )
}

// ─── LoadingSpinner ──────────────────────────────────────────────────────────
export function LoadingSpinner({ size = 'md' }) {
  const s = { sm: 'w-4 h-4', md: 'w-8 h-8', lg: 'w-12 h-12' }[size]
  return (
    <div className="flex items-center justify-center py-12">
      <div className={clsx(s, 'border-2 border-surface-border border-t-primary-500 rounded-full animate-spin')} />
    </div>
  )
}

// ─── ConfirmModal ────────────────────────────────────────────────────────────
export function ConfirmModal({ open, title, message, onConfirm, onCancel, danger = true }) {
  if (!open) return null
  return (
    <div className="modal-overlay" onClick={onCancel}>
      <div className="modal p-6 max-w-sm" onClick={e => e.stopPropagation()}>
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 bg-red-500/15 rounded-full flex items-center justify-center">
            <AlertTriangle size={18} className="text-red-400" />
          </div>
          <h3 className="font-semibold text-white">{title}</h3>
        </div>
        <p className="text-sm text-gray-400 mb-6">{message}</p>
        <div className="flex gap-3 justify-end">
          <button onClick={onCancel} className="btn-secondary">Cancel</button>
          <button onClick={onConfirm} className={danger ? 'btn-danger px-5 py-2.5' : 'btn-primary'}>
            Confirm
          </button>
        </div>
      </div>
    </div>
  )
}

// ─── PageHeader ──────────────────────────────────────────────────────────────
export function PageHeader({ title, subtitle, action }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
      <div>
        <h2 className="text-xl font-display font-bold text-white">{title}</h2>
        {subtitle && <p className="text-sm text-gray-500 mt-0.5">{subtitle}</p>}
      </div>
      {action}
    </div>
  )
}

// ─── Modal wrapper ───────────────────────────────────────────────────────────
export function Modal({ open, onClose, title, children, size = 'md' }) {
  if (!open) return null
  const widths = { sm: 'max-w-sm', md: 'max-w-lg', lg: 'max-w-2xl' }
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className={clsx('modal', widths[size])} onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between p-6 border-b border-surface-border">
          <h3 className="font-display font-semibold text-white">{title}</h3>
          <button onClick={onClose} className="btn-ghost p-1.5"><X size={16} /></button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  )
}

// ─── ProgressBar ─────────────────────────────────────────────────────────────
export function ProgressBar({ value, max, color, showLabel = false }) {
  const pct = max > 0 ? Math.min((value / max) * 100, 100) : 0
  const barColor = color || (pct > 100 ? '#ef4444' : pct > 80 ? '#f59e0b' : '#6366f1')
  return (
    <div>
      <div className="progress-bar">
        <div
          className="progress-fill"
          style={{ width: `${pct}%`, backgroundColor: barColor }}
        />
      </div>
      {showLabel && (
        <p className="text-xs text-gray-500 mt-1">{pct.toFixed(0)}% used</p>
      )}
    </div>
  )
}
