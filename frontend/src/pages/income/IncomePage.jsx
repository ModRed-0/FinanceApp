import { useEffect, useState } from 'react'
import { incomeAPI } from '../../api/services'
import { formatCurrency, formatDate, INCOME_CATEGORIES, getCategoryMeta } from '../../utils/helpers'
import { StatCard, EmptyState, LoadingSpinner, ConfirmModal, Modal, PageHeader } from '../../components/common'
import { Plus, Edit2, Trash2, TrendingUp } from 'lucide-react'
import toast from 'react-hot-toast'

const EMPTY_FORM = {
  title: '', amount: '', category: 'SALARY', date: new Date().toISOString().split('T')[0],
  description: '', source: '', isRecurring: false, recurrenceType: ''
}

export default function IncomePage() {
  const [incomes, setIncomes]     = useState([])
  const [loading, setLoading]     = useState(true)
  const [modal, setModal]         = useState(false)
  const [editing, setEditing]     = useState(null)
  const [form, setForm]           = useState(EMPTY_FORM)
  const [deleting, setDeleting]   = useState(null)
  const [saving, setSaving]       = useState(false)

  const load = () => incomeAPI.getAll().then(r => setIncomes(r.data)).finally(() => setLoading(false))
  useEffect(() => { load() }, [])

  const openAdd  = () => { setEditing(null); setForm(EMPTY_FORM); setModal(true) }
  const openEdit = (inc) => { setEditing(inc); setForm({ ...inc, date: inc.date, amount: String(inc.amount) }); setModal(true) }
  const closeModal = () => { setModal(false); setEditing(null) }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const payload = { ...form, amount: parseFloat(form.amount) }
      if (editing) {
        await incomeAPI.update(editing.id, payload)
        toast.success('Income updated')
      } else {
        await incomeAPI.create(payload)
        toast.success('Income added')
      }
      closeModal(); load()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Something went wrong')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    try {
      await incomeAPI.delete(deleting.id)
      toast.success('Income deleted')
      setDeleting(null); load()
    } catch { toast.error('Delete failed') }
  }

  const total = incomes.reduce((s, i) => s + Number(i.amount), 0)
  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }))

  if (loading) return <LoadingSpinner />

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Income"
        subtitle={`${incomes.length} entries · Total: ${formatCurrency(total)}`}
        action={
          <button onClick={openAdd} className="btn-primary flex items-center gap-2">
            <Plus size={16} /> Add Income
          </button>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard title="Total Income" value={formatCurrency(total)} icon={TrendingUp} color="income" />
        <StatCard title="This Month" value={incomes.filter(i => isThisMonth(i.date)).length + ' entries'} icon={TrendingUp} color="primary" />
        <StatCard title="Recurring" value={incomes.filter(i => i.recurring).length + ' sources'} icon={TrendingUp} color="info" />
      </div>

      <div className="card p-0 overflow-hidden">
        {incomes.length === 0 ? (
          <EmptyState icon="💰" title="No income yet" description="Add your first income entry to get started."
            action={<button onClick={openAdd} className="btn-primary">Add Income</button>} />
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-surface-border">
                {['Title', 'Category', 'Date', 'Amount', ''].map(h => (
                  <th key={h} className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {incomes.map(inc => {
                const meta = getCategoryMeta(inc.category, INCOME_CATEGORIES)
                return (
                  <tr key={inc.id} className="table-row">
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-white">{inc.title}</p>
                      {inc.source && <p className="text-xs text-gray-500">{inc.source}</p>}
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="badge badge-income">{meta.icon} {meta.label}</span>
                    </td>
                    <td className="px-5 py-3.5 text-gray-400">{formatDate(inc.date)}</td>
                    <td className="px-5 py-3.5">
                      <span className="amount-income">{formatCurrency(inc.amount)}</span>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-1 justify-end">
                        <button onClick={() => openEdit(inc)} className="btn-ghost p-1.5"><Edit2 size={14} /></button>
                        <button onClick={() => setDeleting(inc)} className="btn-ghost p-1.5 text-red-400"><Trash2 size={14} /></button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Add/Edit Modal */}
      <Modal open={modal} onClose={closeModal} title={editing ? 'Edit Income' : 'Add Income'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label">Title</label>
            <input className="input" placeholder="e.g. Monthly Salary" value={form.title} onChange={set('title')} required />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Amount (₹)</label>
              <input className="input" type="number" min="0" step="0.01" placeholder="0.00" value={form.amount} onChange={set('amount')} required />
            </div>
            <div>
              <label className="label">Date</label>
              <input className="input" type="date" value={form.date} onChange={set('date')} required />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Category</label>
              <select className="select" value={form.category} onChange={set('category')}>
                {INCOME_CATEGORIES.map(c => <option key={c.value} value={c.value}>{c.icon} {c.label}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Source</label>
              <input className="input" placeholder="Company / Client" value={form.source} onChange={set('source')} />
            </div>
          </div>
          <div>
            <label className="label">Description (optional)</label>
            <textarea className="input resize-none" rows={2} placeholder="Additional notes…" value={form.description} onChange={set('description')} />
          </div>
          <div className="flex items-center gap-2">
            <input type="checkbox" id="recurring" checked={form.isRecurring}
              onChange={e => setForm(f => ({ ...f, isRecurring: e.target.checked }))} className="rounded" />
            <label htmlFor="recurring" className="text-sm text-gray-400 cursor-pointer">Recurring income</label>
          </div>
          {form.isRecurring && (
            <div>
              <label className="label">Recurrence</label>
              <select className="select" value={form.recurrenceType} onChange={set('recurrenceType')}>
                <option value="MONTHLY">Monthly</option>
                <option value="WEEKLY">Weekly</option>
                <option value="YEARLY">Yearly</option>
                <option value="DAILY">Daily</option>
              </select>
            </div>
          )}
          <div className="flex gap-3 justify-end pt-2 border-t border-surface-border">
            <button type="button" onClick={closeModal} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary">{saving ? 'Saving…' : editing ? 'Update' : 'Add Income'}</button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        open={!!deleting}
        title="Delete Income"
        message={`Are you sure you want to delete "${deleting?.title}"? This cannot be undone.`}
        onConfirm={handleDelete}
        onCancel={() => setDeleting(null)}
      />
    </div>
  )
}

function isThisMonth(dateStr) {
  const d = new Date(dateStr); const n = new Date()
  return d.getMonth() === n.getMonth() && d.getFullYear() === n.getFullYear()
}
