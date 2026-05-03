import { useState } from 'react'
import { useStore } from '../../store'

interface Props { hotelId: string; currentPrice: number }

export default function PriceAlertButton({ hotelId, currentPrice }: Props) {
  const { addPriceAlert, removePriceAlert, getUserAlerts, currentUser, formatPrice } = useStore()
  const [showForm, setShowForm] = useState(false)
  const [targetPrice, setTargetPrice] = useState(Math.round(currentPrice * 0.85))

  const alerts = getUserAlerts()
  const existing = alerts.find(a => a.hotelId === hotelId)

  if (existing) return (
    <div className="flex items-center justify-between p-3.5 bg-gold-400/10 border border-gold-400/30 rounded-xl">
      <div className="flex items-center gap-3">
        <span className="text-gold-400 text-xl">🔔</span>
        <div>
          <p className="text-gold-300 font-semibold text-sm">Price alert active</p>
          <p className="text-gold-400/70 text-xs">Alert when ≤ {formatPrice(existing.targetPrice)}</p>
        </div>
      </div>
      <button onClick={() => removePriceAlert(existing.id)}
        className="text-ink-500 hover:text-red-400 transition-colors text-lg font-bold">×</button>
    </div>
  )

  return (
    <div>
      {!showForm ? (
        <button onClick={() => { if (!currentUser) return; setShowForm(true) }}
          className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border border-ink-700 hover:border-gold-400/40 text-ink-400 hover:text-gold-400 text-sm font-medium transition-all">
          <span>🔔</span> Alert me on price drop
        </button>
      ) : (
        <div className="p-4 bg-ink-800/40 border border-ink-700 rounded-xl space-y-3 animate-fade-up">
          <p className="text-white font-semibold text-sm">Set Price Alert</p>
          <p className="text-ink-400 text-xs">Current price: <span className="text-gold-400">{formatPrice(currentPrice)}/night</span></p>
          <div>
            <label className="label">Alert me when price drops to</label>
            <div className="flex items-center gap-2">
              <span className="text-gold-400 font-bold">$</span>
              <input
                type="number"
                value={targetPrice}
                min={1}
                max={currentPrice - 1}
                onChange={e => setTargetPrice(Number(e.target.value))}
                className="input flex-1"
              />
            </div>
            <p className="text-ink-600 text-[11px] mt-1">
              That's {Math.round((1 - targetPrice/currentPrice)*100)}% below current price
            </p>
          </div>
          <div className="flex gap-2">
            <button onClick={() => { addPriceAlert(hotelId, targetPrice); setShowForm(false) }}
              className="btn-gold text-sm py-2 flex-1">Set Alert 🔔</button>
            <button onClick={() => setShowForm(false)} className="btn-ghost text-sm">Cancel</button>
          </div>
        </div>
      )}
    </div>
  )
}
