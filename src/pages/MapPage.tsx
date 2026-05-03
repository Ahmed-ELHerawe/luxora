import { useState, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet'
import L from 'leaflet'
import { useStore } from '../store'
import { Hotel } from '../types'

// Fix default marker icon
delete (L.Icon.Default.prototype as any)._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
})

const goldIcon = new L.DivIcon({
  className: '',
  html: `<div style="width:32px;height:32px;background:linear-gradient(135deg,#e4a52a,#d4871a);border-radius:50% 50% 50% 0;transform:rotate(-45deg);border:2px solid rgba(255,255,255,0.3);box-shadow:0 4px 12px rgba(228,165,42,0.5)">
    <span style="display:flex;align-items:center;justify-content:center;width:100%;height:100%;transform:rotate(45deg);font-size:13px">🏨</span>
  </div>`,
  iconSize: [32, 32],
  iconAnchor: [16, 32],
  popupAnchor: [0, -36],
})

function FlyTo({ hotel }: { hotel: Hotel | null }) {
  const map = useMap()
  useEffect(() => {
    if (hotel) map.flyTo([hotel.lat, hotel.lng], 12, { duration: 1.2 })
  }, [hotel])
  return null
}

export default function MapPage() {
  const { t } = useTranslation()
  const { hotels, toggleWishlist, isWishlisted } = useStore()
  const [selected, setSelected] = useState<Hotel | null>(null)
  const [search, setSearch] = useState('')

  const filtered = hotels.filter(h => h.isActive && (
    !search || h.name.toLowerCase().includes(search.toLowerCase()) ||
    h.location.toLowerCase().includes(search.toLowerCase())
  ))

  return (
    <div className="min-h-screen pt-16 flex flex-col lg:flex-row">
      {/* Sidebar */}
      <div className="w-full lg:w-80 xl:w-96 flex-shrink-0 bg-ink-950 border-r border-ink-800/50 flex flex-col h-[calc(100vh-64px)] sticky top-16">
        <div className="p-4 border-b border-ink-800/50">
          <p className="section-label mb-1">{t('map.tag')}</p>
          <h2 className="font-heading text-xl text-white mb-3">{t('map.title')}</h2>
          <input type="text" placeholder="Search hotels..." value={search}
            onChange={e => setSearch(e.target.value)}
            className="input text-sm" />
        </div>

        <div className="flex-1 overflow-y-auto scrollbar-hide p-3 space-y-2">
          {filtered.map(hotel => (
            <button key={hotel.id} onClick={() => setSelected(hotel)}
              className={`w-full text-left flex gap-3 p-3 rounded-xl border transition-all ${selected?.id === hotel.id ? 'border-gold-400/50 bg-gold-400/8' : 'border-ink-800/50 hover:border-ink-700 hover:bg-ink-800/40'}`}>
              <img src={hotel.image} alt={hotel.name} className="w-16 h-14 object-cover rounded-lg flex-shrink-0" />
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 mb-0.5">
                  <p className="text-white text-sm font-semibold truncate">{hotel.name}</p>
                </div>
                <p className="text-ink-500 text-xs truncate">📍 {hotel.location}</p>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-gold-400 text-xs font-semibold">${hotel.pricePerNight}<span className="text-ink-500 font-normal">/n</span></span>
                  <span className="text-gold-400 text-xs">{hotel.rating}★</span>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Map */}
      <div className="flex-1 h-[50vh] lg:h-[calc(100vh-64px)] relative">
        <MapContainer
          center={[30, 15]}
          zoom={2}
          className="w-full h-full"
          zoomControl={true}>
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution='© OpenStreetMap'
          />
          <FlyTo hotel={selected} />
          {filtered.map(hotel => (
            <Marker key={hotel.id} position={[hotel.lat, hotel.lng]} icon={goldIcon}
              eventHandlers={{ click: () => setSelected(hotel) }}>
              <Popup>
                <div className="min-w-[200px]">
                  <img src={hotel.image} alt={hotel.name} className="w-full h-28 object-cover rounded-t-lg -mx-3 -mt-3 mb-3" style={{width:'calc(100% + 24px)'}} />
                  <p className="font-semibold text-white text-sm mb-0.5">{hotel.name}</p>
                  <p className="text-ink-400 text-xs mb-2">📍 {hotel.location}</p>
                  <div className="flex items-center justify-between">
                    <span className="text-gold-400 font-semibold">${hotel.pricePerNight}<span className="text-ink-400 text-xs font-normal">/night</span></span>
                    <span className="text-gold-400 text-xs">{hotel.rating}★</span>
                  </div>
                  <div className="flex gap-2 mt-3">
                    <Link to={`/hotels/${hotel.id}`}
                      className="flex-1 bg-gold-400 text-ink-950 text-xs font-bold py-1.5 rounded-lg text-center hover:bg-gold-300 transition-colors">
                      View Hotel
                    </Link>
                    <button onClick={() => toggleWishlist(hotel.id)}
                      className={`px-2 py-1.5 rounded-lg border text-xs transition-colors ${isWishlisted(hotel.id) ? 'border-gold-400/50 text-gold-400 bg-gold-400/10' : 'border-ink-700 text-ink-400 hover:text-gold-400'}`}>
                      ❤
                    </button>
                  </div>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>

        {/* Selected hotel overlay */}
        {selected && (
          <div className="absolute bottom-4 left-4 right-4 lg:left-auto lg:right-4 lg:w-72 card p-4 shadow-2xl animate-fade-up">
            <div className="flex gap-3">
              <img src={selected.image} alt={selected.name} className="w-20 h-16 object-cover rounded-xl flex-shrink-0" />
              <div className="min-w-0">
                <p className="font-heading text-base text-white truncate">{selected.name}</p>
                <p className="text-ink-400 text-xs mb-1.5">📍 {selected.location}</p>
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-gold-400">${selected.pricePerNight}<span className="text-ink-500 text-xs font-normal">/n</span></span>
                  <span className="text-xs text-gold-400">{selected.rating}★</span>
                </div>
              </div>
              <button onClick={() => setSelected(null)} className="text-ink-600 hover:text-white ml-auto flex-shrink-0">×</button>
            </div>
            <div className="flex gap-2 mt-3">
              <Link to={`/hotels/${selected.id}`} className="btn-gold flex-1 text-xs py-2">View Details →</Link>
              <Link to={`/book/${selected.id}`} className="btn-outline flex-1 text-xs py-2">Book Now</Link>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
