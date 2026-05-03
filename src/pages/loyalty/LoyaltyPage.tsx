import { useNavigate } from 'react-router-dom'
import { useStore, LOYALTY_TIERS } from '../../store'

export default function LoyaltyPage() {
  const navigate = useNavigate()
  const { currentUser, getUserPoints, getUserTier, getPointsValue, redeemPoints } = useStore()
  if (!currentUser) { navigate('/auth'); return null }

  const points = getUserPoints()
  const tier = getUserTier()
  const nextTier = LOYALTY_TIERS.find(t => t.minPoints > points)
  const pointsToNext = nextTier ? nextTier.minPoints - points : 0
  const progressPct = nextTier
    ? Math.min(100, ((points - tier.minPoints) / (nextTier.minPoints - tier.minPoints)) * 100)
    : 100

  const handleRedeem = (amount: number) => {
    const needed = amount * 100
    redeemPoints(currentUser.id, needed)
  }

  return (
    <div className="min-h-screen pt-20 pb-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        <div className="mb-8">
          <p className="section-label mb-2">Rewards Program</p>
          <h1 className="font-heading text-4xl text-white">Luxora <span className="text-gradient italic">Loyalty</span></h1>
        </div>

        {/* Current tier card */}
        <div className="relative card overflow-hidden p-8 mb-8">
          <div className="absolute inset-0 bg-gradient-to-br from-gold-400/10 via-transparent to-transparent" />
          <div className="absolute top-0 right-0 w-48 h-48 rounded-full blur-3xl opacity-20" style={{ background: tier.color }} />
          <div className="relative flex flex-col sm:flex-row items-start sm:items-center gap-6">
            <div className="w-20 h-20 rounded-2xl flex items-center justify-center text-4xl shadow-xl flex-shrink-0"
              style={{ background: `linear-gradient(135deg, ${tier.color}40, ${tier.color}20)`, border: `2px solid ${tier.color}50` }}>
              🏆
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-3 flex-wrap mb-1">
                <h2 className="font-heading text-3xl text-white">{tier.name} Member</h2>
                <span className="px-3 py-1 rounded-full text-xs font-bold" style={{ background: `${tier.color}25`, color: tier.color, border: `1px solid ${tier.color}40` }}>
                  {tier.name.toUpperCase()}
                </span>
              </div>
              <p className="text-ink-400 text-sm mb-4">{currentUser.name} · Member since {new Date(currentUser.createdAt).getFullYear()}</p>
              <div className="flex items-end gap-4 flex-wrap">
                <div>
                  <p className="font-heading text-4xl font-bold text-gradient">{points.toLocaleString()}</p>
                  <p className="text-ink-500 text-xs">points</p>
                </div>
                <div className="pb-1">
                  <p className="font-heading text-2xl text-emerald-400">${getPointsValue(points)}</p>
                  <p className="text-ink-500 text-xs">redeemable value</p>
                </div>
              </div>
            </div>
          </div>

          {/* Progress to next tier */}
          {nextTier && (
            <div className="relative mt-6">
              <div className="flex justify-between text-xs text-ink-400 mb-2">
                <span>{tier.name}: {tier.minPoints.toLocaleString()} pts</span>
                <span>{nextTier.name}: {nextTier.minPoints.toLocaleString()} pts</span>
              </div>
              <div className="h-2 bg-ink-800 rounded-full overflow-hidden">
                <div className="h-full rounded-full transition-all duration-1000"
                  style={{ width: `${progressPct}%`, background: `linear-gradient(90deg, ${tier.color}, ${nextTier.color})` }} />
              </div>
              <p className="text-ink-400 text-xs mt-2 text-center">
                <span className="font-semibold text-gold-400">{pointsToNext.toLocaleString()} more points</span> to reach {nextTier.name}
              </p>
            </div>
          )}
          {!nextTier && <p className="relative text-center text-gold-400 font-semibold mt-4">🎉 You've reached the highest tier!</p>}
        </div>

        {/* Redeem */}
        <div className="card p-6 mb-8">
          <h3 className="font-heading text-xl text-white mb-5">Redeem Points</h3>
          <p className="text-ink-400 text-sm mb-5">100 points = $1 off your next booking</p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[5, 10, 25, 50].map(amount => {
              const needed = amount * 100
              const canAfford = points >= needed
              return (
                <button key={amount} onClick={() => canAfford && handleRedeem(amount)}
                  disabled={!canAfford}
                  className={`p-4 rounded-xl border text-center transition-all ${canAfford ? 'border-gold-400/30 hover:border-gold-400/60 hover:bg-gold-400/8 cursor-pointer' : 'border-ink-700 opacity-40 cursor-not-allowed'}`}>
                  <p className="font-heading text-2xl font-bold text-gold-400">${amount}</p>
                  <p className="text-ink-500 text-xs mt-1">{needed.toLocaleString()} pts</p>
                </button>
              )
            })}
          </div>
        </div>

        {/* All Tiers */}
        <div>
          <h3 className="font-heading text-xl text-white mb-5">Membership Tiers</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            {LOYALTY_TIERS.map(t => {
              const isCurrentTier = t.name === tier.name
              return (
                <div key={t.name} className={`card p-5 transition-all ${isCurrentTier ? 'border-gold-400/40' : ''}`}>
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl"
                      style={{ background: `${t.color}25`, border: `1px solid ${t.color}40` }}>
                      {t.name==='Bronze'?'🥉':t.name==='Silver'?'🥈':t.name==='Gold'?'🥇':'💎'}
                    </div>
                    <div>
                      <p className="font-semibold text-white text-sm">{t.name}</p>
                      <p className="text-xs" style={{ color: t.color }}>{t.minPoints.toLocaleString()}+ pts</p>
                    </div>
                    {isCurrentTier && <span className="ml-auto text-[10px] font-bold px-2 py-0.5 rounded-full bg-gold-400/15 text-gold-400 border border-gold-400/20">CURRENT</span>}
                  </div>
                  <ul className="space-y-1.5">
                    {t.perks.map(perk => (
                      <li key={perk} className="flex items-start gap-2 text-xs text-ink-400">
                        <span className="text-emerald-400 mt-0.5 flex-shrink-0">✓</span>{perk}
                      </li>
                    ))}
                  </ul>
                </div>
              )
            })}
          </div>
        </div>

        {/* How to earn */}
        <div className="card p-6 mt-8">
          <h3 className="font-heading text-xl text-white mb-4">How to Earn Points</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              { icon:'🏨', title:'Make a Booking', pts:'10 pts per $1 spent' },
              { icon:'⭐', title:'Write a Review', pts:'50 pts per review' },
              { icon:'❤️', title:'Save a Hotel', pts:'5 pts per hotel saved' },
            ].map(e => (
              <div key={e.title} className="flex items-center gap-4 p-4 bg-ink-800/40 rounded-xl">
                <span className="text-3xl">{e.icon}</span>
                <div>
                  <p className="text-white font-medium text-sm">{e.title}</p>
                  <p className="text-gold-400 text-xs">{e.pts}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
