import { useEffect, useState } from 'react'
import { budgetAPI } from '../../api/services'
import { formatCurrency, EXPENSE_CATEGORIES, getCategoryMeta, getCurrentMonthYear, MONTHS } from '../../utils/helpers'
import { StatCard, EmptyState, LoadingSpinner, ConfirmModal, Modal, PageHeader, ProgressBar } from '../../components/common'
import { Plus, Edit2, Trash2, Wallet, AlertTriangle } from 'lucide-react'
import toast from 'react-hot-toast'
import clsx from 'clsx'

const EMPTY = { category: 'FOOD', limitAmount: '', month: new Date().getMonth() + 1, year: new Date().getFullYear(), alertThreshold: 80 }

export default function BudgetPage() {
  const [budgets, setBudgets]   = useState([])
  const [loading, setLoading]   = useState(true)
  const [modal, setModal]       = useState(false)
  const [editing, setEditing]   = useState(null)
  const [form, setForm]         = useState(EMPTY)
  const [deleting, setDeleting] = useState(null)
  const [saving, setSaving]     = useState(false)
  const { month, year } = getCurrentMonthYear()
  const [selMonth, setSelMonth] = useState(month)
  const [selYear, setSelYear]   = useState(year)

  const load = () => budgetAPI.getMonth(selMonth, selYear).then(r => setBudgets(r.data)).finally(() => setLoading(false))
  useEffect(() => { load() }, [selMonth, selYear])

  const openAdd  = () => { setEditing(null); setForm({ ...EMPTY, month: selMonth, year: selYear }); setModal(true) }
  const openEdit = (b) => { setEditing(b); setForm({ ...b, limitAmount: String(b.limitAmount) }); setModal(true) }
  const closeModal = () => { setModal(false); setEditing(null) }

  const handleSubmit = async (e) => {
    e.preventDefault(); setSaving(true)
    try {
      const payload = { ...form, limitAmount: parseFloat(form.limitAmount), alertThreshold: Number(form.alertThreshold) }
      editing ? await budgetAPI.update(editing.id, payload) : await budgetAPI.create(payload)
      toast.success(editing ? 'Budget updated' : 'Budget created')
      closeModal(); load()
    } catch (err) { toast.error(err.response?.data?.message || 'Error saving budget') }
    finally { setSaving(false) }
  }

  const handleDelete = async () => {
    try { await budgetAPI.delete(deleting.id); toast.success('Budget deleted'); setDeleting(null); load() }
    catch { toast.error('Delete failed') }
  }

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }))
  const exceeded = budgets.filter(b => b.exceeded).length
  const totalLimit = budgets.reduce((s, b) => s + Number(b.limitAmount), 0)
  const totalSpent = budgets.reduce((s, b) => s + Number(b.spentAmount), 0)

  if (loading) return <LoadingSpinner />

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Budgets"
        subtitle="Set spending limits per category"
        action={<button onClick={openAdd} className="btn-primary flex items-center gap-2"><Plus size={16} />Create Budget</button>}
      />

      {/* Month selector */}
      <div className="flex gap-3">
        <select className="select w-40" value={selMonth} onChange={e => setSelMonth(Number(e.target.value))}>
          {MONTHS.map((m, i) => <option key={i} value={i + 1}>{m}</option>)}
        </select>
        <select className="select w-28" value={selYear} onChange={e => setSelYear(Number(e.target.value))}>
          {[2023,2024,2025,2026].map(y => <option key={y}>{y}</option>)}
        </select>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard title="Total Budget" value={formatCurrency(totalLimit)} icon={Wallet} color="primary" />
        <StatCard title="Total Spent"  value={formatCurrency(totalSpent)} icon={Wallet} color={totalSpent > totalLimit ? 'expense' : 'income'} />
        <StatCard title="Exceeded"     value={`${exceeded} categories`}   icon={AlertTriangle} color={exceeded > 0 ? 'expense' : 'income'} />
      </div>

      {budgets.length === 0 ? (
        <div className="card">
          <EmptyState icon="💼" title="No budgets for this month"
            description="Set spending limits to stay on track."
            action={<button onClick={openAdd} className="btn-primary">Create Budget</button>} />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {budgets.map(b => {
            const meta = getCategoryMeta(b.category, EXPENSE_CATEGORIES)
            const pct  = Math.min(b.percentageUsed, 100)
            const barColor = b.exceeded ? '#ef4444' : b.nearLimit ? '#f59e0b' : '#6366f1'
            return (
              <div key={b.id} className={clsx('card group', b.exceeded && 'border-red-500/30', b.nearLimit && !b.exceeded && 'border-amber-500/20')}>
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <span className="text-xl">{meta.icon}</span>
                    <div>
                      <p className="font-semibold text-white text-sm">{meta.label}</p>
                      <p className="text-xs text-gray-500">{MONTHS[b.month - 1]} {b.year}</p>
                    </div>
                  </div>
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => openEdit(b)} className="btn-ghost p-1.5"><Edit2 size={13} /></button>
                    <button onClick={() => setDeleting(b)} className="btn-ghost p-1.5 text-red-400"><Trash2 size={13} /></button>
                  </div>
                </div>

                {(b.exceeded || b.nearLimit) && (
                  <div className={clsx('flex items-center gap-1.5 text-xs font-medium mb-3 px-2.5 py-1.5 rounded-lg',
                    b.exceeded ? 'bg-red-500/10 text-red-400' : 'bg-amber-500/10 text-amber-400')}>
                    <AlertTriangle size={12} />
                    {b.exceeded ? 'Budget exceeded!' : `Near limit (${b.percentageUsed.toFixed(0)}% used)`}
                  </div>
                )}

                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">Spent</span>
                    <span className="font-mono font-semibold" style={{ color: barColor }}>{formatCurrency(b.spentAmount)}</span>
                  </div>
                  <ProgressBar value={b.spentAmount} max={b.limitAmount} color={barColor} />
                  <div className="flex justify-between text-xs text-gray-500">
                    <span>{pct.toFixed(0)}% used</span>
                    <span>Limit: {formatCurrency(b.limitAmount)}</span>
                  </div>
                </div>

                <div className="mt-3 pt-3 border-t border-surface-border flex justify-between text-xs">
                  <span className="text-gray-500">Remaining</span>
                  <span className={clsx('font-mono font-semibold', b.exceeded ? 'text-red-400' : 'text-emerald-400')}>
                    {b.exceeded ? '-' : ''}{formatCurrency(Math.abs(b.remainingAmount))}
                  </span>
                </div>
              </div>
            )
          })}
        </div>
      )}

      <Modal open={modal} onClose={closeModal} title={editing ? 'Edit Budget' : 'Create Budget'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label">Category</label>
            <select className="select" value={form.category} onChange={set('category')} disabled={!!editing}>
              {EXPENSE_CATEGORIES.map(c => <option key={c.value} value={c.value}>{c.icon} {c.label}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Spending Limit (₹)</label>
              <input className="input" type="number" min="1" step="0.01" value={form.limitAmount} onChange={set('limitAmount')} required />
            </div>
            <div>
              <label className="label">Alert at (%)</label>
              <input className="input" type="number" min="1" max="100" value={form.alertThreshold} onChange={set('alertThreshold')} />
            </div>
          </div>
          {!editing && (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">Month</label>
                <select className="select" value={form.month} onChange={set('month')}>
                  {MONTHS.map((m, i) => <option key={i} value={i + 1}>{m}</option>)}
                </select>
              </div>
              <div>
                <label className="label">Year</label>
                <select className="select" value={form.year} onChange={set('year')}>
                  {[2024,2025,2026].map(y => <option key={y}>{y}</option>)}
                </select>
              </div>
            </div>
          )}
          <div className="flex gap-3 justify-end pt-2 border-t border-surface-border">
            <button type="button" onClick={closeModal} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary">{saving ? 'Saving…' : editing ? 'Update' : 'Create'}</button>
          </div>
        </form>
      </Modal>

      <ConfirmModal open={!!deleting} title="Delete Budget" message={`Delete budget for "${getCategoryMeta(deleting?.category, EXPENSE_CATEGORIES).label}"?`}
        onConfirm={handleDelete} onCancel={() => setDeleting(null)} />
    </div>
  )
}
