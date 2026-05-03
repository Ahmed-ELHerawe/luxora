import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useStore } from '../../store'
import { destinations } from '../../data/mock'

export default function SearchBar() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { searchFilters, setSearchFilters } = useStore()
  const today = new Date().toISOString().split('T')[0]

  return (
    <div className="card p-1.5 shadow-2xl shadow-ink-950/60">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-1.5">
        {/* Destination */}
        <div className="relative bg-ink-800/50 rounded-xl px-4 pt-5 pb-3">
          <label className="label absolute top-2 left-4 mb-0">{t('search.destination')}</label>
          <input type="text" list="dests" placeholder={t('search.where')}
            value={searchFilters.destination}
            onChange={e => setSearchFilters({ destination: e.target.value })}
            className="w-full bg-transparent text-ink-100 text-sm placeholder-ink-500 focus:outline-none" />
          <datalist id="dests">{destinations.map(d => <option key={d} value={d} />)}</datalist>
        </div>

        {/* Check In */}
        <div className="relative bg-ink-800/50 rounded-xl px-4 pt-5 pb-3">
          <label className="label absolute top-2 left-4 mb-0">{t('search.checkin')}</label>
          <input type="date" min={today}
            value={searchFilters.checkIn}
            onChange={e => setSearchFilters({ checkIn: e.target.value })}
            className="w-full bg-transparent text-ink-100 text-sm focus:outline-none" />
        </div>

        {/* Check Out */}
        <div className="relative bg-ink-800/50 rounded-xl px-4 pt-5 pb-3">
          <label className="label absolute top-2 left-4 mb-0">{t('search.checkout')}</label>
          <input type="date" min={searchFilters.checkIn || today}
            value={searchFilters.checkOut}
            onChange={e => setSearchFilters({ checkOut: e.target.value })}
            className="w-full bg-transparent text-ink-100 text-sm focus:outline-none" />
        </div>

        {/* Guests + Search */}
        <div className="flex gap-1.5">
          <div className="relative bg-ink-800/50 rounded-xl px-4 pt-5 pb-3 flex-1">
            <label className="label absolute top-2 left-4 mb-0">{t('search.guests')}</label>
            <select value={searchFilters.guests}
              onChange={e => setSearchFilters({ guests: Number(e.target.value) })}
              className="w-full bg-transparent text-ink-100 text-sm focus:outline-none appearance-none">
              {[1,2,3,4,5,6].map(n => <option key={n} value={n} className="bg-ink-800">{n}</option>)}
            </select>
          </div>
          <button onClick={() => navigate('/hotels')}
            className="btn-gold flex-shrink-0 px-5 rounded-xl flex items-center gap-2 text-sm">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <span className="hidden sm:inline">{t('search.search')}</span>
          </button>
        </div>
      </div>
    </div>
  )
}
