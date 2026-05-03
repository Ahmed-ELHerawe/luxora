import { useNavigate, Link } from 'react-router-dom'
import { useStore } from '../../store'

const statusColors: Record<string, string> = {
  pending: 'bg-gold-400/20 border-gold-400/40 text-gold-300',
  confirmed: 'bg-emerald-400/20 border-emerald-400/40 text-emerald-300',
  cancelled: 'bg-red-400/20 border-red-400/40 text-red-300',
  completed: 'bg-ink-700/50 border-ink-600/40 text-ink-300',
}
const statusIcons: Record<string, string> = { pending:'⏳', confirmed:'✅', cancelled:'❌', completed:'🎉' }

export default function UserDashboard() {
  const navigate = useNavigate()
  const { currentUser, getUserBookings, hotels, reviews } = useStore()

  if (!currentUser) { navigate('/auth'); return null }

  const bookings = getUserBookings()
  const confirmed = bookings.filter(b => b.status === 'confirmed')
  const totalNights = bookings.filter(b => b.status !== 'cancelled').reduce((s, b) => s + b.nights, 0)
  const totalSpent = bookings.filter(b => b.status !== 'cancelled').reduce((s, b) => s + b.totalPrice, 0)
  const userReviews = reviews.filter(r => r.userId === currentUser.id)
  const wishlistHotels = hotels.filter(h => currentUser.wishlist.includes(h.id))

  // Most visited destination
  const destCount: Record<string, number> = {}
  bookings.filter(b => b.status !== 'cancelled').forEach(b => {
    destCount[b.hotel.city] = (destCount[b.hotel.city] || 0) + 1
  })
  const topDest = Object.entries(destCount).sort((a, b) => b[1] - a[1])[0]

  const stats = [
    { icon: '🌙', label: 'Total Nights', value: totalNights, color: 'text-gold-400', bg: 'from-gold-400/10 to-gold-500/5' },
    { icon: '📅', label: 'Total Bookings', value: bookings.length, color: 'text-blue-400', bg: 'from-blue-400/10 to-blue-500/5' },
    { icon: '💰', label: 'Total Spent', value: `$${totalSpent.toLocaleString()}`, color: 'text-emerald-400', bg: 'from-emerald-400/10 to-emerald-500/5' },
    { icon: '❤️', label: 'Saved Hotels', value: wishlistHotels.length, color: 'text-pink-400', bg: 'from-pink-400/10 to-pink-500/5' },
  ]

  const fmt = (d: string) => d ? new Date(d).toLocaleDateString('en-US', { day:'numeric', month:'short', year:'numeric' }) : '—'
  const timelineBookings = [...bookings].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())

  return (
    <div className="min-h-screen pt-20 pb-16">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        {/* Header */}
        <div className="flex items-center gap-5 mb-10 animate-fade-up">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-gold-400 to-gold-600 flex items-center justify-center text-ink-950 font-heading font-bold text-2xl shadow-xl shadow-gold-500/20 flex-shrink-0">
            {currentUser.avatar}
          </div>
          <div>
            <p className="section-label mb-1">My Account</p>
            <h1 className="font-heading text-3xl text-white">Welcome, {currentUser.name.split(' ')[0]}!</h1>
            <p className="text-ink-400 text-sm">{currentUser.email} · Member since {new Date(currentUser.createdAt).getFullYear()}</p>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8 animate-fade-up animate-delay-100">
          {stats.map(s => (
            <div key={s.label} className={`card p-5 bg-gradient-to-br ${s.bg} hover:border-ink-600 transition-all`}>
              <span className="text-2xl mb-3 block">{s.icon}</span>
              <p className={`font-heading text-2xl font-bold ${s.color}`}>{s.value}</p>
              <p className="text-ink-500 text-xs mt-0.5">{s.label}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Timeline */}
          <div className="lg:col-span-2 animate-fade-up animate-delay-200">
            <h2 className="font-heading text-xl text-white mb-5">Booking Timeline</h2>
            {timelineBookings.length === 0 ? (
              <div className="card p-12 text-center">
                <p className="text-4xl mb-3">📅</p>
                <p className="text-ink-400">No bookings yet</p>
                <Link to="/hotels" className="btn-gold text-sm mt-4 inline-flex">Explore Hotels</Link>
              </div>
            ) : (
              <div className="relative">
                {/* Vertical line */}
                <div className="absolute left-5 top-0 bottom-0 w-px bg-gradient-to-b from-gold-400/40 via-ink-700 to-transparent" />
                <div className="space-y-4 pl-14">
                  {timelineBookings.map((b, i) => (
                    <div key={b.id} className="relative animate-fade-up" style={{ animationDelay: `${i * 60}ms`, animationFillMode: 'both' }}>
                      {/* Dot */}
                      <div className={`absolute -left-9 top-4 w-8 h-8 rounded-full border-2 flex items-center justify-center text-sm z-10 ${b.status==='confirmed'?'bg-emerald-400/20 border-emerald-400/50':b.status==='pending'?'bg-gold-400/20 border-gold-400/50':b.status==='cancelled'?'bg-red-400/20 border-red-400/50':'bg-ink-700 border-ink-600'}`}>
                        {statusIcons[b.status]}
                      </div>

                      <div className="card p-4 hover:border-ink-600 transition-all">
                        <div className="flex items-start justify-between gap-3 mb-3">
                          <div className="flex items-center gap-3 min-w-0">
                            <img src={b.hotel.image} alt="" className="w-12 h-10 object-cover rounded-lg flex-shrink-0" />
                            <div className="min-w-0">
                              <p className="text-white font-semibold text-sm truncate">{b.hotel.name}</p>
                              <p className="text-ink-500 text-xs">📍 {b.hotel.location}</p>
                            </div>
                          </div>
                          <div className="text-right flex-shrink-0">
                            <p className="text-gold-400 font-semibold">${b.totalPrice}</p>
                            <span className={`inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full border ${statusColors[b.status]}`}>
                              {b.status}
                            </span>
                          </div>
                        </div>
                        <div className="flex flex-wrap gap-3 text-xs text-ink-500 pt-2 border-t border-ink-800/50">
                          <span>📅 {fmt(b.formValues.checkIn)} → {fmt(b.formValues.checkOut)}</span>
                          <span>🌙 {b.nights} nights</span>
                          <span>👥 {b.formValues.guests} guests</span>
                          <span className="font-mono text-gold-500/70">{b.id}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right panel */}
          <div className="space-y-5 animate-fade-up animate-delay-300">
            {/* Top destination */}
            {topDest && (
              <div className="card p-5">
                <h3 className="font-heading text-lg text-white mb-4">Top Destination</h3>
                <div className="flex items-center gap-3">
                  <span className="text-4xl">✈️</span>
                  <div>
                    <p className="text-white font-semibold">{topDest[0]}</p>
                    <p className="text-ink-400 text-sm">{topDest[1]} visit{topDest[1]>1?'s':''}</p>
                  </div>
                </div>
              </div>
            )}

            {/* Wishlist preview */}
            <div className="card p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-heading text-lg text-white">Saved Hotels</h3>
                <Link to="/wishlist" className="text-xs text-gold-400 hover:text-gold-300">View all →</Link>
              </div>
              {wishlistHotels.length === 0 ? (
                <p className="text-ink-500 text-sm">No saved hotels yet</p>
              ) : (
                <div className="space-y-2">
                  {wishlistHotels.slice(0, 3).map(h => (
                    <Link key={h.id} to={`/hotels/${h.id}`} className="flex items-center gap-3 p-2 rounded-xl hover:bg-ink-800 transition-all">
                      <img src={h.image} alt="" className="w-10 h-8 object-cover rounded-lg flex-shrink-0" />
                      <div className="min-w-0">
                        <p className="text-white text-xs font-medium truncate">{h.name}</p>
                        <p className="text-ink-500 text-[10px]">${h.pricePerNight}/night</p>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {/* Reviews written */}
            <div className="card p-5">
              <h3 className="font-heading text-lg text-white mb-4">My Reviews</h3>
              {userReviews.length === 0 ? (
                <p className="text-ink-500 text-sm">No reviews yet</p>
              ) : (
                <div className="space-y-3">
                  {userReviews.slice(0, 2).map(r => (
                    <div key={r.id} className="p-3 bg-ink-800/50 rounded-xl">
                      <div className="flex gap-0.5 mb-1">
                        {Array.from({length:5}).map((_,i) => <span key={i} className={`text-xs ${i<r.rating?'text-gold-400':'text-ink-700'}`}>★</span>)}
                      </div>
                      <p className="text-white text-xs font-medium">{r.title}</p>
                      <p className="text-ink-500 text-[10px] mt-0.5 line-clamp-2">{r.comment}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Quick links */}
            <div className="card p-5">
              <h3 className="font-heading text-lg text-white mb-4">Quick Actions</h3>
              <div className="space-y-2">
                {[
                  { icon:'🏨', label:'Browse Hotels', to:'/hotels' },
                  { icon:'🗺️', label:'View Map', to:'/map' },
                  { icon:'❤️', label:'My Wishlist', to:'/wishlist' },
                  { icon:'📅', label:'All Bookings', to:'/bookings' },
                ].map(a => (
                  <Link key={a.to} to={a.to} className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-ink-800 text-ink-300 hover:text-white text-sm font-medium transition-all">
                    <span>{a.icon}</span>{a.label}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
