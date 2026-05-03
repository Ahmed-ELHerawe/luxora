import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import HotelCard from '../components/hotel/HotelCard'
import { useStore } from '../store'

export default function Wishlist() {
  const { t } = useTranslation()
  const { hotels, currentUser } = useStore()
  const saved = hotels.filter(h => currentUser?.wishlist.includes(h.id))

  return (
    <div className="min-h-screen pt-20 pb-16">
      <div className="max-w-7xl mx-auto px-6">
        <div className="mb-10">
          <p className="section-label mb-2">{t('wishlist.tag')}</p>
          <h1 className="font-heading text-4xl text-white">{t('wishlist.title')}</h1>
        </div>

        {saved.length === 0 ? (
          <div className="card p-16 text-center">
            <p className="text-6xl mb-4">❤️</p>
            <h3 className="font-heading text-2xl text-white mb-2">{t('wishlist.empty')}</h3>
            <p className="text-ink-400 mb-8 text-sm">{t('wishlist.empty_sub')}</p>
            <Link to="/hotels" className="btn-gold">Explore Hotels</Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {saved.map((h, i) => <HotelCard key={h.id} hotel={h} index={i} />)}
          </div>
        )}
      </div>
    </div>
  )
}
