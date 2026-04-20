import { useEffect, useState } from 'react'
import { dashboardAPI } from '../../api/services'
import { useAuth } from '../../context/AuthContext'
import { StatCard, LoadingSpinner } from '../../components/common'
import { formatCurrency, getHealthColor, getHealthLabel, EXPENSE_CATEGORIES } from '../../utils/helpers'
import {
  TrendingUp, TrendingDown, PiggyBank, Wallet,
  Bell, Target, Activity
} from 'lucide-react'
import {
  AreaChart, Area, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts'

export default function DashboardPage() {
  const { user } = useAuth()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    dashboardAPI.summary()
      .then(r => setData(r.data))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <LoadingSpinner />
  if (!data) return null

  const pieData = Object.entries(data.expenseByCategory || {}).map(([key, val]) => ({
    name: EXPENSE_CATEGORIES.find(c => c.value === key)?.label || key,
    value: Number(val),
    color: EXPENSE_CATEGORIES.find(c => c.value === key)?.color || '#6b7280',
  }))

  const trendData = (data.monthlyTrend || []).map(t => ({
    name: t.month,
    Income: Number(t.income),
    Expense: Number(t.expense),
    Savings: Number(t.savings),
  }))

  const health = data.financialHealthScore || 0

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Greeting */}
      <div>
        <h2 className="font-display font-bold text-2xl text-white">
          Good {getGreeting()}, {user?.firstName} 👋
        </h2>
        <p className="text-gray-500 text-sm mt-0.5">Here's your financial overview for this month</p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="Total Income"
          value={formatCurrency(data.totalIncomeThisMonth, user?.currency)}
          sub="This month"
          icon={TrendingUp}
          color="income"
          style={{ animationDelay: '0ms' }}
        />
        <StatCard
          title="Total Expenses"
          value={formatCurrency(data.totalExpenseThisMonth, user?.currency)}
          sub="This month"
          icon={TrendingDown}
          color="expense"
          style={{ animationDelay: '60ms' }}
        />
        <StatCard
          title="Net Savings"
          value={formatCurrency(data.netSavingsThisMonth, user?.currency)}
          sub="Income − Expenses"
          icon={PiggyBank}
          color={data.netSavingsThisMonth >= 0 ? 'income' : 'expense'}
          style={{ animationDelay: '120ms' }}
        />
        <StatCard
          title="Financial Health"
          value={`${health.toFixed(0)}/100`}
          sub={getHealthLabel(health)}
          icon={Activity}
          color="primary"
          style={{ animationDelay: '180ms' }}
        />
      </div>

      {/* Secondary cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Active Budgets',   val: data.activeBudgets,   icon: Wallet, color: 'text-primary-400' },
          { label: 'Exceeded Budgets', val: data.exceededBudgets, icon: Wallet, color: 'text-red-400'     },
          { label: 'Bills Due Soon',   val: data.upcomingBills,   icon: Bell,   color: 'text-amber-400'   },
          { label: 'Goals Active',     val: data.activeBudgets,   icon: Target, color: 'text-emerald-400' },
        ].map(({ label, val, icon: Icon, color }) => (
          <div key={label} className="card-sm flex items-center gap-3">
            <Icon size={18} className={color} />
            <div>
              <p className="text-xl font-display font-bold text-white">{val}</p>
              <p className="text-xs text-gray-500">{label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Area chart */}
        <div className="card xl:col-span-2">
          <h3 className="font-semibold text-white mb-4">Income vs Expenses (6 months)</h3>
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={trendData} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorExpense" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e1e35" />
              <XAxis dataKey="name" tick={{ fill: '#6b7280', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#6b7280', fontSize: 11 }} axisLine={false} tickLine={false} width={60}
                tickFormatter={v => `₹${v >= 1000 ? (v/1000).toFixed(0)+'k' : v}`} />
              <Tooltip contentStyle={{ background: '#161625', border: '1px solid #1e1e35', borderRadius: 12 }}
                labelStyle={{ color: '#fff' }} formatter={(v) => [formatCurrency(v), '']} />
              <Area type="monotone" dataKey="Income"  stroke="#10b981" fill="url(#colorIncome)"  strokeWidth={2} dot={false} />
              <Area type="monotone" dataKey="Expense" stroke="#ef4444" fill="url(#colorExpense)" strokeWidth={2} dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Pie chart */}
        <div className="card">
          <h3 className="font-semibold text-white mb-4">Expenses by Category</h3>
          {pieData.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={180}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={80}
                    paddingAngle={3} dataKey="value">
                    {pieData.map((entry, i) => (
                      <Cell key={i} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ background: '#161625', border: '1px solid #1e1e35', borderRadius: 12 }}
                    formatter={(v) => [formatCurrency(v), '']} />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-1.5 mt-2">
                {pieData.slice(0, 5).map((d) => (
                  <div key={d.name} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full" style={{ background: d.color }} />
                      <span className="text-gray-400">{d.name}</span>
                    </div>
                    <span className="font-mono font-medium text-white">{formatCurrency(d.value)}</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center justify-center h-40 text-gray-600">
              <p className="text-sm">No expense data yet</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function getGreeting() {
  const h = new Date().getHours()
  if (h < 12) return 'morning'
  if (h < 17) return 'afternoon'
  return 'evening'
}
