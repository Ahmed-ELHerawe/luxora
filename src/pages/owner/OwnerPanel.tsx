import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useStore } from '../../store'

type Tab = 'overview' | 'bookings'

const statusColors: Record<string, string> = {
  pending:   'badge-gold',
  confirmed: 'badge-green',
  cancelled: 'badge-red',
  completed: 'badge-ink',
}

export default function OwnerPanel() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { currentUser, hotels, getAllBookings, updateBookingStatus } = useStore()
  const [tab, setTab] = useState<Tab>('overview')

  if (!currentUser || currentUser.role !== 'owner') { navigate('/'); return null }

  const myHotels = hotels.filter(h => h.ownerId === currentUser.id)
  const myHotelIds = new Set(myHotels.map(h => h.id))
  const allBookings = getAllBookings().filter(b => myHotelIds.has(b.hotel.id))
  const pending = allBookings.filter(b => b.status === 'pending')
  const confirmed = allBookings.filter(b => b.status === 'confirmed')
  const earnings = allBookings.filter(b => b.status !== 'cancelled').reduce((s, b) => s + b.totalPrice, 0)

  const fmt = (d: string) => d ? new Date(d).toLocaleDateString('en-US', { day:'numeric', month:'short' }) : '—'

  const stats = [
    { icon: '🏨', label: t('owner.total_hotels'), value: myHotels.length, color: 'text-gold-400' },
    { icon: '⏳', label: t('owner.pending_bookings'), value: pending.length, color: 'text-yellow-400' },
    { icon: '✅', label: t('owner.confirmed_bookings'), value: confirmed.length, color: 'text-emerald-400' },
    { icon: '💰', label: t('owner.earnings'), value: `$${earnings.toLocaleString()}`, color: 'text-blue-400' },
  ]

  return (
    <div className="min-h-screen pt-16 flex">
      {/* Sidebar */}
      <aside className="w-52 flex-shrink-0 bg-ink-900/50 border-r border-ink-800/50 hidden lg:flex flex-col py-6 px-3 sticky top-16 h-[calc(100vh-64px)]">
        <div className="mb-6 px-2">
          <p className="section-label mb-1">{t('owner.tag')}</p>
          <h2 className="font-heading text-lg text-white">{t('owner.title')}</h2>
          <div className="flex items-center gap-2 mt-3">
            <div className="w-8 h-8 rounded-full bg-gold-400/20 border border-gold-400/30 flex items-center justify-center text-gold-400 text-xs font-bold">
              {currentUser.avatar}
            </div>
            <div>
              <p className="text-white text-xs font-medium">{currentUser.name}</p>
              <p className="text-ink-500 text-[10px]">Hotel Owner</p>
            </div>
          </div>
        </div>
        <nav className="space-y-1">
          {[
            { id: 'overview' as Tab, label: 'Overview', icon: '📊' },
            { id: 'bookings' as Tab, label: t('owner.bookings_title'), icon: '📋' },
          ].map(item => (
            <button key={item.id} onClick={() => setTab(item.id)}
              className={tab===item.id ? 'sidebar-link-active w-full' : 'sidebar-link-idle w-full'}>
              <span>{item.icon}</span>{item.label}
            </button>
          ))}
        </nav>
      </aside>

      <main className="flex-1 p-6 overflow-auto">
        {/* Mobile tabs */}
        <div className="flex gap-2 mb-6 lg:hidden">
          {[{id:'overview',icon:'📊',label:'Overview'},{id:'bookings',icon:'📋',label:'Bookings'}].map(item => (
            <button key={item.id} onClick={() => setTab(item.id as Tab)}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all border ${tab===item.id?'bg-gold-400/15 text-gold-300 border-gold-400/20':'text-ink-400 border-ink-700'}`}>
              {item.icon} {item.label}
            </button>
          ))}
        </div>

        {/* Overview */}
        {tab === 'overview' && (
          <div className="space-y-6 animate-fade-up">
            <h2 className="font-heading text-2xl text-white">Overview</h2>

            {/* Stats */}
            <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
              {stats.map(s => (
                <div key={s.label} className="stat-card">
                  <span className="text-3xl">{s.icon}</span>
                  <div>
                    <p className={`font-heading text-2xl font-bold ${s.color}`}>{s.value}</p>
                    <p className="text-ink-500 text-xs">{s.label}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* My Hotels */}
            <div>
              <h3 className="font-heading text-xl text-white mb-4">{t('owner.title')}</h3>
              {myHotels.length === 0 ? (
                <div className="card p-10 text-center">
                  <p className="text-4xl mb-3">🏨</p>
                  <p className="text-ink-400">{t('owner.no_hotels')}</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                  {myHotels.map(h => {
                    const hBookings = allBookings.filter(b => b.hotel.id === h.id)
                    const hRevenue = hBookings.filter(b => b.status !== 'cancelled').reduce((s, b) => s + b.totalPrice, 0)
                    return (
                      <div key={h.id} className="card overflow-hidden hover:border-ink-700 transition-all">
                        <div className="relative h-36 overflow-hidden">
                          <img src={h.image} alt={h.name} className="w-full h-full object-cover" />
                          <div className="absolute inset-0 bg-gradient-to-t from-ink-950/70 to-transparent" />
                          <span className={`absolute top-3 right-3 badge ${h.isActive ? 'badge-green' : 'badge-red'} text-[10px]`}>
                            {h.isActive ? 'Active' : 'Inactive'}
                          </span>
                          <div className="absolute bottom-3 left-3">
                            <p className="font-heading text-white text-base">{h.name}</p>
                            <p className="text-ink-300 text-xs">📍 {h.location}</p>
                          </div>
                        </div>
                        <div className="p-4 grid grid-cols-3 gap-3 text-center">
                          {[
                            { label: 'Bookings', value: hBookings.length, color: 'text-blue-400' },
                            { label: 'Pending', value: hBookings.filter(b=>b.status==='pending').length, color: 'text-yellow-400' },
                            { label: 'Revenue', value: `$${hRevenue.toLocaleString()}`, color: 'text-emerald-400' },
                          ].map(stat => (
                            <div key={stat.label}>
                              <p className={`font-bold text-base ${stat.color}`}>{stat.value}</p>
                              <p className="text-ink-600 text-[10px]">{stat.label}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Bookings */}
        {tab === 'bookings' && (
          <div className="space-y-5 animate-fade-up">
            <h2 className="font-heading text-2xl text-white">{t('owner.bookings_title')}</h2>

            {/* Filter tabs */}
            {['all', 'pending', 'confirmed', 'cancelled'].map(s => {
              const count = s === 'all' ? allBookings.length : allBookings.filter(b => b.status === s).length
              return null
            })}

            {allBookings.length === 0 ? (
              <div className="card p-16 text-center">
                <p className="text-5xl mb-4">📋</p>
                <p className="text-ink-400">No booking requests yet</p>
              </div>
            ) : (
              <div className="space-y-3">
                {allBookings.map(b => (
                  <div key={b.id} className="card overflow-hidden">
                    <div className="flex flex-col sm:flex-row">
                      <div className="sm:w-36 h-28 sm:h-auto flex-shrink-0 overflow-hidden">
                        <img src={b.hotel.image} alt="" className="w-full h-full object-cover" />
                      </div>
                      <div className="flex-1 p-4">
                        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                          <div>
                            <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                              <span className="font-mono text-[10px] text-gold-500 bg-gold-400/10 border border-gold-400/20 px-1.5 py-0.5 rounded-full">{b.id}</span>
                              <span className={`badge text-[10px] ${statusColors[b.status]}`}>{b.status}</span>
                            </div>
                            <p className="text-white font-semibold text-sm">{b.hotel.name}</p>
                            <p className="text-ink-400 text-xs mt-0.5">
                              Guest: {b.formValues.firstName} {b.formValues.lastName} · {b.formValues.email}
                            </p>
                          </div>
                          <div className="text-right flex-shrink-0">
                            <p className="font-heading text-xl text-white">${b.totalPrice}</p>
                            <p className="text-ink-500 text-xs">{b.nights} nights</p>
                          </div>
                        </div>

                        <div className="flex flex-wrap gap-3 mt-3 text-xs text-ink-400">
                          <span>📅 {fmt(b.formValues.checkIn)} → {fmt(b.formValues.checkOut)}</span>
                          <span>👤 {b.formValues.guests} guests</span>
                          {b.formValues.specialRequests && <span>📝 {b.formValues.specialRequests}</span>}
                        </div>

                        {b.status === 'pending' && (
                          <div className="flex gap-2 mt-3">
                            <button onClick={() => updateBookingStatus(b.id, 'confirmed')}
                              className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-emerald-400/15 border border-emerald-400/30 text-emerald-400 text-xs font-semibold hover:bg-emerald-400/25 transition-all">
                              ✓ {t('owner.confirm')}
                            </button>
                            <button onClick={() => updateBookingStatus(b.id, 'cancelled')}
                              className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-red-400/10 border border-red-400/20 text-red-400 text-xs font-semibold hover:bg-red-400/20 transition-all">
                              ✕ {t('owner.reject')}
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  )
}
