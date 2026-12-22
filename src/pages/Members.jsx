import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Lock, ShieldCheck } from 'lucide-react'
import { isSupabaseConfigured, supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'

export default function Members() {
  const { profile, refreshProfile } = useAuth()
  const navigate = useNavigate()
  const [initialized, setInitialized] = useState(true)
  const [checking, setChecking] = useState(true)

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [displayName, setDisplayName] = useState('')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (profile) {
      navigate('/dashboard')
      return
    }
    if (!isSupabaseConfigured) {
      setChecking(false)
      return
    }
    supabase.rpc('is_initialized').then(({ data }) => {
      setInitialized(Boolean(data))
      setChecking(false)
    })
  }, [profile, navigate])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setMessage('')
    setSubmitting(true)
    try {
      if (!initialized) {
        // First administrator one-time bootstrap
        const { data: authData, error: signUpErr } = await supabase.auth.signUp({ email, password })
        if (signUpErr) throw signUpErr
        if (!authData.session) {
          setMessage('Account created. Confirm your email in Supabase (or disable email confirmation temporarily), then sign in to complete setup.')
          setSubmitting(false)
          return
        }
        const { error: rpcErr } = await supabase.rpc('bootstrap_first_admin', {
          p_display_name: displayName || 'Founder',
        })
        if (rpcErr) throw rpcErr
        await refreshProfile()
        navigate('/dashboard')
      } else {
        const { data, error: signInErr } = await supabase.auth.signInWithPassword({ email, password })
        if (signInErr) throw signInErr
        // Edge case: user signed up earlier for bootstrap but had to confirm email first
        const { data: isInit } = await supabase.rpc('is_initialized')
        if (!isInit && data.session) {
          await supabase.rpc('bootstrap_first_admin', { p_display_name: 'Founder' })
        }
        await refreshProfile()
        navigate('/dashboard')
      }
    } catch (err) {
      setError(err.message || 'Authentication failed.')
    } finally {
      setSubmitting(false)
    }
  }

  if (checking) {
    return <div className="max-w-sm mx-auto py-20 text-center text-sm text-zinc-500">Checking status…</div>
  }

  if (!isSupabaseConfigured) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center space-y-3">
        <Lock className="w-8 h-8 mx-auto text-zinc-500" />
        <h1 className="text-xl font-semibold text-zinc-100">Members Portal</h1>
        <p className="text-sm text-zinc-500">
          Connect your Supabase environment variables to enable authentication and the administration dashboard.
        </p>
      </div>
    )
  }

  return (
    <div className="max-w-sm mx-auto px-4 py-20">
      <div className="rounded-2xl glass-panel-strong p-6 space-y-5 border border-white/10">
        <div className="space-y-1.5 text-center">
          <div className="w-10 h-10 mx-auto rounded-lg bg-gradient-to-br from-zyprux-pink/20 to-zyprux-violet/20 border border-white/10 flex items-center justify-center">
            {initialized ? <Lock className="w-5 h-5 text-zyprux-pink" /> : <ShieldCheck className="w-5 h-5 text-zyprux-cyan" />}
          </div>
          <h1 className="text-lg font-semibold text-zinc-100">
            {initialized ? 'Member Sign In' : 'Initialize First Administrator'}
          </h1>
          <p className="text-xs text-zinc-500">
            {initialized
              ? 'Authorized ZYPRUX Interactive members only.'
              : 'One-time setup. Once created, public registration is permanently disabled.'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {!initialized && (
            <div>
              <label className="block text-xs font-medium text-zinc-500 mb-1">Display Name</label>
              <input
                type="text"
                className="input-obsidian"
                placeholder="Founder"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                required
              />
            </div>
          )}
          <div>
            <label className="block text-xs font-medium text-zinc-500 mb-1">Email</label>
            <input
              type="email"
              className="input-obsidian"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-zinc-500 mb-1">Password</label>
            <input
              type="password"
              className="input-obsidian"
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          {error && <p className="text-xs text-red-400">{error}</p>}
          {message && <p className="text-xs text-emerald-400">{message}</p>}

          <button type="submit" disabled={submitting} className="btn-primary w-full">
            {submitting ? 'Please wait…' : initialized ? 'Sign In' : 'Create Admin Account'}
          </button>
        </form>
      </div>
    </div>
  )
}
