import { useState, useEffect } from 'react'
import Sidebar from './components/Sidebar'
import Dashboard from './components/Dashboard'
import Transactions from './components/Transactions'
import Insights from './components/Insights'
import Settings from './components/Settings'
import Auth from './components/Auth'
import useStore from './store/useStore'

export default function App() {
  const [activeSection, setActiveSection] = useState('dashboard')
  const { theme, guestMode, fetchRates } = useStore()

  useEffect(() => { fetchRates() }, [])

  if (!guestMode) return <Auth />

  return (
    <div className={theme === 'dark' ? 'dark' : ''}>
      <div className="flex min-h-screen bg-gray-50 dark:bg-gray-950 text-gray-900 dark:text-gray-100">
        <Sidebar activeSection={activeSection} setActiveSection={setActiveSection} />
        <main className="flex-1 ml-56 p-8">
          {activeSection === 'dashboard'    && <Dashboard setActiveSection={setActiveSection} />}
          {activeSection === 'transactions' && <Transactions />}
          {activeSection === 'insights'     && <Insights />}
          {activeSection === 'settings'     && <Settings />}
        </main>
      </div>
    </div>
  )
}