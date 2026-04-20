import { useEffect, useState } from 'react'
import { incomeAPI, expenseAPI } from '../../api/services'
import { formatCurrency, EXPENSE_CATEGORIES, INCOME_CATEGORIES, getCategoryMeta, MONTHS } from '../../utils/helpers'
import { LoadingSpinner, PageHeader } from '../../components/common'
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts'

export default function AnalyticsPage() {
  const [year, setYear]         = useState(new Date().getFullYear())
  const [loading, setLoading]   = useState(true)
  const [monthlyData, setMonthlyData] = useState([])
  const [expensePie, setExpensePie]   = useState([])
  const [incomePie, setIncomePie]     = useState([])

  useEffect(() => {
    setLoading(true)
    Promise.all([
      ...Array.from({ length: 12 }, (_, i) => {
        const m = i + 1
        return Promise.all([
          incomeAPI.getMonth(m, year),
          expenseAPI.getMonth(m, year),
        ]).then(([inc, exp]) => {
          const income  = inc.data.reduce((s, i) => s + Number(i.amount), 0)
          const expense = exp.data.reduce((s, e) => s + Number(e.amount), 0)
          return { month: MONTHS[i].slice(0, 3), income, expense, savings: income - expense }
        })
      })
    ]).then(results => {
      setMonthlyData(results)
      // Aggregate categories from all months
      const expMap = {}, incMap = {}
      results.forEach((_, mi) => {}) // placeholder; real data comes from all entries
      setLoading(false)
    })

    // Fetch full year data for pie charts
    Promise.all([
      incomeAPI.getAll(),
      expenseAPI.getAll(),
    ]).then(([incRes, expRes]) => {
      const incomes  = incRes.data.filter(i => new Date(i.date).getFullYear() === year)
      const expenses = expRes.data.filter(e => new Date(e.date).getFullYear() === year)

      const expMap = {}
      expenses.forEach(e => { expMap[e.category] = (expMap[e.category] || 0) + Number(e.amount) })
      setExpensePie(Object.entries(expMap).map(([k, v]) => ({
        name: getCategoryMeta(k, EXPENSE_CATEGORIES).label,
        value: v,
        color: getCategoryMeta(k, EXPENSE_CATEGORIES).color,
      })))

      const incMap = {}
      incomes.forEach(i => { incMap[i.category] = (incMap[i.category] || 0) + Number(i.amount) })
      setIncomePie(Object.entries(incMap).map(([k, v]) => ({
        name: getCategoryMeta(k, INCOME_CATEGORIES).label,
        value: v,
        color: getCategoryMeta(k, INCOME_CATEGORIES).color,
      })))
    })
  }, [year])

  const totalIncome  = monthlyData.reduce((s, m) => s + m.income, 0)
  const totalExpense = monthlyData.reduce((s, m) => s + m.expense, 0)
  const totalSavings = totalIncome - totalExpense

  const tooltipStyle = {
    contentStyle: { background: '#161625', border: '1px solid #1e1e35', borderRadius: 12 },
    labelStyle: { color: '#fff' },
    formatter: (v) => [formatCurrency(v), ''],
  }

  if (loading) return <LoadingSpinner />

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Analytics"
        subtitle="Visualise your financial patterns"
        action={
          <select className="select w-28" value={year} onChange={e => setYear(Number(e.target.value))}>
            {[2023,2024,2025,2026].map(y => <option key={y}>{y}</option>)}
          </select>
        }
      />

      {/* Year summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: 'Total Income',  value: totalIncome,  color: '#10b981' },
          { label: 'Total Expense', value: totalExpense, color: '#ef4444' },
          { label: 'Net Savings',   value: totalSavings, color: totalSavings >= 0 ? '#6366f1' : '#ef4444' },
        ].map(({ label, value, color }) => (
          <div key={label} className="card">
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">{label} ({year})</p>
            <p className="text-2xl font-display font-bold" style={{ color }}>{formatCurrency(value)}</p>
          </div>
        ))}
      </div>

      {/* Monthly Bar Chart */}
      <div className="card">
        <h3 className="font-semibold text-white mb-5">Monthly Income vs Expenses</h3>
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={monthlyData} margin={{ top: 5, right: 10, left: 0, bottom: 0 }} barGap={4}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e1e35" vertical={false} />
            <XAxis dataKey="month" tick={{ fill: '#6b7280', fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: '#6b7280', fontSize: 11 }} axisLine={false} tickLine={false}
              tickFormatter={v => v >= 1000 ? `₹${(v/1000).toFixed(0)}k` : `₹${v}`} />
            <Tooltip {...tooltipStyle} />
            <Legend wrapperStyle={{ color: '#9ca3af', fontSize: 12, paddingTop: 16 }} />
            <Bar dataKey="income"  name="Income"  fill="#10b981" radius={[4,4,0,0]} />
            <Bar dataKey="expense" name="Expense" fill="#ef4444" radius={[4,4,0,0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Savings Line Chart */}
      <div className="card">
        <h3 className="font-semibold text-white mb-5">Monthly Savings Trend</h3>
        <ResponsiveContainer width="100%" height={220}>
          <LineChart data={monthlyData} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e1e35" />
            <XAxis dataKey="month" tick={{ fill: '#6b7280', fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: '#6b7280', fontSize: 11 }} axisLine={false} tickLine={false}
              tickFormatter={v => v >= 1000 ? `₹${(v/1000).toFixed(0)}k` : `₹${v}`} />
            <Tooltip {...tooltipStyle} />
            <Line type="monotone" dataKey="savings" name="Savings" stroke="#6366f1" strokeWidth={2.5}
              dot={{ fill: '#6366f1', r: 4 }} activeDot={{ r: 6 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Pie Charts row */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <PieSection title="Expense Breakdown" data={expensePie} />
        <PieSection title="Income Breakdown"  data={incomePie}  />
      </div>
    </div>
  )
}

function PieSection({ title, data }) {
  if (data.length === 0) return (
    <div className="card flex flex-col items-center justify-center h-64 text-gray-600">
      <p className="text-sm">{title}: No data for this year</p>
    </div>
  )
  return (
    <div className="card">
      <h3 className="font-semibold text-white mb-4">{title}</h3>
      <div className="flex flex-col sm:flex-row items-center gap-4">
        <ResponsiveContainer width={200} height={200}>
          <PieChart>
            <Pie data={data} cx="50%" cy="50%" outerRadius={80} innerRadius={50} paddingAngle={3} dataKey="value">
              {data.map((entry, i) => <Cell key={i} fill={entry.color} />)}
            </Pie>
            <Tooltip contentStyle={{ background: '#161625', border: '1px solid #1e1e35', borderRadius: 12 }}
              formatter={(v) => [formatCurrency(v), '']} />
          </PieChart>
        </ResponsiveContainer>
        <div className="flex-1 space-y-2 w-full">
          {data.map((d) => (
            <div key={d.name} className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: d.color }} />
                <span className="text-gray-400 truncate">{d.name}</span>
              </div>
              <span className="font-mono font-semibold text-white ml-2">{formatCurrency(d.value)}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
