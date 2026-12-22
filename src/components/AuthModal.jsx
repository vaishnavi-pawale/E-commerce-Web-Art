import { useState } from 'react'
import { X, LogOut, CheckCircle2 } from 'lucide-react'
import { useStore } from '../context/StoreContext'
import { supabase, isSupabaseConfigured } from '../lib/supabase'

export function AuthModal() {
  const { isAuthOpen, setIsAuthOpen, user, showToast } = useStore()
  const [mode, setMode] = useState('signin') // 'signin' | 'signup'
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fullName, setFullName] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState(null)

  if (!isAuthOpen) return null

  const close = () => {
    setIsAuthOpen(false)
    setMessage(null)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setMessage(null)

    if (!isSupabaseConfigured || !supabase) {
      setMessage({
        type: 'info',
        text: 'Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your .env file to enable live accounts.',
      })
      return
    }

    setLoading(true)
    try {
      if (mode === 'signup') {
        const { error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: { data: { full_name: fullName.trim() } },
        })
        if (error) throw error
        setMessage({
          type: 'ok',
          text: 'Account created! Please check your email to confirm your address.',
        })
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        })
        if (error) throw error
        showToast('Welcome back to The Orange boy memory shop!')
        close()
      }
    } catch (err) {
      setMessage({ type: 'error', text: err.message || 'Authentication failed.' })
    } finally {
      setLoading(false)
    }
  }

  const handleSignOut = async () => {
    if (!supabase) return
    await supabase.auth.signOut()
    showToast('Signed out successfully.')
    close()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
      <div className="fixed inset-0 bg-black/35 backdrop-blur-[1px]" onClick={close} />
      <div className="relative w-full max-w-[400px] bg-blush border border-blush-border rounded-[12px] shadow-2xl p-6 sm:p-7 z-10">
        <button
          type="button"
          onClick={close}
          aria-label="Close account modal"
          className="absolute right-4 top-4 p-1 text-ink-soft hover:text-ink"
        >
          <X className="w-5 h-5" strokeWidth={1.5} />
        </button>

        {user ? (
          <div className="text-center py-4">
            <CheckCircle2 className="w-10 h-10 text-forest mx-auto mb-3" strokeWidth={1.4} />
            <h2 className="font-serif text-[26px] text-ink">Your account</h2>
            <p className="mt-1 text-sm text-ink-soft">{user.email}</p>
            <p className="mt-3 text-xs text-ink-muted">
              Your shopping bag syncs automatically across devices with Supabase.
            </p>
            <button
              type="button"
              onClick={handleSignOut}
              className="mt-6 w-full h-10 rounded-[8px] border border-[#4e4542] text-sm text-ink flex items-center justify-center gap-2 hover:bg-forest hover:text-white transition-colors"
            >
              <LogOut className="w-4 h-4" strokeWidth={1.5} />
              Sign out
            </button>
          </div>
        ) : (
          <>
            <h2 className="font-serif text-[28px] font-normal text-ink">
              {mode === 'signin' ? 'Sign in' : 'Create account'}
            </h2>
            <p className="mt-1 text-[13px] text-ink-soft">
              Keep track of your orders and save tiny treasures to your bag.
            </p>

            <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
              {mode === 'signup' && (
                <div>
                  <label className="block text-xs text-ink-soft mb-1">Full name</label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Your name"
                    className="w-full h-10 px-3 bg-white border border-blush-border rounded-[8px] text-sm focus:outline-none focus:border-forest"
                  />
                </div>
              )}
              <div>
                <label className="block text-xs text-ink-soft mb-1">Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full h-10 px-3 bg-white border border-blush-border rounded-[8px] text-sm focus:outline-none focus:border-forest"
                />
              </div>
              <div>
                <label className="block text-xs text-ink-soft mb-1">Password</label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••"
                  className="w-full h-10 px-3 bg-white border border-blush-border rounded-[8px] text-sm focus:outline-none focus:border-forest"
                />
              </div>

              {message && (
                <p
                  className={`text-[12.5px] rounded-[8px] px-3 py-2 border ${
                    message.type === 'error'
                      ? 'bg-red-50 border-red-200 text-red-700'
                      : message.type === 'ok'
                        ? 'bg-green-50 border-green-200 text-forest'
                        : 'bg-blush-soft border-blush-border text-ink-soft'
                  }`}
                >
                  {message.text}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full h-11 rounded-[8px] bg-forest text-[#f7f3ee] text-sm hover:bg-forest-light transition-colors disabled:opacity-50"
              >
                {loading
                  ? 'Please wait…'
                  : mode === 'signin'
                    ? 'Sign in'
                    : 'Create account'}
              </button>
            </form>

            <div className="mt-4 text-center text-[13px] text-ink-soft">
              {mode === 'signin' ? (
                <button
                  type="button"
                  onClick={() => {
                    setMode('signup')
                    setMessage(null)
                  }}
                  className="underline underline-offset-4 hover:text-ink"
                >
                  New here? Create an account
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setMode('signin')
                    setMessage(null)
                  }}
                  className="underline underline-offset-4 hover:text-ink"
                >
                  Already have an account? Sign in
                </button>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
