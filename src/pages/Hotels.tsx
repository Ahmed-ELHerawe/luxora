import { useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import HotelCard from '../components/hotel/HotelCard'
import SearchBar from '../components/hotel/SearchBar'
import { useStore } from '../store'
import { amenityOptions } from '../data/mock'

export default function Hotels() {
  const { t } = useTranslation()
  const [searchParams, setSearchParams] = useSearchParams()
  const { searchFilters, setSearchFilters, getFilteredHotels } = useStore()

  // Sync URL params → store on mount
  useEffect(() => {
    const dest = searchParams.get('destination')
    const sort = searchParams.get('sort')
    const maxP = searchParams.get('maxPrice')
    if (dest) setSearchFilters({ destination: dest })
    if (sort) setSearchFilters({ sortBy: sort as any })
    if (maxP) setSearchFilters({ maxPrice: Number(maxP) })
  }, [])

  // Sync store → URL params
  useEffect(() => {
    const p: Record<string, string> = {}
    if (searchFilters.destination) p.destination = searchFilters.destination
    if (searchFilters.sortBy !== 'recommended') p.sort = searchFilters.sortBy
    if (searchFilters.maxPrice < 2000) p.maxPrice = String(searchFilters.maxPrice)
    setSearchParams(p, { replace: true })
  }, [searchFilters.destination, searchFilters.sortBy, searchFilters.maxPrice])

  const hotels = getFilteredHotels()

  const toggleStar = (s: number) => {
    const cur = searchFilters.stars
    setSearchFilters({ stars: cur.includes(s) ? cur.filter(x => x !== s) : [...cur, s] })
  }

  const toggleAmenity = (a: string) => {
    const cur = searchFilters.amenities
    setSearchFilters({ amenities: cur.includes(a) ? cur.filter(x => x !== a) : [...cur, a] })
  }

  const sortOptions = [
    { value: 'recommended', label: t('filters.recommended') },
    { value: 'price-asc', label: t('filters.price_low') },
    { value: 'price-desc', label: t('filters.price_high') },
    { value: 'rating', label: t('filters.rating') },
  ]

  return (
    <div className="min-h-screen pt-16">
      {/* Sticky search */}
      <div className="sticky top-16 z-40 bg-ink-950/90 backdrop-blur-xl border-b border-ink-800/50 px-6 py-3">
        <div className="max-w-7xl mx-auto">
          <div className="hidden md:block mb-3"><SearchBar /></div>
          <div className="flex items-center justify-between">
            <p className="text-ink-400 text-sm">
              <span className="text-white font-semibold">{hotels.length}</span> {t('filters.results', { n: '' }).replace('{{n}}', String(hotels.length)).split(hotels.length + ' ')[1] || 'properties found'}
            </p>
            <select value={searchFilters.sortBy}
              onChange={e => setSearchFilters({ sortBy: e.target.value as any })}
              className="bg-ink-800 border border-ink-700 text-ink-200 text-xs rounded-xl px-3 py-2 focus:outline-none focus:border-gold-400/40">
              {sortOptions.map(o => <option key={o.value} value={o.value} className="bg-ink-800">{o.label}</option>)}
            </select>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8 flex gap-8">
        {/* Sidebar */}
        <aside className="hidden lg:block w-56 flex-shrink-0">
          <div className="card p-5 sticky top-40 space-y-6">
            <h3 className="font-heading text-white text-lg">{t('filters.filters')}</h3>

            {/* Stars */}
            <div>
              <p className="label mb-2">{t('filters.stars')}</p>
              <div className="space-y-1.5">
                {[5, 4, 3].map(s => (
                  <label key={s} className="flex items-center gap-2.5 cursor-pointer group">
                    <div onClick={() => toggleStar(s)}
                      className={`w-4 h-4 rounded-md border-2 flex items-center justify-center cursor-pointer transition-all ${searchFilters.stars.includes(s) ? 'bg-gold-400 border-gold-400' : 'border-ink-600 group-hover:border-gold-400/40'}`}>
                      {searchFilters.stars.includes(s) && <span className="text-ink-950 text-[10px] font-bold">✓</span>}
                    </div>
                    <span className="text-ink-300 text-xs group-hover:text-white transition-colors">{'★'.repeat(s)} {s} Stars</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Price */}
            <div>
              <p className="label mb-2">{t('filters.price')}</p>
              <input type="range" min={0} max={2000} step={50}
                value={searchFilters.maxPrice}
                onChange={e => setSearchFilters({ maxPrice: Number(e.target.value) })}
                className="w-full accent-gold-400" />
              <div className="flex justify-between text-ink-500 text-xs mt-1">
                <span>$0</span><span className="text-gold-400 font-semibold">${searchFilters.maxPrice}</span>
              </div>
            </div>

            {/* Amenities */}
            <div>
              <p className="label mb-2">{t('filters.amenities')}</p>
              <div className="space-y-1.5">
                {amenityOptions.slice(0, 7).map(a => (
                  <label key={a} className="flex items-center gap-2.5 cursor-pointer group">
                    <div onClick={() => toggleAmenity(a)}
                      className={`w-4 h-4 rounded-md border-2 flex items-center justify-center cursor-pointer transition-all ${searchFilters.amenities.includes(a) ? 'bg-gold-400 border-gold-400' : 'border-ink-600 group-hover:border-gold-400/40'}`}>
                      {searchFilters.amenities.includes(a) && <span className="text-ink-950 text-[10px] font-bold">✓</span>}
                    </div>
                    <span className="text-ink-300 text-xs group-hover:text-white transition-colors">{a}</span>
                  </label>
                ))}
              </div>
            </div>

            <button onClick={() => setSearchFilters({ stars: [], amenities: [], maxPrice: 2000, destination: '' })}
              className="text-xs text-ink-500 hover:text-gold-400 transition-colors w-full text-center">
              {t('filters.reset')}
            </button>
          </div>
        </aside>

        {/* Grid */}
        <div className="flex-1 min-w-0">
          {hotels.length === 0 ? (
            <div className="text-center py-24">
              <p className="text-5xl mb-4">🔍</p>
              <h3 className="font-heading text-2xl text-white mb-2">No hotels found</h3>
              <p className="text-ink-400 text-sm mb-6">Try adjusting your filters</p>
              <button onClick={() => setSearchFilters({ stars: [], amenities: [], maxPrice: 2000, destination: '' })} className="btn-outline text-sm">
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
              {hotels.map((h, i) => <HotelCard key={h.id} hotel={h} index={i} />)}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
