import { create } from 'zustand'
import { persist } from 'zustand/middleware'

const seed = [
  { id: 1,  desc: 'Monthly Salary',    cat: 'Salary',        type: 'income',  amt: 5200, date: '2025-01-01' },
  { id: 2,  desc: 'Rent Payment',      cat: 'Housing',       type: 'expense', amt: 1400, date: '2025-01-02' },
  { id: 3,  desc: 'Grocery Store',     cat: 'Food & Dining', type: 'expense', amt: 187,  date: '2025-01-05' },
  { id: 4,  desc: 'Netflix',           cat: 'Entertainment', type: 'expense', amt: 15,   date: '2025-01-07' },
  { id: 5,  desc: 'Freelance Project', cat: 'Freelance',     type: 'income',  amt: 900,  date: '2025-01-10' },
  { id: 6,  desc: 'Electricity Bill',  cat: 'Utilities',     type: 'expense', amt: 92,   date: '2025-01-12' },
  { id: 7,  desc: 'Uber Rides',        cat: 'Transport',     type: 'expense', amt: 54,   date: '2025-01-15' },
  { id: 8,  desc: 'Doctor Visit',      cat: 'Healthcare',    type: 'expense', amt: 120,  date: '2025-01-18' },
  { id: 9,  desc: 'Monthly Salary',    cat: 'Salary',        type: 'income',  amt: 5200, date: '2025-02-01' },
  { id: 10, desc: 'Rent Payment',      cat: 'Housing',       type: 'expense', amt: 1400, date: '2025-02-02' },
  { id: 11, desc: 'Supermarket',       cat: 'Food & Dining', type: 'expense', amt: 162,  date: '2025-02-06' },
  { id: 12, desc: 'Dividend Income',   cat: 'Investment',    type: 'income',  amt: 340,  date: '2025-02-10' },
  { id: 13, desc: 'Clothing Store',    cat: 'Shopping',      type: 'expense', amt: 195,  date: '2025-02-14' },
  { id: 14, desc: 'Monthly Salary',    cat: 'Salary',        type: 'income',  amt: 5200, date: '2025-03-01' },
  { id: 15, desc: 'Rent Payment',      cat: 'Housing',       type: 'expense', amt: 1400, date: '2025-03-03' },
  { id: 16, desc: 'Freelance Project', cat: 'Freelance',     type: 'income',  amt: 1200, date: '2025-03-07' },
  { id: 17, desc: 'Grocery Shopping',  cat: 'Food & Dining', type: 'expense', amt: 210,  date: '2025-03-09' },
  { id: 18, desc: 'Cinema Tickets',    cat: 'Entertainment', type: 'expense', amt: 55,   date: '2025-03-15' },
  { id: 19, desc: 'Monthly Salary',    cat: 'Salary',        type: 'income',  amt: 5200, date: '2025-04-01' },
  { id: 20, desc: 'Rent Payment',      cat: 'Housing',       type: 'expense', amt: 1400, date: '2025-04-02' },
  { id: 21, desc: 'Investment Return', cat: 'Investment',    type: 'income',  amt: 520,  date: '2025-04-10' },
  { id: 22, desc: 'Monthly Salary',    cat: 'Salary',        type: 'income',  amt: 5200, date: '2025-05-01' },
  { id: 23, desc: 'Rent Payment',      cat: 'Housing',       type: 'expense', amt: 1400, date: '2025-05-02' },
  { id: 24, desc: 'Shopping Mall',     cat: 'Shopping',      type: 'expense', amt: 320,  date: '2025-05-14' },
  { id: 25, desc: 'Monthly Salary',    cat: 'Salary',        type: 'income',  amt: 5200, date: '2025-06-01' },
  { id: 26, desc: 'Rent Payment',      cat: 'Housing',       type: 'expense', amt: 1400, date: '2025-06-02' },
  { id: 27, desc: 'Dividend Income',   cat: 'Investment',    type: 'income',  amt: 390,  date: '2025-06-09' },
  { id: 28, desc: 'Concert Tickets',   cat: 'Entertainment', type: 'expense', amt: 140,  date: '2025-06-16' },
  { id: 29, desc: 'Car Maintenance',   cat: 'Transport',     type: 'expense', amt: 220,  date: '2025-06-19' },
]

const useStore = create(persist(
  (set, get) => ({
    // Auth (local simulation)
    user: null,
    guestMode: false,

    // Settings
    currency: 'USD',
    country: 'US',
    exchangeRates: {},
    role: 'viewer',
    theme: 'dark',

    // Data
    transactions: seed,
    budgets: {},
    filters: { search: '', type: '', category: '', month: '' },
    sort: 'date-desc',

    // Auth actions
    setGuestMode: (v) => set({ guestMode: v }),
    setUser: (user) => set({ user }),
    signOut: () => set({
      user: null, guestMode: false,
      transactions: seed, budgets: {},
      role: 'viewer', currency: 'USD', country: 'US'
    }),

    // Fetch live exchange rates (free, no key)
    fetchRates: async () => {
      try {
        const res = await fetch('https://open.er-api.com/v6/latest/USD')
        const data = await res.json()
        if (data.rates) set({ exchangeRates: data.rates })
      } catch { /* use static fallback */ }
    },

    // Settings
    setRole: (role) => set({ role }),
    setTheme: (theme) => set({ theme }),
    setCurrency: (currency) => set({ currency }),
    setCountry: (country) => set({ country }),

    // Filters
    setFilter: (key, val) => set(s => ({ filters: { ...s.filters, [key]: val } })),
    setSort: (sort) => set({ sort }),

    // Transactions (localStorage only for now)
    addTransaction: (txn) => set(s => ({
      transactions: [{ ...txn, id: Date.now() }, ...s.transactions]
    })),
    updateTransaction: (id, data) => set(s => ({
      transactions: s.transactions.map(t => t.id === id ? { ...t, ...data } : t)
    })),
    deleteTransaction: (id) => set(s => ({
      transactions: s.transactions.filter(t => t.id !== id)
    })),

    // Budgets
    setBudget: (month, category, amount) => set(s => ({
      budgets: {
        ...s.budgets,
        [month]: { ...(s.budgets[month] || {}), [category]: amount }
      }
    })),
  }),
  {
    name: 'finlens-storage',
    partialize: s => ({
      theme: s.theme, currency: s.currency, country: s.country,
      transactions: s.transactions, budgets: s.budgets,
      role: s.role, guestMode: s.guestMode,
    }),
  }
))

export default useStore