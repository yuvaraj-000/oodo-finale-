import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { saveToken, saveUser } from '../lib/auth.js'
import { useTheme } from '../lib/ThemeContext.jsx'
import { useERP } from '../lib/ERPStore.jsx'

export default function Login() {
  const [role, setRole] = useState('admin')
  const [email, setEmail] = useState('admin@furnicore.com')
  const [password, setPassword] = useState('admin123')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const { isDark, toggleTheme } = useTheme()
  const { users } = useERP()

  function switchRole(r) {
    setRole(r)
    setEmail(r === 'admin' ? 'admin@furnicore.com' : 'sales@furnicore.com')
    setPassword(r === 'admin' ? 'admin123' : 'sales123')
    setError('')
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 800))
    
    try {
      // Find user in local store
      const user = users.find(u => u.email === email && (role === 'admin' ? password === 'admin123' : password === 'sales123'))
      
      if (!user) {
        throw new Error('Invalid email or password')
      }

      // Save auth data
      const token = 'demo-token-' + Date.now()
      saveToken(token)
      saveUser(user)
      
      // Navigate based on role
      if (user.role === 'ADMIN') {
        navigate('/dashboard')
      } else {
        navigate('/dashboard')
      }
    } catch (err) {
      setError(err.message || 'Invalid email or password')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center relative" style={{ background: isDark ? '#060b18' : 'linear-gradient(135deg, #f0f2ff 0%, #e8eeff 100%)', fontFamily: 'Inter, Manrope, sans-serif' }}>

      {/* Background glow */}
      {isDark && (
        <>
          <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 60% 50% at 30% 20%, rgba(0,229,255,0.06) 0%, transparent 60%)', pointerEvents: 'none' }} />
          <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 50% 60% at 80% 80%, rgba(139,92,246,0.07) 0%, transparent 60%)', pointerEvents: 'none' }} />
        </>
      )}

      {/* Theme toggle */}
      <button
        onClick={toggleTheme}
        className="fixed top-4 right-4 p-2.5 rounded-xl transition-all"
        style={{ background: isDark ? 'rgba(0,229,255,0.1)' : 'rgba(255,255,255,0.8)', border: isDark ? '1px solid rgba(0,229,255,0.2)' : '1px solid rgba(194,198,214,0.5)', color: isDark ? '#00E5FF' : '#2563EB', backdropFilter: 'blur(8px)' }}
      >
        <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>{isDark ? 'light_mode' : 'dark_mode'}</span>
      </button>

      <main className="relative z-10 w-full max-w-[460px] px-5">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl mb-4" style={{ background: isDark ? 'rgba(0,229,255,0.12)' : 'rgba(37,99,235,0.1)', border: isDark ? '1px solid rgba(0,229,255,0.3)' : '1px solid rgba(37,99,235,0.2)', boxShadow: isDark ? '0 0 20px rgba(0,229,255,0.2)' : 'none' }}>
            <span className="material-symbols-outlined" style={{ fontSize: '28px', color: isDark ? '#00E5FF' : '#2563EB' }}>precision_manufacturing</span>
          </div>
          <h1 className="gradient-heading" style={{ fontFamily: 'Poppins, Manrope, sans-serif', fontSize: '36px', fontWeight: '800' }}>Enterprise ERP</h1>
          <p style={{ fontSize: '17px', color: 'var(--text-secondary)', marginTop: '6px' }}>Sign in to access your operational suite</p>
        </div>

        {/* Card */}
        <div className="login-card rounded-2xl p-8">
          {/* Role toggle */}
          <div className="segmented-control-bg p-1 rounded-xl flex mb-6">
            {['admin', 'user'].map(r => (
              <button
                key={r}
                type="button"
                onClick={() => switchRole(r)}
                className="flex-1 py-2.5 rounded-lg transition-all duration-200"
                style={{
                  fontFamily: 'Inter, sans-serif',
                  fontSize: '15px',
                  fontWeight: role === r ? '700' : '500',
                  color: role === r ? (isDark ? '#00E5FF' : '#2563EB') : 'var(--text-secondary)',
                  ...(role === r ? {} : {}),
                }}
              >
                <span className={role === r ? 'active-segment rounded-lg py-1 px-3' : ''}>
                  {r === 'admin' ? 'Admin Login' : 'User Login'}
                </span>
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="space-y-5" noValidate>
            {error && (
              <div className="p-3 rounded-xl flex items-center gap-2" style={{ background: 'rgba(186,26,26,0.12)', border: '1px solid rgba(186,26,26,0.3)', color: '#ef4444', fontSize: '15px' }}>
                <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>error</span>
                {error}
              </div>
            )}

            {/* Email */}
            <div className="space-y-1.5">
              <label style={{ fontSize: '15px', fontWeight: '600', color: 'var(--text-secondary)', display: 'block' }}>Email Address</label>
              <div className="relative">
                <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2" style={{ fontSize: '20px', color: 'var(--text-muted)' }}>mail</span>
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  required
                  placeholder="name@company.com"
                  className="form-input"
                  style={{ paddingLeft: '44px' }}
                />
              </div>
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <label style={{ fontSize: '15px', fontWeight: '600', color: 'var(--text-secondary)' }}>Password</label>
                <button type="button" style={{ fontSize: '14px', color: isDark ? '#00E5FF' : '#2563EB', fontWeight: '600' }}>Forgot Password?</button>
              </div>
              <div className="relative">
                <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2" style={{ fontSize: '20px', color: 'var(--text-muted)' }}>lock</span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  required
                  placeholder="••••••••"
                  className="form-input"
                  style={{ paddingLeft: '44px', paddingRight: '48px' }}
                />
                <button type="button" onClick={() => setShowPassword(s => !s)} className="absolute right-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }}>
                  <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>{showPassword ? 'visibility_off' : 'visibility'}</span>
                </button>
              </div>
            </div>

            {/* Remember me */}
            <label className="flex items-center gap-2.5 cursor-pointer">
              <input type="checkbox" className="w-4 h-4 rounded" style={{ accentColor: isDark ? '#00E5FF' : '#2563EB' }} />
              <span style={{ fontSize: '15px', color: 'var(--text-secondary)', fontWeight: '500' }}>Keep me signed in</span>
            </label>

            {/* Submit */}
            <div className="pt-1 space-y-3">
              <button type="submit" disabled={loading} className="w-full py-3.5 btn-neon rounded-xl flex items-center justify-center gap-2" style={{ fontSize: '16px', fontWeight: '700' }}>
                {loading ? (
                  <>
                    <span className="material-symbols-outlined animate-spin" style={{ fontSize: '20px' }}>progress_activity</span>
                    Signing in…
                  </>
                ) : 'Login to Dashboard'}
              </button>
              <button type="button" className="w-full py-3.5 btn-outline rounded-xl" style={{ fontSize: '16px' }}>
                Create New Account
              </button>
            </div>
          </form>
        </div>

        <footer className="mt-6 text-center">
          <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>© 2026 Enterprise ERP. All rights reserved.</p>
          <div className="flex justify-center gap-5 mt-2">
            {['Privacy Policy', 'Terms of Service'].map(l => (
              <a key={l} href="#" style={{ fontSize: '13px', color: 'var(--text-muted)', fontWeight: '500' }} className="hover:text-primary transition-colors">{l}</a>
            ))}
          </div>
        </footer>
      </main>
    </div>
  )
}
