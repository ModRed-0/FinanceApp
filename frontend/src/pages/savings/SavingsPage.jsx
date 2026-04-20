import { useEffect, useState } from 'react'
import { savingsAPI } from '../../api/services'
import { formatCurrency, formatDate } from '../../utils/helpers'
import { StatCard, EmptyState, LoadingSpinner, ConfirmModal, Modal, PageHeader, ProgressBar } from '../../components/common'
import { Plus, Edit2, Trash2, Target, PlusCircle } from 'lucide-react'
import toast from 'react-hot-toast'
import clsx from 'clsx'

const EMPTY = { title: '', description: '', targetAmount: '', currentAmount: '0', targetDate: '', icon: '🎯', color: '#6366f1' }
const ICONS  = ['🎯','🏠','🚗','✈️','💍','🎓','💻','📱','🏋️','🌴','💰','🏦']
const COLORS = ['#6366f1','#10b981','#f59e0b','#ef4444','#3b82f6','#ec4899','#8b5cf6','#14b8a6']

export default function SavingsPage() {
  const [goals, setGoals]       = useState([])
  const [loading, setLoading]   = useState(true)
  const [modal, setModal]       = useState(false)
  const [contribModal, setContribModal] = useState(null)
  const [contribAmount, setContribAmount] = useState('')
  const [editing, setEditing]   = useState(null)
  const [form, setForm]         = useState(EMPTY)
  const [deleting, setDeleting] = useState(null)
  const [saving, setSaving]     = useState(false)

  const load = () => savingsAPI.getAll().then(r => setGoals(r.data)).finally(() => setLoading(false))
  useEffect(() => { load() }, [])

  const openAdd  = () => { setEditing(null); setForm(EMPTY); setModal(true) }
  const openEdit = (g) => { setEditing(g); setForm({ ...g, targetAmount: String(g.targetAmount), currentAmount: String(g.currentAmount) }); setModal(true) }
  const closeModal = () => { setModal(false); setEditing(null) }

  const handleSubmit = async (e) => {
    e.preventDefault(); setSaving(true)
    try {
      const payload = { ...form, targetAmount: parseFloat(form.targetAmount), currentAmount: parseFloat(form.currentAmount || 0) }
      editing ? await savingsAPI.update(editing.id, payload) : await savingsAPI.create(payload)
      toast.success(editing ? 'Goal updated' : 'Goal created! 🎯')
      closeModal(); load()
    } catch (err) { toast.error(err.response?.data?.message || 'Error') }
    finally { setSaving(false) }
  }

  const handleContribute = async () => {
    if (!contribAmount || isNaN(contribAmount)) return toast.error('Enter a valid amount')
    try {
      await savingsAPI.contribute(contribModal.id, parseFloat(contribAmount))
      toast.success('Contribution added! 🎉')
      setContribModal(null); setContribAmount(''); load()
    } catch { toast.error('Failed to add contribution') }
  }

  const handleDelete = async () => {
    try { await savingsAPI.delete(deleting.id); toast.success('Goal deleted'); setDeleting(null); load() }
    catch { toast.error('Delete failed') }
  }

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }))
  const completed = goals.filter(g => g.status === 'COMPLETED').length
  const totalTarget = goals.reduce((s, g) => s + Number(g.targetAmount), 0)
  const totalSaved  = goals.reduce((s, g) => s + Number(g.currentAmount), 0)

  if (loading) return <LoadingSpinner />

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Savings Goals"
        subtitle="Track your progress toward financial milestones"
        action={<button onClick={openAdd} className="btn-primary flex items-center gap-2"><Plus size={16} />New Goal</button>}
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard title="Total Goals"    value={goals.length}                  icon={Target} color="primary" />
        <StatCard title="Completed"      value={completed}                     icon={Target} color="income"  />
        <StatCard title="Total Saved"    value={formatCurrency(totalSaved)}    icon={Target} color="info"    />
      </div>

      {goals.length === 0 ? (
        <div className="card">
          <EmptyState icon="🎯" title="No savings goals yet"
            description="Set a goal and start saving toward it."
            action={<button onClick={openAdd} className="btn-primary">Create Goal</button>} />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {goals.map(g => (
            <div key={g.id} className="card group hover:border-primary-500/30 transition-all duration-300">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-xl flex items-center justify-center text-2xl"
                    style={{ background: (g.color || '#6366f1') + '20', border: `1px solid ${g.color || '#6366f1'}40` }}>
                    {g.icon || '🎯'}
                  </div>
                  <div>
                    <p className="font-semibold text-white text-sm">{g.title}</p>
                    <p className="text-xs text-gray-500">Due: {formatDate(g.targetDate)}</p>
                  </div>
                </div>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => openEdit(g)} className="btn-ghost p-1.5"><Edit2 size={13} /></button>
                  <button onClick={() => setDeleting(g)} className="btn-ghost p-1.5 text-red-400"><Trash2 size={13} /></button>
                </div>
              </div>

              {g.description && <p className="text-xs text-gray-500 mb-3">{g.description}</p>}

              <div className="space-y-2 mb-4">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">Progress</span>
                  <span className="font-mono font-semibold" style={{ color: g.color || '#6366f1' }}>
                    {g.progressPercentage.toFixed(1)}%
                  </span>
                </div>
                <ProgressBar value={g.currentAmount} max={g.targetAmount} color={g.color || '#6366f1'} />
                <div className="flex justify-between text-xs text-gray-500">
                  <span>{formatCurrency(g.currentAmount)} saved</span>
                  <span>Goal: {formatCurrency(g.targetAmount)}</span>
                </div>
              </div>

              {g.status === 'COMPLETED' ? (
                <div className="flex items-center justify-center gap-2 py-2 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-emerald-400 text-sm font-semibold">
                  🎉 Goal Achieved!
                </div>
              ) : (
                <button onClick={() => setContribModal(g)}
                  className="w-full flex items-center justify-center gap-2 py-2 bg-primary-600/10 hover:bg-primary-600/20 border border-primary-500/20 rounded-xl text-primary-400 text-sm font-medium transition-colors">
                  <PlusCircle size={14} /> Add Contribution
                </button>
              )}

              <p className="text-xs text-gray-600 text-center mt-2">
                {formatCurrency(g.remainingAmount)} remaining
              </p>
            </div>
          ))}
        </div>
      )}

      {/* Create/Edit Modal */}
      <Modal open={modal} onClose={closeModal} title={editing ? 'Edit Goal' : 'New Savings Goal'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label">Goal Title</label>
            <input className="input" placeholder="e.g. Emergency Fund" value={form.title} onChange={set('title')} required />
          </div>
          <div>
            <label className="label">Description (optional)</label>
            <input className="input" placeholder="Brief description" value={form.description} onChange={set('description')} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Target Amount (₹)</label>
              <input className="input" type="number" min="1" value={form.targetAmount} onChange={set('targetAmount')} required />
            </div>
            <div>
              <label className="label">Already Saved (₹)</label>
              <input className="input" type="number" min="0" value={form.currentAmount} onChange={set('currentAmount')} />
            </div>
          </div>
          <div>
            <label className="label">Target Date</label>
            <input className="input" type="date" value={form.targetDate} onChange={set('targetDate')} required />
          </div>
          <div>
            <label className="label">Icon</label>
            <div className="flex flex-wrap gap-2">
              {ICONS.map(ic => (
                <button key={ic} type="button" onClick={() => setForm(f => ({ ...f, icon: ic }))}
                  className={clsx('w-9 h-9 rounded-lg text-lg flex items-center justify-center transition-all',
                    form.icon === ic ? 'bg-primary-600/30 border border-primary-500 scale-110' : 'bg-surface-muted border border-surface-border hover:border-primary-500/50')}>
                  {ic}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="label">Color</label>
            <div className="flex gap-2">
              {COLORS.map(c => (
                <button key={c} type="button" onClick={() => setForm(f => ({ ...f, color: c }))}
                  className={clsx('w-7 h-7 rounded-full transition-all', form.color === c && 'ring-2 ring-white ring-offset-2 ring-offset-surface-card scale-110')}
                  style={{ background: c }} />
              ))}
            </div>
          </div>
          <div className="flex gap-3 justify-end pt-2 border-t border-surface-border">
            <button type="button" onClick={closeModal} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary">{saving ? 'Saving…' : editing ? 'Update' : 'Create Goal'}</button>
          </div>
        </form>
      </Modal>

      {/* Contribute Modal */}
      <Modal open={!!contribModal} onClose={() => { setContribModal(null); setContribAmount('') }} title={`Add to "${contribModal?.title}"`} size="sm">
        <div className="space-y-4">
          <div className="text-center py-2">
            <p className="text-3xl mb-1">{contribModal?.icon || '🎯'}</p>
            <p className="text-sm text-gray-500">
              {formatCurrency(contribModal?.currentAmount)} of {formatCurrency(contribModal?.targetAmount)} saved
            </p>
          </div>
          <div>
            <label className="label">Contribution Amount (₹)</label>
            <input className="input text-xl font-mono" type="number" min="1" placeholder="0.00"
              value={contribAmount} onChange={e => setContribAmount(e.target.value)} autoFocus />
          </div>
          <div className="flex gap-3 justify-end">
            <button onClick={() => setContribModal(null)} className="btn-secondary">Cancel</button>
            <button onClick={handleContribute} className="btn-primary">Add ₹{contribAmount || '0'}</button>
          </div>
        </div>
      </Modal>

      <ConfirmModal open={!!deleting} title="Delete Goal" message={`Delete "${deleting?.title}"? All progress will be lost.`}
        onConfirm={handleDelete} onCancel={() => setDeleting(null)} />
    </div>
  )
}
