import { useState } from 'react'
import useStore from '../store/useStore'
import { CURRENCIES } from '../data/currencies'
import { TAX_DATA } from '../data/taxes'
import { getMonthKey, CATEGORIES } from '../utils/helpers'
import { useFmt } from '../utils/useFmt'

const EXPENSE_CATEGORIES = Object.keys(CATEGORIES).filter(c => !['Salary','Freelance','Investment'].includes(c))

export default function Settings() {
  const { currency, setCurrency, country, setCountry, budgets, setBudget, transactions } = useStore()
  const fmt = useFmt()
  const [activeMonth, setActiveMonth] = useState(getMonthKey(new Date().toISOString().slice(0, 10)))
  const taxInfo = TAX_DATA[country]

  const monthBudgets = budgets[activeMonth] || {}
  const spending = {}
  transactions.filter(t => getMonthKey(t.date) === activeMonth && t.type === 'expense')
    .forEach(t => { spending[t.cat] = (spending[t.cat] || 0) + t.amt })

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold">Settings</h1>
        <p className="text-sm text-gray-400 mt-1">Currency, country, budgets, and tax info</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Currency picker */}
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-5">
          <p className="text-sm font-semibold mb-4">Display Currency</p>
          <div className="grid grid-cols-2 gap-2">
            {Object.entries(CURRENCIES).map(([code, c]) => (
              <button key={code} onClick={() => setCurrency(code)}
                className={`flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm border transition-all ${
                  currency === code
                    ? 'border-green-400 bg-green-400/10 text-green-400'
                    : 'border-gray-200 dark:border-gray-700 hover:border-gray-400 dark:hover:border-gray-500'
                }`}>
                <span>{c.flag}</span>
                <span className="font-mono font-semibold">{code}</span>
                <span className="text-gray-400 text-xs ml-auto">{c.symbol}</span>
              </button>
            ))}
          </div>
          <p className="text-xs text-gray-400 mt-3">Rates fetched live · Base currency is USD</p>
        </div>

        {/* Country picker */}
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-5">
          <p className="text-sm font-semibold mb-4">Country (Tax Jurisdiction)</p>
          <div className="space-y-2">
            {Object.entries(TAX_DATA).map(([code, t]) => (
              <button key={code} onClick={() => setCountry(code)}
                className={`flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-sm border transition-all text-left ${
                  country === code
                    ? 'border-green-400 bg-green-400/10 text-green-400'
                    : 'border-gray-200 dark:border-gray-700 hover:border-gray-400 dark:hover:border-gray-500'
                }`}>
                <span className="text-lg">{t.flag}</span>
                <div>
                  <p className="font-medium">{t.name}</p>
                  <p className="text-xs text-gray-400">{t.vat.name} {t.vat.rate}% · Income tax: {t.incomeTax[1]?.rate ?? 0}%+</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Budget manager */}
      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-5">
        <div className="flex items-center justify-between mb-4">
          <p className="text-sm font-semibold">Monthly Budget</p>
          <input type="month" value={activeMonth} onChange={e => setActiveMonth(e.target.value)}
            className="bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg px-3 py-1.5 text-sm outline-none focus:border-green-400" />
        </div>
        <div className="space-y-3">
          {EXPENSE_CATEGORIES.map(cat => {
            const spent = spending[cat] || 0
            const limit = monthBudgets[cat]
            const pct = limit ? Math.min((spent / limit) * 100, 100) : 0
            const over = limit && spent > limit
            return (
              <div key={cat} className="flex items-center gap-3">
                <span className="w-6 text-center">{CATEGORIES[cat]?.icon}</span>
                <span className="w-28 text-sm text-gray-600 dark:text-gray-400 shrink-0">{cat}</span>
                <div className="flex-1">
                  {limit && (
                    <div className="w-full bg-gray-100 dark:bg-gray-800 rounded-full h-1.5 mb-1.5">
                      <div className={`h-1.5 rounded-full transition-all ${over ? 'bg-red-400' : 'bg-green-400'}`}
                        style={{ width: `${pct}%` }} />
                    </div>
                  )}
                  <div className="flex items-center gap-3">
                    <input type="number" placeholder="Set limit..."
                      defaultValue={limit || ''}
                      onBlur={e => { if (e.target.value) setBudget(activeMonth, cat, +e.target.value) }}
                      className="w-32 bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg px-2 py-1 text-xs outline-none focus:border-green-400" />
                    {limit && (
                      <span className={`text-xs ${over ? 'text-red-400 font-semibold' : 'text-gray-400'}`}>
                        {fmt(spent)} / {fmt(limit)} {over ? '⚠ Over budget!' : `(${Math.round(pct)}%)`}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Tax info panel */}
      {taxInfo && (
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-5">
          <div className="flex items-center gap-2 mb-4">
            <span className="text-xl">{taxInfo.flag}</span>
            <p className="text-sm font-semibold">{taxInfo.name} — Tax Reference</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-5">
            <div className="bg-gray-50 dark:bg-gray-800/50 rounded-xl p-4">
              <p className="text-xs text-gray-400 uppercase tracking-widest font-mono mb-2">{taxInfo.vat.name}</p>
              <p className="text-3xl font-bold text-blue-400">{taxInfo.vat.rate}%</p>
              <p className="text-xs text-gray-400 mt-1">{taxInfo.vat.note}</p>
            </div>
            <div className="bg-gray-50 dark:bg-gray-800/50 rounded-xl p-4">
              <p className="text-xs text-gray-400 uppercase tracking-widest font-mono mb-2">Income Tax Brackets</p>
              <div className="space-y-1.5">
                {taxInfo.incomeTax.slice(0, 5).map((b, i) => (
                  <div key={i} className="flex justify-between text-xs">
                    <span className="text-gray-400">
                      {b.min.toLocaleString()} – {b.max === Infinity ? '∞' : b.max.toLocaleString()}
                    </span>
                    <span className={`font-mono font-semibold ${b.rate === 0 ? 'text-green-400' : b.rate > 30 ? 'text-red-400' : 'text-yellow-400'}`}>
                      {b.rate}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <p className="text-xs text-gray-400 uppercase tracking-widest font-mono mb-3">Tax by Category</p>
          <div className="space-y-2 mb-5">
            {Object.entries(taxInfo.categoryTax).map(([cat, info]) => (
              <div key={cat} className="flex items-start gap-3 bg-gray-50 dark:bg-gray-800/30 rounded-xl p-3">
                <span className="text-lg">{CATEGORIES[cat]?.icon || '◎'}</span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium">{cat}</span>
                    <span className={`font-mono text-xs font-semibold ${info.rate === 0 ? 'text-green-400' : info.rate > 20 ? 'text-red-400' : 'text-yellow-400'}`}>
                      {info.rate}%
                    </span>
                  </div>
                  <p className="text-xs text-gray-400 mt-0.5">{info.note}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="bg-green-400/5 border border-green-400/20 rounded-xl p-4">
            <p className="text-xs text-green-400 uppercase tracking-widest font-mono mb-3">
              💡 Smart Tax Saving Tips
            </p>
            <div className="space-y-2">
              {taxInfo.tips.map((tip, i) => (
                <div key={i} className="flex gap-2">
                  <span className="text-green-400 font-bold text-xs shrink-0 mt-0.5">{i + 1}.</span>
                  <p className="text-xs text-gray-400">{tip}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}