// ─── Currency formatting ──────────────────────────────────────────────────────
export const formatCurrency = (amount, currency = 'INR') => {
  if (amount === null || amount === undefined) return '₹0'
  return new Intl.NumberFormat('en-IN', {
    style:    'currency',
    currency: currency || 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount)
}

// ─── Date helpers ─────────────────────────────────────────────────────────────
export const formatDate = (date) => {
  if (!date) return ''
  return new Intl.DateTimeFormat('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }).format(new Date(date))
}

export const formatDateInput = (date) => {
  if (!date) return ''
  return new Date(date).toISOString().split('T')[0]
}

export const getCurrentMonthYear = () => {
  const now = new Date()
  return { month: now.getMonth() + 1, year: now.getFullYear() }
}

export const MONTHS = [
  'January','February','March','April','May','June',
  'July','August','September','October','November','December'
]

// ─── Category metadata ───────────────────────────────────────────────────────
export const EXPENSE_CATEGORIES = [
  { value: 'FOOD',          label: 'Food & Dining',    color: '#f59e0b', icon: '🍔' },
  { value: 'TRANSPORT',     label: 'Transport',        color: '#3b82f6', icon: '🚗' },
  { value: 'RENT',          label: 'Rent',             color: '#8b5cf6', icon: '🏠' },
  { value: 'UTILITIES',     label: 'Utilities',        color: '#06b6d4', icon: '💡' },
  { value: 'SHOPPING',      label: 'Shopping',         color: '#ec4899', icon: '🛍️' },
  { value: 'HEALTH',        label: 'Health',           color: '#10b981', icon: '❤️' },
  { value: 'ENTERTAINMENT', label: 'Entertainment',    color: '#f97316', icon: '🎬' },
  { value: 'EDUCATION',     label: 'Education',        color: '#6366f1', icon: '📚' },
  { value: 'TRAVEL',        label: 'Travel',           color: '#14b8a6', icon: '✈️' },
  { value: 'INSURANCE',     label: 'Insurance',        color: '#84cc16', icon: '🛡️' },
  { value: 'SAVINGS',       label: 'Savings',          color: '#22d3ee', icon: '💰' },
  { value: 'SUBSCRIPTIONS', label: 'Subscriptions',   color: '#a855f7', icon: '📱' },
  { value: 'OTHER',         label: 'Other',            color: '#6b7280', icon: '📦' },
]

export const INCOME_CATEGORIES = [
  { value: 'SALARY',     label: 'Salary',     color: '#10b981', icon: '💼' },
  { value: 'FREELANCE',  label: 'Freelance',  color: '#6366f1', icon: '💻' },
  { value: 'BUSINESS',   label: 'Business',   color: '#f59e0b', icon: '🏢' },
  { value: 'INVESTMENT', label: 'Investment', color: '#3b82f6', icon: '📈' },
  { value: 'GIFT',       label: 'Gift',       color: '#ec4899', icon: '🎁' },
  { value: 'RENTAL',     label: 'Rental',     color: '#8b5cf6', icon: '🏡' },
  { value: 'OTHER',      label: 'Other',      color: '#6b7280', icon: '💱' },
]

export const BILL_CATEGORIES = [
  { value: 'RENT',         label: 'Rent',           icon: '🏠' },
  { value: 'ELECTRICITY',  label: 'Electricity',    icon: '💡' },
  { value: 'WATER',        label: 'Water',          icon: '💧' },
  { value: 'INTERNET',     label: 'Internet',       icon: '🌐' },
  { value: 'PHONE',        label: 'Phone',          icon: '📱' },
  { value: 'INSURANCE',    label: 'Insurance',      icon: '🛡️' },
  { value: 'SUBSCRIPTION', label: 'Subscription',   icon: '🔄' },
  { value: 'LOAN_EMI',     label: 'Loan / EMI',     icon: '🏦' },
  { value: 'CREDIT_CARD',  label: 'Credit Card',    icon: '💳' },
  { value: 'OTHER',        label: 'Other',          icon: '📦' },
]

export const getCategoryMeta = (value, list) =>
  list.find(c => c.value === value) || { label: value, color: '#6b7280', icon: '📦' }

// ─── Number helpers ──────────────────────────────────────────────────────────
export const clamp = (val, min, max) => Math.min(Math.max(val, min), max)

export const getHealthColor = (score) => {
  if (score >= 75) return 'text-emerald-400'
  if (score >= 50) return 'text-amber-400'
  return 'text-red-400'
}

export const getHealthLabel = (score) => {
  if (score >= 75) return 'Excellent'
  if (score >= 50) return 'Good'
  if (score >= 25) return 'Fair'
  return 'Needs Attention'
}
