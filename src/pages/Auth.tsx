import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useFormik } from 'formik'
import * as Yup from 'yup'
import { useStore } from '../store'

const demoAccounts = [
  { label: 'Admin', email: 'admin@luxora.com', password: 'admin123', role: 'admin', icon: '🛡' },
  { label: 'Hotel Owner', email: 'owner@luxora.com', password: 'owner123', role: 'owner', icon: '🏨' },
  { label: 'Guest', email: 'guest@luxora.com', password: 'guest123', role: 'guest', icon: '👤' },
]

export default function Auth() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { login, registerUser } = useStore()
  const [mode, setMode] = useState<'login' | 'register'>('login')

  const loginSchema = Yup.object({
    email: Yup.string().email('Invalid email').required('Required'),
    password: Yup.string().min(6, 'Min 6 characters').required('Required'),
  })

  const registerSchema = Yup.object({
    name: Yup.string().min(2).required('Required'),
    email: Yup.string().email('Invalid email').required('Required'),
    phone: Yup.string().required('Required'),
    password: Yup.string().min(6).required('Required'),
    confirm: Yup.string().oneOf([Yup.ref('password')], 'Passwords must match').required('Required'),
  })

  const loginFormik = useFormik({
    initialValues: { email: '', password: '' },
    validationSchema: loginSchema,
    onSubmit: (v) => { if (login(v.email, v.password)) navigate('/') },
  })

  const registerFormik = useFormik({
    initialValues: { name: '', email: '', phone: '', password: '', confirm: '' },
    validationSchema: registerSchema,
    onSubmit: (v) => { if (registerUser(v.name, v.email, v.password, v.phone)) navigate('/') },
  })

  const F = ({ formik, name, label, type = 'text', placeholder = '' }: any) => {
    const err = formik.errors[name]
    const touched = formik.touched[name]
    return (
      <div>
        <label className="label">{label}</label>
        <input type={type} name={name} placeholder={placeholder}
          value={formik.values[name]} onChange={formik.handleChange} onBlur={formik.handleBlur}
          className={`input ${touched && err ? 'input-error' : ''}`} />
        {touched && err && <p className="error-text">⚠ {err}</p>}
      </div>
    )
  }

  return (
    <div className="min-h-screen pt-16 flex items-center justify-center px-6 py-12">
      {/* BG glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-gold-500/5 rounded-full blur-[120px] pointer-events-none" />

      <div className="relative w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-gold-400 to-gold-600 flex items-center justify-center mx-auto mb-4 shadow-xl shadow-gold-500/30">
            <span className="font-heading text-ink-950 text-2xl font-bold">L</span>
          </div>
          <h1 className="font-heading text-3xl text-white">
            {mode === 'login' ? t('auth.welcome_back') : t('auth.create_acc')}
          </h1>
          <p className="text-ink-400 text-sm mt-1">
            {mode === 'login' ? 'Sign in to continue your journey' : 'Start your luxury journey today'}
          </p>
        </div>

        {/* Demo accounts */}
        <div className="card p-4 mb-6">
          <p className="text-xs text-ink-500 font-semibold tracking-wider uppercase mb-3 text-center">{t('auth.demo_accounts')}</p>
          <div className="grid grid-cols-3 gap-2">
            {demoAccounts.map(acc => (
              <button key={acc.label}
                onClick={() => { loginFormik.setValues({ email: acc.email, password: acc.password }); setMode('login') }}
                className="flex flex-col items-center gap-1 p-2.5 rounded-xl border border-ink-700 hover:border-gold-400/40 hover:bg-ink-800 transition-all text-center group">
                <span className="text-xl">{acc.icon}</span>
                <span className="text-xs font-medium text-ink-300 group-hover:text-white">{acc.label}</span>
                <span className="text-[9px] text-ink-600">{acc.role}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Form card */}
        <div className="card p-6">
          {/* Tabs */}
          <div className="flex rounded-xl bg-ink-800/60 p-1 mb-6">
            {(['login', 'register'] as const).map(m => (
              <button key={m} onClick={() => setMode(m)}
                className={`flex-1 py-2 rounded-lg text-sm font-semibold transition-all ${mode === m ? 'bg-gold-400 text-ink-950 shadow' : 'text-ink-400 hover:text-white'}`}>
                {m === 'login' ? t('auth.sign_in') : t('auth.sign_up')}
              </button>
            ))}
          </div>

          {mode === 'login' ? (
            <form onSubmit={loginFormik.handleSubmit} className="space-y-4">
              <F formik={loginFormik} name="email" label={t('auth.email')} type="email" placeholder="you@example.com" />
              <F formik={loginFormik} name="password" label={t('auth.password')} type="password" placeholder="••••••••" />
              <button type="submit" disabled={loginFormik.isSubmitting} className="btn-gold w-full py-3 mt-2">
                {loginFormik.isSubmitting ? t('common.loading') : t('auth.sign_in')} →
              </button>
            </form>
          ) : (
            <form onSubmit={registerFormik.handleSubmit} className="space-y-4">
              <F formik={registerFormik} name="name" label={t('auth.name')} placeholder="John Smith" />
              <F formik={registerFormik} name="email" label={t('auth.email')} type="email" placeholder="you@example.com" />
              <F formik={registerFormik} name="phone" label={t('auth.phone')} type="tel" placeholder="+1 234 567 8900" />
              <F formik={registerFormik} name="password" label={t('auth.password')} type="password" placeholder="••••••••" />
              <F formik={registerFormik} name="confirm" label="Confirm Password" type="password" placeholder="••••••••" />
              <button type="submit" disabled={registerFormik.isSubmitting} className="btn-gold w-full py-3 mt-2">
                {registerFormik.isSubmitting ? t('common.loading') : t('auth.sign_up')} →
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}
