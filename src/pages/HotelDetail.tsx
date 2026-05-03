import { useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useStore } from '../store'
import ImageLightbox from '../components/hotel/ImageLightbox'
import AvailabilityCalendar from '../components/hotel/AvailabilityCalendar'
import WeatherWidget from '../components/weather/WeatherWidget'
import PriceAlertButton from '../components/hotel/PriceAlertButton'
import GuestPhotoGallery from '../components/social/GuestPhotoGallery'

const nearbyTypes = [
  { icon:'🍽️', type:'Restaurants', items:['La Belle Époque — 0.2km','Café du Monde — 0.4km','The Golden Fork — 0.7km'] },
  { icon:'🏛️', type:'Attractions', items:['City Museum — 0.5km','Central Park — 0.8km','Art Gallery — 1.2km'] },
  { icon:'🛍️', type:'Shopping',    items:['Grand Bazaar — 0.3km','Luxury Mall — 0.9km','Local Market — 1.1km'] },
]

export default function HotelDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { hotels, toggleWishlist, isWishlisted, currentUser, getHotelReviews, addReview, createGroupBooking, formatPrice } = useStore()
  const [reviewForm, setReviewForm] = useState({ open:false, rating:5, title:'', comment:'' })
  const [activeTab, setActiveTab] = useState<'info'|'calendar'|'nearby'|'photos'>('info')

  const hotel = hotels.find(h => h.id === id)
  const reviews = hotel ? getHotelReviews(hotel.id) : []
  const wishlisted = hotel ? isWishlisted(hotel.id) : false

  if (!hotel) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center"><p className="text-6xl mb-4">🏨</p><h2 className="font-heading text-2xl text-white mb-4">Hotel not found</h2><button onClick={()=>navigate('/hotels')} className="btn-gold">Back</button></div>
    </div>
  )

  const tabs = [
    {id:'info',label:'📋 Overview'},{id:'calendar',label:'📅 Availability'},
    {id:'nearby',label:'📍 Nearby'},{id:'photos',label:'📸 Photos'},
  ]

  return (
    <div className="min-h-screen pt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        <button onClick={()=>navigate(-1)} className="flex items-center gap-2 text-ink-400 hover:text-gold-400 text-sm mb-5 transition-colors">← Back</button>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <ImageLightbox images={hotel.images.length>1?hotel.images:[hotel.image,hotel.image,hotel.image]} hotelName={hotel.name}/>
            <div>
              <div className="flex items-start justify-between gap-3 flex-wrap">
                <div>
                  <h1 className="font-heading text-3xl sm:text-4xl text-white mb-1">{hotel.name}</h1>
                  <p className="text-ink-400 text-sm flex items-center gap-1.5"><span className="text-gold-500">📍</span>{hotel.location}</p>
                </div>
                <button onClick={()=>toggleWishlist(hotel.id)} className={`p-2.5 rounded-xl border transition-all ${wishlisted?'bg-gold-400/20 border-gold-400/40 text-gold-300':'bg-ink-800 border-ink-700 text-ink-400 hover:text-gold-400'}`}>
                  <svg className="w-5 h-5" fill={wishlisted?'currentColor':'none'} stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"/></svg>
                </button>
              </div>
              <div className="flex items-center gap-4 mt-3 flex-wrap">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-2xl text-gold-400">{hotel.rating}</span>
                  <div className="flex gap-0.5">{Array.from({length:5}).map((_,i)=><span key={i} className="text-gold-400 text-xs">★</span>)}</div>
                  <span className="text-ink-500 text-xs">({hotel.reviewCount.toLocaleString()})</span>
                </div>
                <span className="badge-gold">{hotel.stars} Stars</span>
                {hotel.tags.map(t=><span key={t} className="badge-ink">{t}</span>)}
              </div>
            </div>

            <WeatherWidget city={hotel.location}/>

            <div className="flex gap-1 border-b border-ink-800 overflow-x-auto scrollbar-hide">
              {tabs.map(tab=>(
                <button key={tab.id} onClick={()=>setActiveTab(tab.id as any)}
                  className={`px-4 py-2.5 text-sm font-medium transition-all border-b-2 -mb-px flex-shrink-0 ${activeTab===tab.id?'border-gold-400 text-gold-400':'border-transparent text-ink-400 hover:text-white'}`}>
                  {tab.label}
                </button>
              ))}
            </div>

            {activeTab==='info' && (
              <div className="space-y-6 animate-fade-up">
                <p className="text-ink-300 leading-relaxed">{hotel.description}</p>
                <div>
                  <h3 className="font-heading text-xl text-white mb-3">Amenities</h3>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {hotel.amenities.map(a=><div key={a} className="card px-3 py-2.5 text-center text-xs font-medium text-ink-200">{a}</div>)}
                  </div>
                </div>
                <div>
                  <h3 className="font-heading text-xl text-white mb-3">Room Types</h3>
                  <div className="space-y-2">
                    {hotel.rooms.map(r=>(
                      <div key={r.id} className="card p-4 flex items-center justify-between gap-4">
                        <div><p className="font-semibold text-white text-sm">{r.name}</p><p className="text-ink-400 text-xs mt-0.5">{r.description} · Up to {r.capacity} guests</p></div>
                        <div className="text-right flex-shrink-0"><p className="font-heading text-lg text-white">{formatPrice(hotel.pricePerNight+r.priceExtra)}</p><p className="text-ink-500 text-xs">/ night</p></div>
                      </div>
                    ))}
                  </div>
                </div>
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-heading text-xl text-white">Reviews ({reviews.length})</h3>
                    <button onClick={()=>setReviewForm(f=>({...f,open:!f.open}))} className="btn-outline text-xs py-2 px-4">✍ Write Review</button>
                  </div>
                  {reviewForm.open && (
                    <div className="card p-5 mb-4 space-y-3 animate-fade-up">
                      <div className="flex gap-1">{[1,2,3,4,5].map(s=><button key={s} onClick={()=>setReviewForm(f=>({...f,rating:s}))} className={`text-2xl ${s<=reviewForm.rating?'text-gold-400':'text-ink-700'}`}>★</button>)}</div>
                      <input type="text" placeholder="Review title" value={reviewForm.title} onChange={e=>setReviewForm(f=>({...f,title:e.target.value}))} className="input"/>
                      <textarea rows={3} placeholder="Your experience..." value={reviewForm.comment} onChange={e=>setReviewForm(f=>({...f,comment:e.target.value}))} className="input resize-none"/>
                      <div className="flex gap-2">
                        <button onClick={()=>{if(!currentUser){navigate('/auth');return};addReview(hotel.id,reviewForm.rating,reviewForm.title,reviewForm.comment);setReviewForm({open:false,rating:5,title:'',comment:''})}} className="btn-gold text-sm py-2">Submit</button>
                        <button onClick={()=>setReviewForm(f=>({...f,open:false}))} className="btn-ghost text-sm">Cancel</button>
                      </div>
                    </div>
                  )}
                  {reviews.length===0
                    ?<div className="card p-8 text-center"><p className="text-3xl mb-2">💬</p><p className="text-ink-400 text-sm">No reviews yet</p></div>
                    :<div className="space-y-3">{reviews.map(r=>(
                      <div key={r.id} className="card p-5">
                        <div className="flex items-start justify-between gap-3 mb-2">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-full bg-gold-400/10 border border-gold-400/20 flex items-center justify-center text-gold-400 text-xs font-bold">{r.userName.slice(0,2).toUpperCase()}</div>
                            <div><p className="text-white font-medium text-sm">{r.userName}</p><p className="text-ink-500 text-xs">{new Date(r.createdAt).toLocaleDateString()}</p></div>
                          </div>
                          <div className="flex gap-0.5">{Array.from({length:5}).map((_,i)=><span key={i} className={`text-sm ${i<r.rating?'text-gold-400':'text-ink-700'}`}>★</span>)}</div>
                        </div>
                        <p className="font-semibold text-white text-sm mb-1">{r.title}</p>
                        <p className="text-ink-400 text-sm leading-relaxed">{r.comment}</p>
                      </div>
                    ))}</div>
                  }
                </div>
              </div>
            )}
            {activeTab==='calendar' && <div className="animate-fade-up"><AvailabilityCalendar hotelId={hotel.id} basePrice={hotel.pricePerNight}/></div>}
            {activeTab==='nearby' && (
              <div className="space-y-5 animate-fade-up">
                {nearbyTypes.map(cat=>(
                  <div key={cat.type} className="card p-5">
                    <h3 className="font-heading text-lg text-white mb-4">{cat.icon} {cat.type}</h3>
                    <div className="space-y-2">
                      {cat.items.map(item=>(
                        <div key={item} className="flex items-center justify-between py-2 border-b border-ink-800/50 last:border-0">
                          <span className="text-ink-300 text-sm">{item.split(' — ')[0]}</span>
                          <span className="text-ink-500 text-xs">{item.split(' — ')[1]}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
            {activeTab==='photos' && <div className="animate-fade-up"><GuestPhotoGallery hotelId={hotel.id}/></div>}
          </div>

          <div>
            <div className="card p-6 sticky top-24 space-y-4">
              <div className="flex items-end gap-2">
                <span className="font-heading text-4xl text-white">{formatPrice(hotel.pricePerNight)}</span>
                <span className="text-ink-400 mb-1 text-sm">/ night</span>
              </div>
              <div className="space-y-2">
                {['CHECK IN','CHECK OUT'].map(label=>(
                  <div key={label} className="relative bg-ink-800/50 rounded-xl px-4 pt-5 pb-2.5">
                    <label className="label absolute top-2 left-4 mb-0 text-[9px]">{label}</label>
                    <input type="date" className="w-full bg-transparent text-ink-100 text-sm focus:outline-none"/>
                  </div>
                ))}
                <div className="relative bg-ink-800/50 rounded-xl px-4 pt-5 pb-2.5">
                  <label className="label absolute top-2 left-4 mb-0 text-[9px]">GUESTS</label>
                  <select className="w-full bg-transparent text-ink-100 text-sm focus:outline-none appearance-none">
                    {[1,2,3,4].map(n=><option key={n} className="bg-ink-800">{n} Guest{n>1?'s':''}</option>)}
                  </select>
                </div>
              </div>
              <Link to={`/book/${hotel.id}`} className="btn-gold w-full text-sm py-3 text-center animate-pulse-gold block">Reserve Now ✦</Link>
              <button onClick={()=>{if(!currentUser){navigate('/auth');return};createGroupBooking(hotel.id,hotel.pricePerNight*3*1.15);navigate('/groups')}}
                className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border border-ink-700 hover:border-gold-400/40 text-ink-400 hover:text-gold-400 text-sm font-medium transition-all">
                🤝 Group Booking
              </button>
              <p className="text-center text-ink-600 text-xs">You won't be charged yet</p>
              <div className="border-t border-ink-800 pt-4 space-y-2 text-sm">
                <div className="flex justify-between text-ink-400"><span>{formatPrice(hotel.pricePerNight)} × 1 night</span><span>{formatPrice(hotel.pricePerNight)}</span></div>
                <div className="flex justify-between text-ink-400"><span>Taxes (15%)</span><span>{formatPrice(Math.round(hotel.pricePerNight*0.15))}</span></div>
                <div className="flex justify-between text-white font-semibold pt-2 border-t border-ink-800"><span>Total</span><span className="text-gradient">{formatPrice(hotel.pricePerNight+Math.round(hotel.pricePerNight*0.15))}</span></div>
              </div>
              <PriceAlertButton hotelId={hotel.id} currentPrice={hotel.pricePerNight}/>
              <div className="space-y-1.5">
                {['Free cancellation','Instant confirmation','Best price guarantee'].map(i=>(
                  <div key={i} className="flex items-center gap-2 text-xs text-ink-400"><span className="text-emerald-400">✓</span>{i}</div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
