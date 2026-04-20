import { useEffect, useState } from 'react'
import { expenseAPI } from '../../api/services'
import { formatCurrency, formatDate, EXPENSE_CATEGORIES, getCategoryMeta } from '../../utils/helpers'
import { StatCard, EmptyState, LoadingSpinner, ConfirmModal, Modal, PageHeader } from '../../components/common'
import { Plus, Edit2, Trash2, TrendingDown } from 'lucide-react'
import toast from 'react-hot-toast'

const EMPTY = {
  title: '', amount: '', category: 'FOOD', date: new Date().toISOString().split('T')[0],
  description: '', paymentMethod: '', isRecurring: false, recurrenceType: 'MONTHLY',
  isSplit: false, splitWith: '', splitAmount: ''
}

export default function ExpensePage() {
  const [expenses, setExpenses] = useState([])
  const [loading, setLoading]   = useState(true)
  const [modal, setModal]       = useState(false)
  const [editing, setEditing]   = useState(null)
  const [form, setForm]         = useState(EMPTY)
  const [deleting, setDeleting] = useState(null)
  const [saving, setSaving]     = useState(false)
  const [filter, setFilter]     = useState('ALL')

  const load = () => expenseAPI.getAll().then(r => setExpenses(r.data)).finally(() => setLoading(false))
  useEffect(() => { load() }, [])

  const openAdd  = () => { setEditing(null); setForm(EMPTY); setModal(true) }
  const openEdit = (exp) => { setEditing(exp); setForm({ ...exp, amount: String(exp.amount), splitAmount: String(exp.splitAmount || '') }); setModal(true) }
  const closeModal = () => { setModal(false); setEditing(null) }

  const handleSubmit = async (e) => {
    e.preventDefault(); setSaving(true)
    try {
      const payload = { ...form, amount: parseFloat(form.amount), splitAmount: form.splitAmount ? parseFloat(form.splitAmount) : null }
      editing ? await expenseAPI.update(editing.id, payload) : await expenseAPI.create(payload)
      toast.success(editing ? 'Expense updated' : 'Expense added')
      closeModal(); load()
    } catch (err) { toast.error(err.response?.data?.message || 'Something went wrong') }
    finally { setSaving(false) }
  }

  const handleDelete = async () => {
    try { await expenseAPI.delete(deleting.id); toast.success('Deleted'); setDeleting(null); load() }
    catch { toast.error('Delete failed') }
  }

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }))
  const total = expenses.reduce((s, e) => s + Number(e.amount), 0)
  const filtered = filter === 'ALL' ? expenses : expenses.filter(e => e.category === filter)

  if (loading) return <LoadingSpinner />

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Expenses"
        subtitle={`${expenses.length} entries · Total: ${formatCurrency(total)}`}
        action={<button onClick={openAdd} className="btn-primary flex items-center gap-2"><Plus size={16} />Add Expense</button>}
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard title="Total Expenses" value={formatCurrency(total)} icon={TrendingDown} color="expense" />
        <StatCard title="This Month" value={expenses.filter(e => isThisMonth(e.date)).length + ' entries'} icon={TrendingDown} color="warning" />
        <StatCard title="Recurring" value={expenses.filter(e => e.recurring).length} icon={TrendingDown} color="info" />
      </div>

      {/* Category filter */}
      <div className="flex gap-2 flex-wrap">
        <button onClick={() => setFilter('ALL')} className={filter === 'ALL' ? 'btn-primary py-1.5 px-3 text-xs' : 'btn-secondary py-1.5 px-3 text-xs'}>
          All
        </button>
        {EXPENSE_CATEGORIES.map(c => (
          <button key={c.value} onClick={() => setFilter(c.value)}
            className={filter === c.value ? 'btn-primary py-1.5 px-3 text-xs' : 'btn-secondary py-1.5 px-3 text-xs'}>
            {c.icon} {c.label}
          </button>
        ))}
      </div>

      <div className="card p-0 overflow-hidden">
        {filtered.length === 0 ? (
          <EmptyState icon="💸" title="No expenses yet" description="Track your spending to understand where your money goes."
            action={<button onClick={openAdd} className="btn-primary">Add Expense</button>} />
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-surface-border">
                {['Title', 'Category', 'Date', 'Payment', 'Amount', ''].map(h => (
                  <th key={h} className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map(exp => {
                const meta = getCategoryMeta(exp.category, EXPENSE_CATEGORIES)
                return (
                  <tr key={exp.id} className="table-row">
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-white">{exp.title}</p>
                      {exp.split && <span className="badge badge-info text-xs mt-0.5">Split w/ {exp.splitWith}</span>}
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="badge badge-expense">{meta.icon} {meta.label}</span>
                    </td>
                    <td className="px-5 py-3.5 text-gray-400">{formatDate(exp.date)}</td>
                    <td className="px-5 py-3.5 text-gray-500 text-xs">{exp.paymentMethod || '—'}</td>
                    <td className="px-5 py-3.5"><span className="amount-expense">{formatCurrency(exp.amount)}</span></td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-1 justify-end">
                        <button onClick={() => openEdit(exp)} className="btn-ghost p-1.5"><Edit2 size={14} /></button>
                        <button onClick={() => setDeleting(exp)} className="btn-ghost p-1.5 text-red-400"><Trash2 size={14} /></button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </div>

      <Modal open={modal} onClose={closeModal} title={editing ? 'Edit Expense' : 'Add Expense'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label">Title</label>
            <input className="input" placeholder="e.g. Groceries" value={form.title} onChange={set('title')} required />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Amount (₹)</label>
              <input className="input" type="number" min="0" step="0.01" value={form.amount} onChange={set('amount')} required />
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
                {EXPENSE_CATEGORIES.map(c => <option key={c.value} value={c.value}>{c.icon} {c.label}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Payment Method</label>
              <select className="select" value={form.paymentMethod} onChange={set('paymentMethod')}>
                <option value="">Select</option>
                {['Cash','UPI','Credit Card','Debit Card','Net Banking'].map(m => <option key={m}>{m}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="label">Description</label>
            <textarea className="input resize-none" rows={2} value={form.description} onChange={set('description')} />
          </div>
          <div className="flex gap-4">
            <label className="flex items-center gap-2 text-sm text-gray-400 cursor-pointer">
              <input type="checkbox" checked={form.isRecurring} onChange={e => setForm(f => ({ ...f, isRecurring: e.target.checked }))} />
              Recurring
            </label>
            <label className="flex items-center gap-2 text-sm text-gray-400 cursor-pointer">
              <input type="checkbox" checked={form.isSplit} onChange={e => setForm(f => ({ ...f, isSplit: e.target.checked }))} />
              Split expense
            </label>
          </div>
          {form.isSplit && (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">Split With</label>
                <input className="input" placeholder="Person name" value={form.splitWith} onChange={set('splitWith')} />
              </div>
              <div>
                <label className="label">Their Share (₹)</label>
                <input className="input" type="number" value={form.splitAmount} onChange={set('splitAmount')} />
              </div>
            </div>
          )}
          <div className="flex gap-3 justify-end pt-2 border-t border-surface-border">
            <button type="button" onClick={closeModal} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary">{saving ? 'Saving…' : editing ? 'Update' : 'Add Expense'}</button>
          </div>
        </form>
      </Modal>

      <ConfirmModal open={!!deleting} title="Delete Expense" message={`Delete "${deleting?.title}"?`}
        onConfirm={handleDelete} onCancel={() => setDeleting(null)} />
    </div>
  )
}

function isThisMonth(dateStr) {
  const d = new Date(dateStr); const n = new Date()
  return d.getMonth() === n.getMonth() && d.getFullYear() === n.getFullYear()
}
