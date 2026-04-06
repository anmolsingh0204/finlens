import { useState } from 'react'
import useStore from '../store/useStore'
import { getFilteredTransactions, fmtDate, getMonthKey, getMonthLabel, CATEGORIES } from '../utils/helpers'
import { useFmt } from '../utils/useFmt'
import { TAX_DATA } from '../data/taxes'

const CATEGORY_LIST = Object.keys(CATEGORIES)

function Modal({ txn, onClose, onSave, country }) {
  const fmt = useFmt()
  const [form, setForm] = useState(txn || {
    desc: '', amt: '', cat: 'Food & Dining', type: 'expense',
    date: new Date().toISOString().slice(0, 10)
  })
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))
  const taxInfo = TAX_DATA[country]
  const taxRate = taxInfo?.categoryTax[form.cat]?.rate || 0
  const taxAmt = form.amt ? (+form.amt * taxRate / 100) : 0

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50" onClick={onClose}>
      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6 w-full max-w-md mx-4" onClick={e => e.stopPropagation()}>
        <h2 className="text-lg font-bold mb-5">{txn ? 'Edit Transaction' : 'Add Transaction'}</h2>
        <div className="space-y-3">
          <div>
            <label className="text-xs text-gray-400 uppercase tracking-widest font-mono">Description</label>
            <input value={form.desc} onChange={e => set('desc', e.target.value)}
              className="w-full mt-1 bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg px-3 py-2 text-sm outline-none focus:border-green-400"
              placeholder="e.g. Grocery run" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-gray-400 uppercase tracking-widest font-mono">Amount</label>
              <input type="number" value={form.amt} onChange={e => set('amt', e.target.value)}
                className="w-full mt-1 bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg px-3 py-2 text-sm outline-none focus:border-green-400"
                placeholder="0.00" />
            </div>
            <div>
              <label className="text-xs text-gray-400 uppercase tracking-widest font-mono">Date</label>
              <input type="date" value={form.date} onChange={e => set('date', e.target.value)}
                className="w-full mt-1 bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg px-3 py-2 text-sm outline-none focus:border-green-400" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-gray-400 uppercase tracking-widest font-mono">Category</label>
              <select value={form.cat} onChange={e => set('cat', e.target.value)}
                className="w-full mt-1 bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg px-3 py-2 text-sm outline-none focus:border-green-400">
                {CATEGORY_LIST.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs text-gray-400 uppercase tracking-widest font-mono">Type</label>
              <select value={form.type} onChange={e => set('type', e.target.value)}
                className="w-full mt-1 bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg px-3 py-2 text-sm outline-none focus:border-green-400">
                <option value="expense">Expense</option>
                <option value="income">Income</option>
              </select>
            </div>
          </div>

          {/* Tax hint in modal */}
          {form.type === 'expense' && form.amt && taxRate > 0 && (
            <div className="bg-yellow-400/5 border border-yellow-400/20 rounded-xl px-3 py-2.5">
              <p className="text-xs text-yellow-400 font-mono">
                💡 Estimated {taxInfo?.vat?.name || 'tax'}: {taxRate}%
                {taxAmt > 0 && ` ≈ ${fmt(taxAmt)}`}
              </p>
              <p className="text-xs text-gray-400 mt-0.5">{taxInfo?.categoryTax[form.cat]?.note}</p>
            </div>
          )}
        </div>

        <div className="flex gap-2 mt-6">
          <button onClick={onClose} className="flex-1 py-2 rounded-lg border border-gray-200 dark:border-gray-700 text-sm hover:bg-gray-100 dark:hover:bg-gray-800 transition-all">Cancel</button>
          <button onClick={() => { if (form.desc && form.amt) onSave({ ...form, amt: +form.amt }) }}
            className="flex-1 py-2 rounded-lg bg-green-400 text-gray-950 text-sm font-semibold hover:bg-green-300 transition-all">
            {txn ? 'Save Changes' : 'Add'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default function Transactions() {
  const { transactions, role, filters, sort, country, setFilter, setSort, addTransaction, updateTransaction, deleteTransaction } = useStore()
  const [modal, setModal] = useState(null)
  const fmt = useFmt()
  const isAdmin = role === 'admin'
  const taxInfo = TAX_DATA[country]

  const filtered = getFilteredTransactions(transactions, filters, sort)
  const months = [...new Set(transactions.map(t => getMonthKey(t.date)))].sort().reverse()

  const exportCSV = () => {
    const rows = [['Date','Description','Category','Type','Amount (USD)','Tax Rate','Tax Note'],
      ...filtered.map(t => {
        const tax = taxInfo?.categoryTax[t.cat]
        return [t.date, t.desc, t.cat, t.type, t.amt, tax?.rate || 0, tax?.note || '']
      })]
    const blob = new Blob([rows.map(r => r.join(',')).join('\n')], { type: 'text/csv' })
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'transactions.csv'; a.click()
  }

  return (
    <div className="space-y-6">
      {modal && (
        <Modal
          txn={modal === 'add' ? null : modal}
          country={country}
          onClose={() => setModal(null)}
          onSave={data => { modal === 'add' ? addTransaction(data) : updateTransaction(modal.id, data); setModal(null) }}
        />
      )}

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Transactions</h1>
          <p className="text-sm text-gray-400 mt-1">{filtered.length} records</p>
        </div>
        <div className="flex gap-2">
          {isAdmin && (
            <>
              <button onClick={exportCSV} className="px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 text-sm hover:bg-gray-100 dark:hover:bg-gray-800 transition-all">↓ CSV</button>
              <button onClick={() => setModal('add')} className="px-4 py-2 rounded-lg bg-green-400 text-gray-950 text-sm font-semibold hover:bg-green-300 transition-all">+ Add</button>
            </>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <input placeholder="Search..." value={filters.search} onChange={e => setFilter('search', e.target.value)}
          className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl px-3 py-2 text-sm outline-none focus:border-green-400 col-span-2 lg:col-span-1" />
        <select value={filters.type} onChange={e => setFilter('type', e.target.value)}
          className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl px-3 py-2 text-sm outline-none focus:border-green-400">
          <option value="">All Types</option>
          <option value="income">Income</option>
          <option value="expense">Expense</option>
        </select>
        <select value={filters.category} onChange={e => setFilter('category', e.target.value)}
          className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl px-3 py-2 text-sm outline-none focus:border-green-400">
          <option value="">All Categories</option>
          {CATEGORY_LIST.map(c => <option key={c}>{c}</option>)}
        </select>
        <select value={filters.month} onChange={e => setFilter('month', e.target.value)}
          className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl px-3 py-2 text-sm outline-none focus:border-green-400">
          <option value="">All Months</option>
          {months.map(m => <option key={m} value={m}>{getMonthLabel(m)}</option>)}
        </select>
      </div>

      <div className="flex items-center gap-2 text-xs text-gray-400">
        <span className="font-mono uppercase tracking-widest">Sort:</span>
        {[['date-desc','Newest'],['date-asc','Oldest'],['amount-desc','Highest'],['amount-asc','Lowest']].map(([val, label]) => (
          <button key={val} onClick={() => setSort(val)}
            className={`px-2.5 py-1 rounded-lg transition-all ${sort === val ? 'bg-green-400/20 text-green-400' : 'hover:text-gray-700 dark:hover:text-gray-200'}`}>
            {label}
          </button>
        ))}
      </div>

      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl overflow-hidden">
        {filtered.length === 0 ? (
          <div className="text-center py-16 text-gray-400">
            <p className="text-3xl mb-2">◎</p>
            <p className="text-sm">No transactions match your filters</p>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 dark:border-gray-800">
                <th className="text-left px-5 py-3 text-xs text-gray-400 font-mono uppercase tracking-widest">Date</th>
                <th className="text-left px-5 py-3 text-xs text-gray-400 font-mono uppercase tracking-widest">Description</th>
                <th className="text-left px-5 py-3 text-xs text-gray-400 font-mono uppercase tracking-widest hidden md:table-cell">Category</th>
                <th className="text-left px-5 py-3 text-xs text-gray-400 font-mono uppercase tracking-widest hidden lg:table-cell">Tax</th>
                <th className="text-right px-5 py-3 text-xs text-gray-400 font-mono uppercase tracking-widest">Amount</th>
                {isAdmin && <th className="px-5 py-3"></th>}
              </tr>
            </thead>
            <tbody>
              {filtered.map(t => {
                const tax = taxInfo?.categoryTax[t.cat]
                return (
                  <tr key={t.id} className="border-b border-gray-50 dark:border-gray-800/50 last:border-0 hover:bg-gray-50 dark:hover:bg-gray-800/30 transition-all">
                    <td className="px-5 py-3 text-gray-400 whitespace-nowrap">{fmtDate(t.date)}</td>
                    <td className="px-5 py-3 font-medium">
                      <div className="flex items-center gap-2">
                        <span>{CATEGORIES[t.cat]?.icon || '◎'}</span>
                        <span>{t.desc}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3 hidden md:table-cell">
                      <span className="px-2 py-0.5 rounded-full text-xs font-medium"
                        style={{ background: (CATEGORIES[t.cat]?.color || '#8a90a4') + '22', color: CATEGORIES[t.cat]?.color || '#8a90a4' }}>
                        {t.cat}
                      </span>
                    </td>
                    <td className="px-5 py-3 hidden lg:table-cell">
                      {t.type === 'expense' && tax && (
                        <span className="text-xs text-yellow-400 font-mono" title={tax.note}>{tax.rate}%</span>
                      )}
                    </td>
                    <td className={`px-5 py-3 text-right font-mono font-semibold ${t.type === 'income' ? 'text-green-400' : 'text-red-400'}`}>
                      {t.type === 'income' ? '+' : '-'}{fmt(t.amt)}
                    </td>
                    {isAdmin && (
                      <td className="px-5 py-3">
                        <div className="flex gap-2 justify-end">
                          <button onClick={() => setModal(t)} className="text-xs text-gray-400 hover:text-blue-400 transition-all">Edit</button>
                          <button onClick={() => deleteTransaction(t.id)} className="text-xs text-gray-400 hover:text-red-400 transition-all">Del</button>
                        </div>
                      </td>
                    )}
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}