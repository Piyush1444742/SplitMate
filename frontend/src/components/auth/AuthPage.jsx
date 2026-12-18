import { useState } from 'react'
import { ArrowLeft, ArrowRight, CheckCircle2, LockKeyhole, Mail, ShieldCheck, Wallet } from 'lucide-react'
import { getApiError, login, register, verifyOtp } from '../../api/api'

export default function AuthPage({ onAuthenticated }) {
  const [mode, setMode] = useState('login')
  const [step, setStep] = useState('form')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [otp, setOtp] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const submit = async e => {
    e.preventDefault()
    setError('')
    setNotice('')
    setBusy(true)

    try {
      if (mode === 'register' && step === 'form') {
        if (password !== confirm) throw new Error('Passwords do not match.')
        const result = await register({ name, email, password })
        setStep('otp')
        setNotice(result.message || 'OTP sent. Check your email.')
      } else if (mode === 'register') {
        const result = await verifyOtp({ email, otp })
        localStorage.setItem('splitmate_token', result.token)
        onAuthenticated(result.user)
      } else {
        const result = await login({ email, password })
        localStorage.setItem('splitmate_token', result.token)
        onAuthenticated(result.user)
      }
    } catch (err) {
      setError(err?.response?.data?.message || err.message || getApiError(err))
    } finally {
      setBusy(false)
    }
  }

  const switchMode = next => {
    setMode(next)
    setStep('form')
    setError('')
    setNotice('')
    setOtp('')
  }

  return (
    <div className="auth-screen">
      <div className="auth-card">
        <div className="auth-brand">
          <div className="auth-logo">
            <Wallet size={24} />
          </div>
          <span>SplitMate <b>Living</b></span>
        </div>

        <div className="auth-heading">
          <div className="auth-kicker">
            <ShieldCheck size={15} /> YOUR SHARED SPACE, SIMPLIFIED
          </div>
          <h1>
            {mode === 'login' ? 'Welcome back' : step === 'otp' ? 'Verify your email' : 'Create your account'}
          </h1>
          <p>
            {mode === 'login'
              ? 'Sign in to manage your household expenses.'
              : step === 'otp'
                ? `Enter the six-digit code sent to ${email}.`
                : 'Create an account to get started with SplitMate Living.'}
          </p>
        </div>

        {error && <div className="auth-message auth-message--error">{error}</div>}
        {notice && <div className="auth-message auth-message--success">{notice}</div>}

        <form onSubmit={submit} className="auth-form">
          {mode === 'register' && step === 'form' && (
            <label>
              Full name
              <input
                value={name}
                onChange={e => setName(e.target.value)}
                autoComplete="name"
                placeholder="Your name"
                required
                maxLength={100}
              />
            </label>
          )}

          {step !== 'otp' && (
            <label>
              Email address
              <div className="auth-input-icon">
                <Mail size={17} />
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  autoComplete="email"
                  placeholder="you@example.com"
                  required
                  maxLength={190}
                />
              </div>
            </label>
          )}

          {mode !== 'register' && (
            <label>
              Password
              <div className="auth-input-icon">
                <LockKeyhole size={17} />
                <input
                  type="password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  required
                />
              </div>
            </label>
          )}

          {mode === 'register' && step === 'form' && (
            <>
              <label>
                Password
                <div className="auth-input-icon">
                  <LockKeyhole size={17} />
                  <input
                    type="password"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    autoComplete="new-password"
                    minLength={8}
                    maxLength={72}
                    placeholder="At least 8 characters"
                    required
                  />
                </div>
              </label>

              <label>
                Confirm password
                <input
                  type="password"
                  value={confirm}
                  onChange={e => setConfirm(e.target.value)}
                  autoComplete="new-password"
                  minLength={8}
                  maxLength={72}
                  placeholder="Re-enter password"
                  required
                />
              </label>
            </>
          )}

          {mode === 'register' && step === 'otp' && (
            <label>
              6-digit email OTP
              <input
                className="auth-otp"
                inputMode="numeric"
                pattern="[0-9]{6}"
                maxLength={6}
                value={otp}
                onChange={e => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="000000"
                required
              />
            </label>
          )}

          <button className="auth-submit" disabled={busy}>
            {busy
              ? 'Please wait…'
              : mode === 'login'
                ? 'Sign in'
                : step === 'otp'
                  ? 'Verify & continue'
                  : 'Send verification code'}
            <ArrowRight size={17} />
          </button>
        </form>

        {mode === 'register' && step === 'otp' && (
          <button
            className="auth-back"
            onClick={() => {
              setStep('form')
              setOtp('')
              setError('')
            }}
          >
            <ArrowLeft size={15} /> Back to registration
          </button>
        )}

        <div className="auth-switch">
          {mode === 'login' ? (
            <>
              New to SplitMate? <button onClick={() => switchMode('register')}>Create an account</button>
            </>
          ) : (
            <>
              Already have an account? <button onClick={() => switchMode('login')}>Sign in</button>
            </>
          )}
        </div>

        <div className="auth-secure">
          <CheckCircle2 size={14} /> Your account credentials are protected.
        </div>
      </div>

      <div className="auth-side-note">Split expenses. Keep things fair.</div>
    </div>
  )
}