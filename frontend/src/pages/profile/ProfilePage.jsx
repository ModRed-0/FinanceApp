import { useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { authAPI } from '../../api/services'
import { PageHeader } from '../../components/common'
import { User, Mail, Phone, Globe, Lock, Save } from 'lucide-react'
import toast from 'react-hot-toast'

export default function ProfilePage() {
  const { user, updateUser } = useAuth()
  const [form, setForm] = useState({
    firstName: user?.firstName || '',
    lastName:  user?.lastName  || '',
    email:     user?.email     || '',
    phone:     user?.phone     || '',
    currency:  user?.currency  || 'INR',
    password:  '',
  })
  const [saving, setSaving] = useState(false)

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault(); setSaving(true)
    try {
      const payload = { ...form }
      if (!payload.password) delete payload.password
      const { data } = await authAPI.update(payload)
      updateUser(data)
      toast.success('Profile updated!')
      setForm(f => ({ ...f, password: '' }))
    } catch (err) { toast.error(err.response?.data?.message || 'Update failed') }
    finally { setSaving(false) }
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
      <PageHeader title="Profile" subtitle="Manage your account settings" />

      {/* Avatar area */}
      <div className="card flex items-center gap-5">
        <div className="w-16 h-16 bg-primary-600/30 border-2 border-primary-500/40 rounded-full flex items-center justify-center text-2xl font-bold text-primary-400">
          {user?.firstName?.[0]}{user?.lastName?.[0]}
        </div>
        <div>
          <h3 className="font-display font-bold text-lg text-white">{user?.firstName} {user?.lastName}</h3>
          <p className="text-gray-500 text-sm">{user?.email}</p>
          <span className="badge badge-purple mt-1">{user?.role}</span>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="card space-y-5">
        <h3 className="font-semibold text-white flex items-center gap-2"><User size={16} /> Personal Information</h3>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="label">First Name</label>
            <input className="input" value={form.firstName} onChange={set('firstName')} required />
          </div>
          <div>
            <label className="label">Last Name</label>
            <input className="input" value={form.lastName} onChange={set('lastName')} required />
          </div>
        </div>
        <div>
          <label className="label flex items-center gap-1"><Mail size={12} /> Email</label>
          <input className="input opacity-60 cursor-not-allowed" value={form.email} readOnly />
          <p className="text-xs text-gray-600 mt-1">Email cannot be changed</p>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="label flex items-center gap-1"><Phone size={12} /> Phone</label>
            <input className="input" value={form.phone} onChange={set('phone')} placeholder="+91 98765 43210" />
          </div>
          <div>
            <label className="label flex items-center gap-1"><Globe size={12} /> Currency</label>
            <select className="select" value={form.currency} onChange={set('currency')}>
              <option value="INR">INR ₹</option>
              <option value="USD">USD $</option>
              <option value="EUR">EUR €</option>
              <option value="GBP">GBP £</option>
            </select>
          </div>
        </div>

        <hr className="border-surface-border" />
        <h3 className="font-semibold text-white flex items-center gap-2"><Lock size={16} /> Change Password</h3>
        <div>
          <label className="label">New Password</label>
          <input className="input" type="password" placeholder="Leave blank to keep current" value={form.password} onChange={set('password')} minLength={8} />
        </div>

        <div className="pt-2">
          <button type="submit" disabled={saving} className="btn-primary flex items-center gap-2">
            <Save size={15} /> {saving ? 'Saving…' : 'Save Changes'}
          </button>
        </div>
      </form>

      {/* Account info */}
      <div className="card">
        <h3 className="font-semibold text-white mb-4">Account Info</h3>
        <div className="space-y-3 text-sm">
          <Row label="Account ID" value={`#${user?.id}`} />
          <Row label="Member Since" value={user?.createdAt ? new Date(user.createdAt).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' }) : '—'} />
          <Row label="Role" value={user?.role} />
        </div>
      </div>
    </div>
  )
}

function Row({ label, value }) {
  return (
    <div className="flex justify-between py-2 border-b border-surface-border last:border-0">
      <span className="text-gray-500">{label}</span>
      <span className="text-white font-medium">{value}</span>
    </div>
  )
}
