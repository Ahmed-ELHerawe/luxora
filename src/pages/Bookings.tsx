import { useTranslation } from 'react-i18next'
import { Link, useNavigate } from 'react-router-dom'
import { useStore } from '../store'

const statusColors: Record<string, string> = {
  pending:   'badge-gold',
  confirmed: 'badge-green',
  cancelled: 'badge-red',
  completed: 'badge-ink',
}

export default function Bookings() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { getUserBookings, cancelBooking, currentUser } = useStore()
  if (!currentUser) { navigate('/auth'); return null }
  const bookings = getUserBookings()

  const fmt = (d: string) => d ? new Date(d).toLocaleDateString('en-US', { day:'numeric', month:'short', year:'numeric' }) : '—'

  return (
    <div className="min-h-screen pt-20 pb-16">
      <div className="max-w-5xl mx-auto px-6">
        <div className="mb-10">
          <p className="section-label mb-2">{t('bookings.tag')}</p>
          <h1 className="font-heading text-4xl text-white">{t('bookings.title')}</h1>
        </div>

        {bookings.length === 0 ? (
          <div className="card p-16 text-center">
            <p className="text-6xl mb-4">📅</p>
            <h3 className="font-heading text-2xl text-white mb-2">{t('bookings.empty')}</h3>
            <p className="text-ink-400 mb-8 text-sm">Your confirmed reservations will appear here.</p>
            <Link to="/hotels" className="btn-gold">Explore Hotels</Link>
          </div>
        ) : (
          <div className="space-y-4">
            {bookings.map(b => (
              <div key={b.id} className="card overflow-hidden hover:border-ink-700 transition-all">
                <div className="flex flex-col sm:flex-row">
                  <div className="sm:w-48 h-36 sm:h-auto flex-shrink-0 overflow-hidden">
                    <img src={b.hotel.image} alt={b.hotel.name} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1 p-5">
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-4">
                      <div>
                        <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                          <span className="font-mono text-[11px] text-gold-500 bg-gold-400/10 border border-gold-400/20 px-2 py-0.5 rounded-full">{b.id}</span>
                          <span className={statusColors[b.status]}>{(t(`bookings.${b.status}` as any) || b.status)}</span>
                        </div>
                        <h3 className="font-heading text-xl text-white">{b.hotel.name}</h3>
                        <p className="text-ink-400 text-xs flex items-center gap-1 mt-0.5">📍 {b.hotel.location}</p>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <p className="font-heading text-2xl text-white">${b.totalPrice}</p>
                        <p className="text-ink-500 text-xs">incl. taxes</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 py-3 border-y border-ink-800/50">
                      {[
                        { k: 'Check In', v: fmt(b.formValues.checkIn) },
                        { k: 'Check Out', v: fmt(b.formValues.checkOut) },
                        { k: 'Nights', v: String(b.nights) },
                        { k: 'Guests', v: String(b.formValues.guests) },
                      ].map(i => (
                        <div key={i.k}>
                          <p className="text-[10px] text-gold-400 font-semibold tracking-wider uppercase mb-0.5">{i.k}</p>
                          <p className="text-ink-200 text-sm">{i.v}</p>
                        </div>
                      ))}
                    </div>

                    <div className="flex items-center justify-between mt-3">
                      <p className="text-ink-500 text-xs">Guest: <span className="text-ink-300">{b.formValues.firstName} {b.formValues.lastName}</span></p>
                      {b.status !== 'cancelled' && b.status !== 'completed' && (
                        <button onClick={() => confirm('Cancel this booking?') && cancelBooking(b.id)}
                          className="btn-danger text-xs py-1.5 px-3">
                          {t('bookings.cancel')}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
