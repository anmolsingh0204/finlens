import { useState } from 'react'
import useStore from '../store/useStore'

export default function Auth() {
  const [mode, setMode] = useState('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const { setGuestMode } = useStore()

  // Simple local auth simulation — no backend needed for demo
  const handle = () => {
    if (!email || !password) return
    // In a real app this would call Supabase — for demo we just enter the app
    setGuestMode(true)
  }

  return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-2 mb-2">
            <span className="text-green-400 text-3xl">◈</span>
            <span className="text-3xl font-bold text-white tracking-tight">Finlens</span>
          </div>
          <p className="text-gray-400 text-sm">Track finances · Save smarter · Understand your taxes</p>
        </div>

        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-8">
          <div className="flex gap-1 mb-6 bg-gray-800 rounded-xl p-1">
            {[['login','Sign In'],['signup','Sign Up']].map(([m, label]) => (
              <button key={m} onClick={() => setMode(m)}
                className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${
                  mode === m ? 'bg-green-400 text-gray-950' : 'text-gray-400 hover:text-white'
                }`}>{label}</button>
            ))}
          </div>

          <div className="space-y-4">
            <div>
              <label className="text-xs text-gray-400 uppercase tracking-widest font-mono">Email</label>
              <input type="email" value={email} onChange={e => setEmail(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handle()}
                placeholder="you@example.com"
                className="w-full mt-1 bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-sm text-white outline-none focus:border-green-400 transition-all" />
            </div>
            <div>
              <label className="text-xs text-gray-400 uppercase tracking-widest font-mono">Password</label>
              <input type="password" value={password} onChange={e => setPassword(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handle()}
                placeholder="••••••••"
                className="w-full mt-1 bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-sm text-white outline-none focus:border-green-400 transition-all" />
            </div>

            <button onClick={handle} disabled={!email || !password}
              className="w-full py-3 bg-green-400 text-gray-950 font-semibold rounded-xl hover:bg-green-300 transition-all disabled:opacity-40 disabled:cursor-not-allowed">
              {mode === 'login' ? 'Sign In' : 'Create Account'}
            </button>
          </div>

          <div className="mt-4 pt-4 border-t border-gray-800">
            <button onClick={() => setGuestMode(true)}
              className="w-full py-2.5 text-sm text-gray-400 hover:text-white border border-gray-700 rounded-xl hover:border-gray-500 transition-all">
              Continue as Guest (data saved locally)
            </button>
            <p className="text-center text-xs text-gray-600 mt-3">
              All data stored in your browser · No server required
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}