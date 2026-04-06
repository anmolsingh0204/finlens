import useStore from '../store/useStore'

const navItems = [
  { id: 'dashboard',    label: 'Overview',      icon: '◉' },
  { id: 'transactions', label: 'Transactions',  icon: '⇌' },
  { id: 'insights',     label: 'Insights',      icon: '◎' },
  { id: 'settings',     label: 'Settings',      icon: '⚙' },
]

export default function Sidebar({ activeSection, setActiveSection }) {
  const { role, setRole, theme, setTheme, user, signOut, guestMode } = useStore()

  return (
    <aside className="fixed top-0 left-0 h-full w-56 bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 flex flex-col z-50">
      <div className="px-5 py-6 border-b border-gray-200 dark:border-gray-800">
        <div className="flex items-center gap-2">
          <span className="text-green-400 text-xl">◈</span>
          <span className="font-bold text-lg tracking-tight">Finlens</span>
        </div>
        {user && (
          <p className="text-xs text-gray-400 mt-1 truncate">{user.email}</p>
        )}
        {guestMode && (
          <p className="text-xs text-yellow-400 mt-1">Guest mode</p>
        )}
      </div>

      <nav className="flex-1 p-3 flex flex-col gap-1">
        {navItems.map(item => (
          <button key={item.id} onClick={() => setActiveSection(item.id)}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium w-full text-left transition-all
              ${activeSection === item.id
                ? 'bg-green-400/10 text-green-400'
                : 'text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-gray-100'
              }`}>
            <span>{item.icon}</span>
            <span>{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="p-4 border-t border-gray-200 dark:border-gray-800 flex flex-col gap-3">
        <div>
          <p className="text-xs text-gray-400 uppercase tracking-widest mb-1 font-mono">Role</p>
          <select value={role} onChange={e => setRole(e.target.value)}
            className="w-full bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg px-3 py-1.5 text-sm text-gray-700 dark:text-gray-300 outline-none cursor-pointer">
            <option value="viewer">👁 Viewer</option>
            <option value="admin">⚡ Admin</option>
          </select>
        </div>

        <button onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          className="flex items-center justify-between px-3 py-2 rounded-lg bg-gray-100 dark:bg-gray-800 text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100 transition-all">
          <span>Theme</span>
          <span>{theme === 'dark' ? '☀' : '☽'}</span>
        </button>

        {user ? (
          <button onClick={signOut}
            className="px-3 py-2 rounded-lg text-sm text-red-400 border border-red-400/20 hover:bg-red-400/10 transition-all">
            Sign Out
          </button>
        ) : (
          <button onClick={() => useStore.getState().setGuestMode(false)}
            className="px-3 py-2 rounded-lg text-sm text-green-400 border border-green-400/20 hover:bg-green-400/10 transition-all">
            Sign In
          </button>
        )}
      </div>
    </aside>
  )
}