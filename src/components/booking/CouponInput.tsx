import { useState } from 'react'
import { useStore, Coupon } from '../../store'

interface Props {
  onApply: (coupon: Coupon | null) => void
  appliedCoupon: Coupon | null
}

export default function CouponInput({ onApply, appliedCoupon }: Props) {
  const { validateCoupon } = useStore()
  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  const [checking, setChecking] = useState(false)

  const handleApply = async () => {
    if (!code.trim()) return
    setChecking(true)
    setError('')
    await new Promise(r => setTimeout(r, 500)) // fake async
    const coupon = validateCoupon(code.trim())
    setChecking(false)
    if (coupon) {
      onApply(coupon)
      setCode('')
    } else {
      setError('Invalid or expired coupon code')
      onApply(null)
    }
  }

  const remove = () => { onApply(null); setCode(''); setError('') }

  if (appliedCoupon) return (
    <div className="flex items-center justify-between p-3.5 bg-emerald-400/10 border border-emerald-400/30 rounded-xl">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-full bg-emerald-400/20 flex items-center justify-center text-emerald-400 font-bold text-sm">🎟</div>
        <div>
          <p className="text-emerald-300 font-semibold text-sm">{appliedCoupon.code}</p>
          <p className="text-emerald-400/70 text-xs">{appliedCoupon.discount}% discount applied!</p>
        </div>
      </div>
      <button onClick={remove} className="text-emerald-400/60 hover:text-emerald-400 transition-colors text-lg font-bold">×</button>
    </div>
  )

  return (
    <div>
      <label className="label">Coupon Code</label>
      <div className="flex gap-2">
        <input
          type="text"
          placeholder="e.g. LUXORA10"
          value={code}
          onChange={e => { setCode(e.target.value.toUpperCase()); setError('') }}
          onKeyDown={e => e.key === 'Enter' && handleApply()}
          className={`input flex-1 font-mono uppercase text-sm tracking-wider ${error ? 'input-error' : ''}`}
        />
        <button
          type="button"
          onClick={handleApply}
          disabled={!code.trim() || checking}
          className="btn-outline text-sm px-4 disabled:opacity-40 flex-shrink-0"
        >
          {checking ? '...' : 'Apply'}
        </button>
      </div>
      {error && <p className="error-text mt-1">⚠ {error}</p>}
      <p className="text-ink-600 text-[11px] mt-1">Try: LUXORA10 · SUMMER20 · VIP30</p>
    </div>
  )
}
