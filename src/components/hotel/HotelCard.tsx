import { Link } from 'react-router-dom'
import { useStore } from '../../store'
import { Hotel } from '../../types'

interface Props { hotel: Hotel; index?: number }

export default function HotelCard({ hotel, index = 0 }: Props) {
  const { toggleWishlist, isWishlisted, currentUser } = useStore()
  const wishlisted = isWishlisted(hotel.id)

  return (
    <div className="animate-fade-up card-hover group overflow-hidden"
      style={{ animationDelay: `${index * 70}ms`, animationFillMode: 'both' }}>
      {/* Image */}
      <div className="relative overflow-hidden h-52">
        <img src={hotel.image} alt={hotel.name}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink-950/70 via-transparent to-transparent" />

        {/* Stars */}
        <div className="absolute top-3 left-3 flex gap-0.5">
          {Array.from({ length: hotel.stars }).map((_, i) => (
            <span key={i} className="text-gold-400 text-xs drop-shadow">★</span>
          ))}
        </div>

        {/* Wishlist */}
        <button
          onClick={(e) => { e.preventDefault(); toggleWishlist(hotel.id) }}
          className={`absolute top-3 right-3 p-2 rounded-full backdrop-blur-md border transition-all duration-200 ${wishlisted ? 'bg-gold-400/30 border-gold-400/50 text-gold-300' : 'bg-ink-900/50 border-ink-700/50 text-ink-300 hover:text-gold-400'}`}>
          <svg className="w-4 h-4" fill={wishlisted ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
          </svg>
        </button>

        {/* Tags */}
        <div className="absolute bottom-3 left-3 flex gap-1.5 flex-wrap">
          {hotel.tags.slice(0, 2).map(tag => (
            <span key={tag} className="badge-ink text-[10px]">{tag}</span>
          ))}
        </div>

        {/* Price */}
        <div className="absolute bottom-3 right-3 text-right">
          <span className="font-heading text-xl font-semibold text-white">${hotel.pricePerNight}</span>
          <span className="text-ink-400 text-xs block">/ night</span>
        </div>
      </div>

      {/* Body */}
      <div className="p-4">
        <h3 className="font-heading text-lg text-white group-hover:text-gold-300 transition-colors truncate">{hotel.name}</h3>
        <p className="text-ink-400 text-xs flex items-center gap-1 mt-0.5 mb-2">
          <span className="text-gold-500/70">📍</span>{hotel.location}
        </p>
        <p className="text-ink-400 text-xs line-clamp-2 leading-relaxed mb-3">{hotel.description}</p>

        {/* Amenities */}
        <div className="flex flex-wrap gap-1 mb-3">
          {hotel.amenities.slice(0, 3).map(a => (
            <span key={a} className="text-[10px] bg-ink-800 text-ink-300 px-2 py-0.5 rounded-lg">{a}</span>
          ))}
          {hotel.amenities.length > 3 && <span className="text-[10px] text-ink-500 px-1">+{hotel.amenities.length - 3}</span>}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between pt-3 border-t border-ink-800">
          <div className="flex items-center gap-1.5">
            <span className="text-gold-400 font-semibold text-sm">{hotel.rating}</span>
            <div className="flex gap-0.5">{Array.from({ length: 5 }).map((_, i) => <span key={i} className={`text-[10px] ${i < Math.floor(hotel.rating) ? 'text-gold-400' : 'text-ink-700'}`}>★</span>)}</div>
            <span className="text-ink-500 text-[10px]">({hotel.reviewCount.toLocaleString()})</span>
          </div>
          <Link to={`/hotels/${hotel.id}`}
            className="text-xs font-semibold text-gold-400 hover:text-gold-300 transition-colors flex items-center gap-1">
            View →
          </Link>
        </div>
      </div>
    </div>
  )
}
