import { CURRENCIES } from '../data/currencies'

export const CATEGORIES = {
  'Food & Dining':  { icon: '🍽', color: '#ff8c42' },
  'Transport':      { icon: '🚗', color: '#00c9ff' },
  'Shopping':       { icon: '🛍', color: '#a78bfa' },
  'Entertainment':  { icon: '🎬', color: '#ffc742' },
  'Healthcare':     { icon: '🏥', color: '#ff5757' },
  'Utilities':      { icon: '💡', color: '#4fffb0' },
  'Housing':        { icon: '🏠', color: '#f97316' },
  'Salary':         { icon: '💼', color: '#4fffb0' },
  'Freelance':      { icon: '💻', color: '#22d3ee' },
  'Investment':     { icon: '📈', color: '#a78bfa' },
  'Other':          { icon: '◎',  color: '#8a90a4' },
}

export const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']

export function fmt(n, currency = 'USD', exchangeRates = {}) {
  const curr = CURRENCIES[currency] || CURRENCIES.USD
  const rate = exchangeRates[currency] || curr.rate
  const converted = Math.abs(n) * rate
  return curr.symbol + converted.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

export function fmtDate(d) {
  return new Date(d + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

export function getMonthKey(d) {
  const dt = new Date(d + 'T00:00:00')
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}`
}

export function getMonthLabel(k) {
  const [y, m] = k.split('-')
  return `${MONTHS[+m - 1]} ${y}`
}

export function computeSummary(transactions) {
  const now = new Date()
  const thisMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
  const lastMonth = now.getMonth() === 0
    ? `${now.getFullYear() - 1}-12`
    : `${now.getFullYear()}-${String(now.getMonth()).padStart(2, '0')}`
  const thisTxns = transactions.filter(t => getMonthKey(t.date) === thisMonth)
  const lastTxns = transactions.filter(t => getMonthKey(t.date) === lastMonth)
  const income  = thisTxns.filter(t => t.type === 'income').reduce((a, t) => a + t.amt, 0)
  const expense = thisTxns.filter(t => t.type === 'expense').reduce((a, t) => a + t.amt, 0)
  const lastIncome  = lastTxns.filter(t => t.type === 'income').reduce((a, t) => a + t.amt, 0)
  const lastExpense = lastTxns.filter(t => t.type === 'expense').reduce((a, t) => a + t.amt, 0)
  const balance = transactions.reduce((a, t) => a + (t.type === 'income' ? t.amt : -t.amt), 0)
  const savings = income > 0 ? Math.round(((income - expense) / income) * 100) : 0
  return { income, expense, balance, savings, lastIncome, lastExpense }
}

export function getFilteredTransactions(transactions, filters, sort) {
  let txns = [...transactions]
  if (filters.search) txns = txns.filter(t =>
    t.desc.toLowerCase().includes(filters.search.toLowerCase()) ||
    t.cat.toLowerCase().includes(filters.search.toLowerCase())
  )
  if (filters.type) txns = txns.filter(t => t.type === filters.type)
  if (filters.category) txns = txns.filter(t => t.cat === filters.category)
  if (filters.month) txns = txns.filter(t => getMonthKey(t.date) === filters.month)
  if (sort === 'date-desc') txns.sort((a, b) => b.date.localeCompare(a.date))
  else if (sort === 'date-asc') txns.sort((a, b) => a.date.localeCompare(b.date))
  else if (sort === 'amount-desc') txns.sort((a, b) => b.amt - a.amt)
  else if (sort === 'amount-asc') txns.sort((a, b) => a.amt - b.amt)
  return txns
}