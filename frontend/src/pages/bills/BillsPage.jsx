import { useEffect, useState } from 'react'
import { billsAPI } from '../../api/services'
import { formatCurrency, formatDate, BILL_CATEGORIES, getCategoryMeta } from '../../utils/helpers'
import { StatCard, EmptyState, LoadingSpinner, ConfirmModal, Modal, PageHeader } from '../../components/common'
import { Plus, Edit2, Trash2, Bell, CheckCircle, Clock, AlertCircle } from 'lucide-react'
import toast from 'react-hot-toast'
import clsx from 'clsx'

const EMPTY = { title: '', amount: '', dueDate: '', category: 'OTHER', isRecurring: false, recurrenceType: 'MONTHLY', notes: '' }

export default function BillsPage() {
  const [bills, setBills]       = useState([])
  const [loading, setLoading]   = useState(true)
  const [modal, setModal]       = useState(false)
  const [editing, setEditing]   = useState(null)
  const [form, setForm]         = useState(EMPTY)
  const [deleting, setDeleting] = useState(null)
  const [saving, setSaving]     = useState(false)
  const [filter, setFilter]     = useState('ALL')

  const load = () => billsAPI.getAll().then(r => setBills(r.data)).finally(() => setLoading(false))
  useEffect(() => { load() }, [])

  const openAdd  = () => { setEditing(null); setForm(EMPTY); setModal(true) }
  const openEdit = (b) => { setEditing(b); setForm({ ...b, amount: String(b.amount) }); setModal(true) }
  const closeModal = () => { setModal(false); setEditing(null) }

  const handleSubmit = async (e) => {
    e.preventDefault(); setSaving(true)
    try {
      const payload = { ...form, amount: parseFloat(form.amount) }
      editing ? await billsAPI.update(editing.id, payload) : await billsAPI.create(payload)
      toast.success(editing ? 'Bill updated' : 'Bill reminder created')
      closeModal(); load()
    } catch (err) { toast.error(err.response?.data?.message || 'Error') }
    finally { setSaving(false) }
  }

  const handlePay = async (bill) => {
    try { await billsAPI.markPaid(bill.id); toast.success('Marked as paid ✓'); load() }
    catch { toast.error('Failed to update') }
  }

  const handleDelete = async () => {
    try { await billsAPI.delete(deleting.id); toast.success('Deleted'); setDeleting(null); load() }
    catch { toast.error('Delete failed') }
  }

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }))
  const pending  = bills.filter(b => b.status === 'PENDING')
  const overdue  = bills.filter(b => b.overdue)
  const upcoming = bills.filter(b => !b.overdue && b.status === 'PENDING' && b.daysUntilDue <= 7)

  const filtered = filter === 'ALL' ? bills
    : filter === 'PENDING'  ? pending
    : filter === 'OVERDUE'  ? overdue
    : filter === 'PAID'     ? bills.filter(b => b.status === 'PAID')
    : bills

  if (loading) return <LoadingSpinner />

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Bill Reminders"
        subtitle="Never miss a payment again"
        action={<button onClick={openAdd} className="btn-primary flex items-center gap-2"><Plus size={16} />Add Bill</button>}
      />

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <StatCard title="Total Bills"    value={bills.length}    icon={Bell}          color="primary" />
        <StatCard title="Pending"        value={pending.length}  icon={Clock}         color="warning" />
        <StatCard title="Overdue"        value={overdue.length}  icon={AlertCircle}   color="expense" />
        <StatCard title="Due This Week"  value={upcoming.length} icon={Bell}          color="info"    />
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2">
        {[['ALL','All'],['PENDING','Pending'],['OVERDUE','Overdue'],['PAID','Paid']].map(([val, label]) => (
          <button key={val} onClick={() => setFilter(val)}
            className={filter === val ? 'btn-primary py-1.5 px-4 text-sm' : 'btn-secondary py-1.5 px-4 text-sm'}>
            {label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="card">
          <EmptyState icon="🔔" title="No bills found"
            description="Add bill reminders to stay on top of payments."
            action={<button onClick={openAdd} className="btn-primary">Add Bill</button>} />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map(b => {
            const meta = getCategoryMeta(b.category, BILL_CATEGORIES)
            const isOverdue  = b.overdue
            const isPaid     = b.status === 'PAID'
            const isUrgent   = !isPaid && !isOverdue && b.daysUntilDue <= 3
            return (
              <div key={b.id} className={clsx(
                'card group flex flex-col gap-3 transition-all duration-200',
                isOverdue && 'border-red-500/30',
                isUrgent  && 'border-amber-500/20',
                isPaid    && 'opacity-60'
              )}>
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className={clsx('w-10 h-10 rounded-xl flex items-center justify-center text-lg',
                      isOverdue ? 'bg-red-500/10' : isPaid ? 'bg-emerald-500/10' : 'bg-primary-500/10')}>
                      {meta.icon}
                    </div>
                    <div>
                      <p className="font-semibold text-white text-sm">{b.title}</p>
                      <p className="text-xs text-gray-500">{meta.label}</p>
                    </div>
                  </div>
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    {!isPaid && <button onClick={() => openEdit(b)} className="btn-ghost p-1.5"><Edit2 size={13} /></button>}
                    <button onClick={() => setDeleting(b)} className="btn-ghost p-1.5 text-red-400"><Trash2 size={13} /></button>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xl font-mono font-bold text-white">{formatCurrency(b.amount)}</p>
                    <p className="text-xs text-gray-500">Due: {formatDate(b.dueDate)}</p>
                  </div>
                  <div className="text-right">
                    {isPaid ? (
                      <span className="badge badge-income"><CheckCircle size={11} /> Paid</span>
                    ) : isOverdue ? (
                      <span className="badge badge-expense"><AlertCircle size={11} /> {Math.abs(b.daysUntilDue)}d overdue</span>
                    ) : (
                      <span className={clsx('badge', b.daysUntilDue <= 3 ? 'badge-warning' : 'badge-info')}>
                        <Clock size={11} /> {b.daysUntilDue}d left
                      </span>
                    )}
                  </div>
                </div>

                {b.notes && <p className="text-xs text-gray-600 italic">{b.notes}</p>}

                {!isPaid && (
                  <button onClick={() => handlePay(b)}
                    className="w-full flex items-center justify-center gap-2 py-2 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/20 rounded-xl text-emerald-400 text-sm font-medium transition-colors">
                    <CheckCircle size={14} /> Mark as Paid
                  </button>
                )}
              </div>
            )
          })}
        </div>
      )}

      <Modal open={modal} onClose={closeModal} title={editing ? 'Edit Bill' : 'Add Bill Reminder'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label">Bill Title</label>
            <input className="input" placeholder="e.g. Electricity Bill" value={form.title} onChange={set('title')} required />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Amount (₹)</label>
              <input className="input" type="number" min="0" step="0.01" value={form.amount} onChange={set('amount')} required />
            </div>
            <div>
              <label className="label">Due Date</label>
              <input className="input" type="date" value={form.dueDate} onChange={set('dueDate')} required />
            </div>
          </div>
          <div>
            <label className="label">Category</label>
            <select className="select" value={form.category} onChange={set('category')}>
              {BILL_CATEGORIES.map(c => <option key={c.value} value={c.value}>{c.icon} {c.label}</option>)}
            </select>
          </div>
          <div className="flex items-center gap-2">
            <input type="checkbox" id="bill-recurring" checked={form.isRecurring}
              onChange={e => setForm(f => ({ ...f, isRecurring: e.target.checked }))} />
            <label htmlFor="bill-recurring" className="text-sm text-gray-400 cursor-pointer">Recurring bill</label>
          </div>
          {form.isRecurring && (
            <div>
              <label className="label">Recurrence</label>
              <select className="select" value={form.recurrenceType} onChange={set('recurrenceType')}>
                {['MONTHLY','WEEKLY','YEARLY'].map(r => <option key={r}>{r}</option>)}
              </select>
            </div>
          )}
          <div>
            <label className="label">Notes</label>
            <textarea className="input resize-none" rows={2} value={form.notes} onChange={set('notes')} />
          </div>
          <div className="flex gap-3 justify-end pt-2 border-t border-surface-border">
            <button type="button" onClick={closeModal} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary">{saving ? 'Saving…' : editing ? 'Update' : 'Add Bill'}</button>
          </div>
        </form>
      </Modal>

      <ConfirmModal open={!!deleting} title="Delete Bill" message={`Delete "${deleting?.title}"?`}
        onConfirm={handleDelete} onCancel={() => setDeleting(null)} />
    </div>
  )
}
