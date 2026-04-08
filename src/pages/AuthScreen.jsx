import { useState } from 'react'
import Icon from '../components/Icon'
import { S } from '../styles/styles'

export default function AuthScreen({ onSignInEmail, onSignUpEmail, onSignInGoogle, loading, error, setError }) {
  const [mode,     setMode]     = useState('login')
  const [email,    setEmail]    = useState('')
  const [password, setPassword] = useState('')
  const [name,     setName]     = useState('')

  const submit = () => {
    setError('')
    if (!email || !password) { setError('Please fill in all fields.'); return }
    if (mode === 'register' && !name) { setError('Name is required.'); return }
    if (mode === 'login') onSignInEmail(email, password)
    else onSignUpEmail(email, password, name)
  }

  return (
    <div style={{
      minHeight: '100vh', background: '#0a0f1e',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontFamily: "'DM Sans','Segoe UI',sans-serif", position: 'relative', overflow: 'hidden',
    }}>
      <div style={{ position: 'absolute', top: '-20%', left: '-10%', width: 600, height: 600, borderRadius: '50%', background: 'radial-gradient(circle,rgba(99,102,241,0.15),transparent 70%)', pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', bottom: '-20%', right: '-10%', width: 500, height: 500, borderRadius: '50%', background: 'radial-gradient(circle,rgba(139,92,246,0.12),transparent 70%)', pointerEvents: 'none' }} />

      <div style={{ width: 'min(420px,92vw)', position: 'relative' }}>
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{ width: 56, height: 56, borderRadius: 16, background: 'linear-gradient(135deg,#6366f1,#818cf8)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 14px', boxShadow: '0 0 40px rgba(99,102,241,0.4)' }}>
            <Icon name="folder" size={28} color="#fff" />
          </div>
          <div style={{ fontSize: 22, fontWeight: 800, color: '#e2e8f0', letterSpacing: '-0.5px' }}>DocVault <span style={{ color: '#818cf8' }}>DMS</span></div>
          <div style={{ color: '#64748b', fontSize: 13, marginTop: 4 }}>Document Management System</div>
        </div>

        <div style={{ background: 'rgba(15,23,42,0.85)', border: '1px solid rgba(99,102,241,0.2)', borderRadius: 20, padding: 32, backdropFilter: 'blur(20px)' }}>
          <div style={{ display: 'flex', background: 'rgba(99,102,241,0.08)', borderRadius: 10, padding: 3, marginBottom: 24, gap: 3 }}>
            {['login', 'register'].map(m => (
              <button key={m} onClick={() => { setMode(m); setError('') }} style={{ flex: 1, padding: '8px', borderRadius: 8, border: 'none', cursor: 'pointer', fontSize: 13.5, fontWeight: 600, background: mode === m ? 'linear-gradient(135deg,#6366f1,#818cf8)' : 'transparent', color: mode === m ? '#fff' : '#64748b', transition: 'all 0.2s' }}>
                {m === 'login' ? 'Sign In' : 'Register'}
              </button>
            ))}
          </div>

          {mode === 'register' && (
            <div style={{ marginBottom: 14 }}>
              <label style={{ fontSize: 12, color: '#64748b', display: 'block', marginBottom: 6 }}>Full Name</label>
              <input style={S.input} placeholder="Your name" value={name} onChange={e => setName(e.target.value)} onKeyDown={e => e.key === 'Enter' && submit()} />
            </div>
          )}
          <div style={{ marginBottom: 14 }}>
            <label style={{ fontSize: 12, color: '#64748b', display: 'block', marginBottom: 6 }}>Email Address</label>
            <input style={S.input} placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)} onKeyDown={e => e.key === 'Enter' && submit()} />
          </div>
          <div style={{ marginBottom: 18 }}>
            <label style={{ fontSize: 12, color: '#64748b', display: 'block', marginBottom: 6 }}>Password</label>
            <input style={S.input} type="password" placeholder="••••••••" value={password} onChange={e => setPassword(e.target.value)} onKeyDown={e => e.key === 'Enter' && submit()} />
          </div>

          {error && <div style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: 8, padding: '9px 14px', fontSize: 12.5, color: '#ef4444', marginBottom: 14 }}>{error}</div>}

          <button onClick={submit} disabled={loading} style={{ ...S.btn('primary'), width: '100%', justifyContent: 'center', padding: '11px', fontSize: 14, borderRadius: 12, opacity: loading ? 0.7 : 1 }}>
            {loading ? 'Please wait…' : mode === 'login' ? 'Sign In' : 'Create Account'}
          </button>

          <div style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '18px 0' }}>
            <div style={{ flex: 1, height: 1, background: 'rgba(99,102,241,0.15)' }} />
            <span style={{ fontSize: 12, color: '#475569' }}>or</span>
            <div style={{ flex: 1, height: 1, background: 'rgba(99,102,241,0.15)' }} />
          </div>

          <button onClick={onSignInGoogle} disabled={loading} style={{ width: '100%', padding: '11px', borderRadius: 12, border: '1px solid rgba(99,102,241,0.2)', background: 'rgba(255,255,255,0.04)', color: '#e2e8f0', fontSize: 14, fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, transition: 'all 0.2s', opacity: loading ? 0.7 : 1 }}>
            <svg width="18" height="18" viewBox="0 0 18 18">
              <path fill="#4285F4" d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844c-.209 1.125-.843 2.078-1.796 2.717v2.258h2.908c1.702-1.567 2.684-3.875 2.684-6.615z"/>
              <path fill="#34A853" d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18z"/>
              <path fill="#FBBC05" d="M3.964 10.71A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.71V4.958H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.042l3.007-2.332z"/>
              <path fill="#EA4335" d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.958L3.964 7.29C4.672 5.163 6.656 3.58 9 3.58z"/>
            </svg>
            Continue with Google
          </button>
        </div>
      </div>
    </div>
  )
}
