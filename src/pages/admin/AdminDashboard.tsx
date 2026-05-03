import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { useFormik } from 'formik'
import * as Yup from 'yup'
import { useStore } from '../../store'
import { Hotel } from '../../types'

type Tab = 'overview' | 'hotels' | 'bookings' | 'users'

const schema = Yup.object({
  name: Yup.string().min(2).required('Required'),
  location: Yup.string().required('Required'),
  country: Yup.string().required('Required'),
  city: Yup.string().required('Required'),
  stars: Yup.number().min(1).max(5).required('Required'),
  pricePerNight: Yup.number().min(1).required('Required'),
  description: Yup.string().min(10).required('Required'),
  image: Yup.string().url('Must be valid URL').required('Required'),
})

export default function AdminDashboard() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { currentUser, hotels, users, getAllBookings, deleteHotel, toggleHotelActive, addHotel } = useStore()
  const [tab, setTab] = useState<Tab>('overview')
  const [showAdd, setShowAdd] = useState(false)

  if (!currentUser || currentUser.role !== 'admin') { navigate('/'); return null }

  const allBookings = getAllBookings()
  const totalRevenue = allBookings.filter(b => b.status !== 'cancelled').reduce((s, b) => s + b.totalPrice, 0)

  const formik = useFormik({
    initialValues: { name: '', location: '', country: '', city: '', stars: 4, pricePerNight: 200, description: '', image: '' },
    validationSchema: schema,
    onSubmit: (v, { resetForm }) => {
      const hotel: Hotel = {
        id: `h${Date.now()}`, ownerId: currentUser.id, ...v,
        lat: 0, lng: 0, rating: 4.5, reviewCount: 0, isActive: true,
        images: [v.image], amenities: ['WiFi'], tags: ['New'], rooms: [
          { id: 'r1', name: 'Standard Room', capacity: 2, priceExtra: 0, description: 'Comfortable stay' }
        ],
      }
      addHotel(hotel)
      resetForm()
      setShowAdd(false)
    },
  })

  const stats = [
    { icon: '🏨', label: t('dashboard.total_hotels'), value: hotels.length, color: 'text-gold-400' },
    { icon: '📅', label: t('dashboard.total_bookings'), value: allBookings.length, color: 'text-blue-400' },
    { icon: '👥', label: t('dashboard.total_users'), value: users.length, color: 'text-purple-400' },
    { icon: '💰', label: t('dashboard.revenue'), value: `$${totalRevenue.toLocaleString()}`, color: 'text-emerald-400' },
  ]

  const tabs: { id: Tab; label: string; icon: string }[] = [
    { id: 'overview', label: 'Overview', icon: '📊' },
    { id: 'hotels', label: t('dashboard.hotels_list'), icon: '🏨' },
    { id: 'bookings', label: t('dashboard.bookings_list'), icon: '📅' },
    { id: 'users', label: t('dashboard.users_list'), icon: '👥' },
  ]

  const F = ({ name, label, type = 'text', placeholder = '' }: any) => {
    const err = (formik.errors as any)[name]
    const touched = (formik.touched as any)[name]
    return (
      <div>
        <label className="label">{label}</label>
        <input type={type} name={name} placeholder={placeholder}
          value={(formik.values as any)[name]} onChange={formik.handleChange} onBlur={formik.handleBlur}
          className={`input ${touched && err ? 'input-error' : ''}`} />
        {touched && err && <p className="error-text">⚠ {err}</p>}
      </div>
    )
  }

  return (
    <div className="min-h-screen pt-16 flex">
      {/* Sidebar */}
      <aside className="w-56 flex-shrink-0 bg-ink-900/60 border-r border-ink-800/50 hidden lg:flex flex-col py-6 px-3 sticky top-16 h-[calc(100vh-64px)]">
        <div className="mb-6 px-2">
          <p className="section-label mb-1">{t('dashboard.tag')}</p>
          <h2 className="font-heading text-lg text-white">{t('dashboard.title')}</h2>
        </div>
        <nav className="space-y-1">
          {tabs.map(tb => (
            <button key={tb.id} onClick={() => setTab(tb.id)}
              className={tab === tb.id ? 'sidebar-link-active w-full' : 'sidebar-link-idle w-full'}>
              <span>{tb.icon}</span>{tb.label}
            </button>
          ))}
        </nav>
      </aside>

      {/* Main */}
      <main className="flex-1 p-6 overflow-auto">
        {/* Mobile tabs */}
        <div className="flex gap-2 overflow-x-auto scrollbar-hide mb-6 lg:hidden">
          {tabs.map(tb => (
            <button key={tb.id} onClick={() => setTab(tb.id)}
              className={`flex-shrink-0 px-4 py-2 rounded-xl text-sm font-medium transition-all ${tab===tb.id?'bg-gold-400/15 text-gold-300 border border-gold-400/20':'text-ink-400 border border-ink-700 hover:text-white'}`}>
              {tb.icon} {tb.label}
            </button>
          ))}
        </div>

        {/* Overview */}
        {tab === 'overview' && (
          <div className="space-y-6 animate-fade-up">
            <h2 className="font-heading text-2xl text-white">Overview</h2>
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

            {/* Recent bookings */}
            <div className="card p-5">
              <h3 className="font-heading text-lg text-white mb-4">Recent Bookings</h3>
              <div className="space-y-3">
                {allBookings.slice(0, 5).map(b => (
                  <div key={b.id} className="flex items-center justify-between py-2 border-b border-ink-800/50 last:border-0">
                    <div>
                      <p className="text-white text-sm font-medium">{b.hotel.name}</p>
                      <p className="text-ink-500 text-xs">{b.formValues.firstName} {b.formValues.lastName}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-gold-400 font-semibold">${b.totalPrice}</p>
                      <span className={`badge text-[10px] ${b.status==='confirmed'?'badge-green':b.status==='pending'?'badge-gold':'badge-red'}`}>{b.status}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Hotels */}
        {tab === 'hotels' && (
          <div className="space-y-5 animate-fade-up">
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-2xl text-white">{t('dashboard.hotels_list')}</h2>
              <button onClick={() => setShowAdd(!showAdd)} className="btn-gold text-sm">
                + {t('dashboard.add_hotel')}
              </button>
            </div>

            {showAdd && (
              <div className="card p-6 animate-fade-up">
                <h3 className="font-heading text-xl text-white mb-5">{t('dashboard.add_hotel')}</h3>
                <form onSubmit={formik.handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <F name="name" label="Hotel Name" placeholder="Grand Palace Hotel" />
                  <F name="location" label="Location" placeholder="Paris, France" />
                  <F name="country" label="Country" placeholder="France" />
                  <F name="city" label="City" placeholder="Paris" />
                  <div>
                    <label className="label">Stars</label>
                    <select name="stars" value={formik.values.stars} onChange={formik.handleChange} className="input">
                      {[3,4,5].map(n => <option key={n} value={n} className="bg-ink-800">{n} Stars</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="label">Price per Night ($)</label>
                    <input type="number" name="pricePerNight" value={formik.values.pricePerNight} onChange={formik.handleChange} className="input" />
                    {formik.touched.pricePerNight && formik.errors.pricePerNight && <p className="error-text">⚠ {formik.errors.pricePerNight}</p>}
                  </div>
                  <div className="sm:col-span-2">
                    <F name="image" label="Image URL" placeholder="https://images.unsplash.com/..." />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="label">Description</label>
                    <textarea name="description" rows={3} value={formik.values.description} onChange={formik.handleChange} className="input resize-none" />
                    {formik.touched.description && formik.errors.description && <p className="error-text">⚠ {formik.errors.description}</p>}
                  </div>
                  <div className="sm:col-span-2 flex gap-3">
                    <button type="submit" className="btn-gold">Add Hotel</button>
                    <button type="button" onClick={() => setShowAdd(false)} className="btn-ghost">Cancel</button>
                  </div>
                </form>
              </div>
            )}

            <div className="card overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-ink-800">
                      {[t('dashboard.hotel_name'), t('dashboard.location'), t('dashboard.price'), 'Stars', t('dashboard.status'), t('dashboard.actions')].map(h => (
                        <th key={h} className="text-left text-xs text-ink-500 font-semibold tracking-wider uppercase px-4 py-3">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {hotels.map(h => (
                      <tr key={h.id} className="border-b border-ink-800/50 last:border-0 hover:bg-ink-800/30 transition-colors">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <img src={h.image} alt="" className="w-10 h-8 object-cover rounded-lg flex-shrink-0" />
                            <span className="text-white font-medium truncate max-w-32">{h.name}</span>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-ink-400">{h.location}</td>
                        <td className="px-4 py-3 text-gold-400 font-semibold">${h.pricePerNight}</td>
                        <td className="px-4 py-3 text-gold-400">{'★'.repeat(h.stars)}</td>
                        <td className="px-4 py-3">
                          <span className={h.isActive ? 'badge-green' : 'badge-red'}>
                            {h.isActive ? t('dashboard.active') : t('dashboard.inactive')}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <button onClick={() => toggleHotelActive(h.id)}
                              className={`text-xs px-3 py-1.5 rounded-lg border transition-all ${h.isActive ? 'border-red-500/30 text-red-400 hover:bg-red-500/10' : 'border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/10'}`}>
                              {h.isActive ? 'Disable' : 'Enable'}
                            </button>
                            <button onClick={() => confirm('Delete this hotel?') && deleteHotel(h.id)}
                              className="text-xs px-3 py-1.5 rounded-lg border border-red-500/30 text-red-400 hover:bg-red-500/10 transition-all">
                              {t('dashboard.delete')}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Bookings */}
        {tab === 'bookings' && (
          <div className="space-y-5 animate-fade-up">
            <h2 className="font-heading text-2xl text-white">{t('dashboard.bookings_list')}</h2>
            <div className="card overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-ink-800">
                      {['ID', 'Hotel', 'Guest', 'Dates', 'Total', 'Status'].map(h => (
                        <th key={h} className="text-left text-xs text-ink-500 font-semibold tracking-wider uppercase px-4 py-3">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {allBookings.map(b => (
                      <tr key={b.id} className="border-b border-ink-800/50 last:border-0 hover:bg-ink-800/20 transition-colors">
                        <td className="px-4 py-3 font-mono text-gold-500 text-xs">{b.id}</td>
                        <td className="px-4 py-3 text-white">{b.hotel.name}</td>
                        <td className="px-4 py-3 text-ink-300">{b.formValues.firstName} {b.formValues.lastName}</td>
                        <td className="px-4 py-3 text-ink-400 text-xs">{b.formValues.checkIn} → {b.formValues.checkOut}</td>
                        <td className="px-4 py-3 text-gold-400 font-semibold">${b.totalPrice}</td>
                        <td className="px-4 py-3">
                          <span className={`badge text-[10px] ${b.status==='confirmed'?'badge-green':b.status==='pending'?'badge-gold':b.status==='cancelled'?'badge-red':'badge-ink'}`}>{b.status}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Users */}
        {tab === 'users' && (
          <div className="space-y-5 animate-fade-up">
            <h2 className="font-heading text-2xl text-white">{t('dashboard.users_list')}</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {users.map(u => (
                <div key={u.id} className="card p-5">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-11 h-11 rounded-full bg-gradient-to-br from-gold-400/20 to-gold-600/20 border border-gold-400/20 flex items-center justify-center text-gold-400 font-bold text-sm">
                      {u.avatar || u.name.slice(0,2).toUpperCase()}
                    </div>
                    <div>
                      <p className="text-white font-semibold text-sm">{u.name}</p>
                      <p className="text-ink-500 text-xs">{u.email}</p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className={`badge text-[10px] ${u.role==='admin'?'badge-red':u.role==='owner'?'badge-gold':'badge-ink'}`}>{u.role}</span>
                    <span className="text-ink-600 text-xs">{new Date(u.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
