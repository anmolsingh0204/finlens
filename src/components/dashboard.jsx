import { useMemo, useState } from 'react'
import useStore from '../store/useStore'
import { computeSummary, getMonthKey, getMonthLabel, CATEGORIES } from '../utils/helpers'
import { useFmt } from '../utils/useFmt'
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts'

const PERIODS = { '1M': 1, '3M': 3, '6M': 6 }

function StatCard({ label, value, sub, subPos }) {
  return (
    <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-5">
      <p className="text-xs text-gray-400 uppercase tracking-widest font-mono mb-2">{label}</p>
      <p className="text-2xl font-bold">{value}</p>
      {sub && <p className={`text-xs mt-1 ${subPos ? 'text-green-400' : 'text-red-400'}`}>{sub}</p>}
    </div>
  )
}

export default function Dashboard({ setActiveSection }) {
  const transactions = useStore(s => s.transactions)
  const budgets = useStore(s => s.budgets)
  const fmt = useFmt()
  const [period, setPeriod] = useState('6M')

  const { income, expense, balance, savings, lastIncome, lastExpense } = useMemo(
    () => computeSummary(transactions), [transactions]
  )

  const trendData = useMemo(() => {
    const monthMap = {}
    transactions.forEach(t => {
      const k = getMonthKey(t.date)
      if (!monthMap[k]) monthMap[k] = 0
      monthMap[k] += t.type === 'income' ? t.amt : -t.amt
    })
    const keys = Object.keys(monthMap).sort()
    const slice = keys.slice(-PERIODS[period])
    let running = 0
    return slice.map(k => { running += monthMap[k]; return { month: getMonthLabel(k), balance: running } })
  }, [transactions, period])

  const pieData = useMemo(() => {
    const map = {}
    transactions.filter(t => t.type === 'expense').forEach(t => { map[t.cat] = (map[t.cat] || 0) + t.amt })
    return Object.entries(map)
      .map(([name, value]) => ({ name, value, color: CATEGORIES[name]?.color || '#8a90a4' }))
      .sort((a, b) => b.value - a.value).slice(0, 6)
  }, [transactions])

  const recent = useMemo(() => [...transactions].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5), [transactions])

  // Budget progress for current month
  const currentMonth = getMonthKey(new Date().toISOString().slice(0, 10))
  const monthBudgets = budgets[currentMonth] || {}
  const spending = useMemo(() => {
    const s = {}
    transactions.filter(t => getMonthKey(t.date) === currentMonth && t.type === 'expense')
      .forEach(t => { s[t.cat] = (s[t.cat] || 0) + t.amt })
    return s
  }, [transactions, currentMonth])

  const budgetItems = Object.entries(monthBudgets)
  const incDiff = income - lastIncome
  const expDiff = expense - lastExpense

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold">Overview</h1>
        <p className="text-sm text-gray-400 mt-1">Your financial summary at a glance</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Balance" value={fmt(balance)} />
        <StatCard label="Income" value={fmt(income)}
          sub={incDiff !== 0 ? `${incDiff >= 0 ? '▲' : '▼'} ${fmt(Math.abs(incDiff))} vs last month` : null}
          subPos={incDiff >= 0} />
        <StatCard label="Expenses" value={fmt(expense)}
          sub={expDiff !== 0 ? `${expDiff >= 0 ? '▲' : '▼'} ${fmt(Math.abs(expDiff))} vs last month` : null}
          subPos={expDiff <= 0} />
        <StatCard label="Savings Rate" value={`${savings}%`}
          sub={savings >= 20 ? '▲ On track' : '▼ Below target'} subPos={savings >= 20} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm font-semibold">Balance Trend</p>
            <div className="flex gap-1">
              {Object.keys(PERIODS).map(p => (
                <button key={p} onClick={() => setPeriod(p)}
                  className={`text-xs px-2.5 py-1 rounded-lg font-mono transition-all ${
                    period === p ? 'bg-green-400/20 text-green-400' : 'text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
                  }`}>{p}</button>
              ))}
            </div>
          </div>
          <ResponsiveContainer width="100%" height={180}>
            <LineChart data={trendData}>
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#8a90a4' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#8a90a4' }} axisLine={false} tickLine={false} tickFormatter={v => '$' + (v/1000).toFixed(0) + 'k'} />
              <Tooltip contentStyle={{ background: '#1a1d26', border: '1px solid #2a2d3a', borderRadius: 8, fontSize: 12 }} formatter={v => [fmt(v), 'Balance']} />
              <Line type="monotone" dataKey="balance" stroke="#4fffb0" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-5">
          <p className="text-sm font-semibold mb-4">Spending by Category</p>
          {pieData.length === 0 ? (
            <div className="flex items-center justify-center h-40 text-gray-400 text-sm">No expense data</div>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={80} paddingAngle={3} dataKey="value">
                  {pieData.map((e, i) => <Cell key={i} fill={e.color} />)}
                </Pie>
                <Tooltip contentStyle={{ background: '#1a1d26', border: '1px solid #2a2d3a', borderRadius: 8, fontSize: 12 }} formatter={v => [fmt(v)]} />
                <Legend formatter={v => <span style={{ fontSize: 11, color: '#8a90a4' }}>{v}</span>} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Budget progress */}
      {budgetItems.length > 0 && (
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm font-semibold">Monthly Budget Progress</p>
            <button onClick={() => setActiveSection('settings')} className="text-xs text-green-400 hover:underline">Manage →</button>
          </div>
          <div className="space-y-3">
            {budgetItems.map(([cat, limit]) => {
              const spent = spending[cat] || 0
              const pct = Math.min((spent / limit) * 100, 100)
              const over = spent > limit
              return (
                <div key={cat} className="flex items-center gap-3">
                  <span>{CATEGORIES[cat]?.icon || '◎'}</span>
                  <div className="flex-1">
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-gray-600 dark:text-gray-400">{cat}</span>
                      <span className={over ? 'text-red-400 font-semibold' : 'text-gray-400'}>
                        {fmt(spent)} / {fmt(limit)} {over ? '⚠' : ''}
                      </span>
                    </div>
                    <div className="w-full bg-gray-100 dark:bg-gray-800 rounded-full h-1.5">
                      <div className={`h-1.5 rounded-full transition-all ${over ? 'bg-red-400' : 'bg-green-400'}`}
                        style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-5">
        <div className="flex items-center justify-between mb-4">
          <p className="text-sm font-semibold">Recent Transactions</p>
          <button onClick={() => setActiveSection('transactions')} className="text-xs text-green-400 hover:underline">View all →</button>
        </div>
        {recent.length === 0 ? (
          <p className="text-sm text-gray-400 text-center py-6">No transactions yet</p>
        ) : (
          <div className="space-y-2">
            {recent.map(t => (
              <div key={t.id} className="flex items-center justify-between py-2 border-b border-gray-100 dark:border-gray-800 last:border-0">
                <div className="flex items-center gap-3">
                  <span className="text-lg">{CATEGORIES[t.cat]?.icon || '◎'}</span>
                  <div>
                    <p className="text-sm font-medium">{t.desc}</p>
                    <p className="text-xs text-gray-400">{t.cat} · {t.date}</p>
                  </div>
                </div>
                <span className={`text-sm font-mono font-semibold ${t.type === 'income' ? 'text-green-400' : 'text-red-400'}`}>
                  {t.type === 'income' ? '+' : '-'}{fmt(t.amt)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}