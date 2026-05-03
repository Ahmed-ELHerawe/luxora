import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { User, Hotel, Booking, Review, SearchFilters, AppNotification, BookingFormValues } from '../types'
import { mockUsers, mockHotels, mockBookings, mockReviews } from '../data/mock'

// ── Extra Types ──
export interface Coupon { code: string; discount: number; expiresAt: string; usedBy: string[] }
export interface SeasonalPrice { hotelId: string; label: string; startDate: string; endDate: string; pricePerNight: number }
export interface ChatMessage { id: string; role: 'user' | 'bot'; text: string; ts: string }
export interface PriceAlert { id: string; userId: string; hotelId: string; targetPrice: number; createdAt: string; triggered: boolean }
export interface LoyaltyTier { name: string; minPoints: number; color: string; perks: string[] }
export interface GuestPhoto { id: string; userId: string; userName: string; hotelId: string; url: string; caption: string; createdAt: string; likes: string[] }
export interface GroupBooking { id: string; createdBy: string; hotelId: string; inviteCode: string; members: { userId: string; name: string; paid: boolean; amount: number }[]; totalAmount: number; status: 'open'|'closed'; createdAt: string }
export interface ItineraryDay { date: string; activities: { time: string; title: string; note: string; icon: string }[] }
export interface Itinerary { id: string; userId: string; title: string; destination: string; days: ItineraryDay[]; createdAt: string; shared: boolean }

export const LOYALTY_TIERS: LoyaltyTier[] = [
  { name: 'Bronze',   minPoints: 0,    color: '#cd7f32', perks: ['Early check-in request', '5% discount on 3rd booking'] },
  { name: 'Silver',   minPoints: 500,  color: '#c0c0c0', perks: ['Free room upgrade request', '10% discount', 'Priority support'] },
  { name: 'Gold',     minPoints: 1500, color: '#e4a52a', perks: ['Guaranteed upgrade', '15% discount', 'Free breakfast', 'Late checkout'] },
  { name: 'Platinum', minPoints: 3000, color: '#e5e4e2', perks: ['Suite upgrade', '20% discount', 'Airport transfer', 'Personal concierge'] },
]

const BOT: Record<string, string> = {
  hello: "Hello! 👋 Welcome to Luxora support. How can I help you?",
  hi: "Hi there! 😊 How can I assist you today?",
  booking: "To book, browse hotels and click 'Reserve Now'. I can help with a specific hotel too!",
  cancel: "You can cancel from 'My Bookings'. Cancellations are free before check-in date.",
  payment: "We accept all major credit cards. Payments are 256-bit SSL encrypted.",
  refund: "Refunds are processed within 5–7 business days after cancellation.",
  checkin: "Standard check-in is from 3:00 PM. Early check-in can be arranged via special requests.",
  checkout: "Standard checkout is at 11:00 AM. Late checkout may be available on request.",
  wifi: "All Luxora hotels offer complimentary high-speed WiFi throughout the property.",
  price: "Prices start from $230/night. Use our filters to find hotels in your budget.",
  discount: "Use coupon code LUXORA10 for 10% off, SUMMER20 for 20%, or VIP30 for 30%!",
  coupon: "Available coupons: LUXORA10 (10%), SUMMER20 (20%), VIP30 (30%). Apply at checkout!",
  loyalty: "Earn 10 points per $1 spent. Redeem at 100 points = $1 off. Reach Gold for 15% discount!",
  points: "You earn 10 loyalty points per dollar spent. Check your Dashboard to see your points!",
  group: "Use Group Booking to split costs! Go to a hotel and click 'Group Booking' to start.",
  help: "I can help with: bookings, cancellations, payments, check-in/out, amenities, coupons, loyalty.",
  thanks: "You're welcome! Anything else I can help with? 😊",
  bye: "Goodbye! Have a wonderful stay with us. ✨",
  weather: "Check the hotel detail page for local weather during your stay dates!",
  currency: "Use the currency switcher in the top bar to see prices in USD, EUR, GBP, EGP, or SAR!",
}
function botReply(t: string) {
  const l = t.toLowerCase()
  for (const [k, v] of Object.entries(BOT)) if (l.includes(k)) return v
  return "I'm not sure about that. For complex queries, email support@luxora.com or call +1 800 LUXORA. 😊"
}

interface AppStore {
  currentUser: User | null; users: User[]
  login: (e: string, p: string) => boolean
  logout: () => void
  updateUser: (d: Partial<User>) => void
  registerUser: (n: string, e: string, p: string, ph: string) => boolean

  hotels: Hotel[]
  addHotel: (h: Hotel) => void
  updateHotel: (id: string, d: Partial<Hotel>) => void
  deleteHotel: (id: string) => void
  toggleHotelActive: (id: string) => void

  toggleWishlist: (id: string) => void
  isWishlisted: (id: string) => boolean

  searchFilters: SearchFilters
  setSearchFilters: (f: Partial<SearchFilters>) => void
  getFilteredHotels: () => Hotel[]

  bookings: Booking[]
  addBooking: (hotel: Hotel, values: BookingFormValues, couponDiscount?: number) => Booking
  updateBookingStatus: (id: string, s: Booking['status']) => void
  cancelBooking: (id: string) => void
  getUserBookings: () => Booking[]
  getHotelBookings: (hotelId: string) => Booking[]
  getAllBookings: () => Booking[]

  reviews: Review[]
  addReview: (hotelId: string, rating: number, title: string, comment: string) => void
  getHotelReviews: (hotelId: string) => Review[]

  notifications: AppNotification[]
  notify: (msg: string, type?: AppNotification['type']) => void
  dismissNotification: (id: string) => void

  pushPermission: string
  requestPushPermission: () => Promise<void>
  sendPushNotification: (title: string, body: string) => void

  coupons: Coupon[]
  validateCoupon: (code: string) => Coupon | null
  addCoupon: (c: Coupon) => void

  seasonalPrices: SeasonalPrice[]
  addSeasonalPrice: (sp: SeasonalPrice) => void
  removeSeasonalPrice: (hotelId: string, label: string) => void
  getPriceForDate: (hotelId: string, date: string) => number | null
  getBookedDates: (hotelId: string) => string[]

  chatMessages: ChatMessage[]
  chatOpen: boolean
  setChatOpen: (v: boolean) => void
  sendChatMessage: (text: string) => void
  clearChat: () => void

  // Loyalty
  loyaltyPoints: Record<string, number>
  addPoints: (userId: string, points: number) => void
  redeemPoints: (userId: string, points: number) => boolean
  getUserPoints: () => number
  getUserTier: () => LoyaltyTier
  getPointsValue: (points: number) => number

  // Price Alerts
  priceAlerts: PriceAlert[]
  addPriceAlert: (hotelId: string, targetPrice: number) => void
  removePriceAlert: (id: string) => void
  getUserAlerts: () => PriceAlert[]
  checkPriceAlerts: () => void

  // Guest Photos
  guestPhotos: GuestPhoto[]
  addGuestPhoto: (hotelId: string, url: string, caption: string) => void
  likePhoto: (photoId: string) => void
  getHotelPhotos: (hotelId: string) => GuestPhoto[]

  // Group Booking
  groupBookings: GroupBooking[]
  createGroupBooking: (hotelId: string, totalAmount: number) => GroupBooking
  joinGroupBooking: (inviteCode: string) => boolean
  markGroupPaid: (groupId: string, userId: string) => void
  getUserGroups: () => GroupBooking[]

  // Itinerary
  itineraries: Itinerary[]
  createItinerary: (title: string, destination: string, days: ItineraryDay[]) => Itinerary
  updateItinerary: (id: string, data: Partial<Itinerary>) => void
  deleteItinerary: (id: string) => void
  getUserItineraries: () => Itinerary[]

  // Currency
  currency: string
  setCurrency: (c: string) => void
  convertPrice: (usd: number) => number
  formatPrice: (usd: number) => string

  language: 'en' | 'ar'
  setLanguage: (l: 'en' | 'ar') => void

  // PWA install
  pwaInstallPrompt: any
  setPwaInstallPrompt: (e: any) => void
  installPWA: () => void
}

const RATES: Record<string, number> = { USD: 1, EUR: 0.92, GBP: 0.79, EGP: 48.5, SAR: 3.75, AED: 3.67 }
const SYMBOLS: Record<string, string> = { USD: '$', EUR: '€', GBP: '£', EGP: 'E£', SAR: '﷼', AED: 'د.إ' }

export const useStore = create<AppStore>()(
  persist(
    (set, get) => ({
      currentUser: null, users: mockUsers,
      login: (email, password) => {
        const user = get().users.find(u => u.email === email && u.password === password)
        if (user) {
          set({ currentUser: user })
          get().notify(`Welcome back, ${user.name}! 👋`, 'success')
          get().sendPushNotification('Signed In', `Welcome back, ${user.name}!`)
          return true
        }
        get().notify('Invalid email or password', 'error'); return false
      },
      logout: () => { set({ currentUser: null }); get().notify('Signed out', 'info') },
      updateUser: (data) => set(s => {
        const u = s.currentUser ? { ...s.currentUser, ...data } : null
        return { currentUser: u, users: s.users.map(x => u && x.id === u.id ? u : x) }
      }),
      registerUser: (name, email, password, phone) => {
        if (get().users.find(u => u.email === email)) { get().notify('Email already in use', 'error'); return false }
        const u: User = { id: `u${Date.now()}`, name, email, password, phone, role: 'guest', avatar: name.slice(0,2).toUpperCase(), createdAt: new Date().toISOString(), wishlist: [] }
        set(s => ({ users: [...s.users, u], currentUser: u }))
        get().notify(`Welcome to Luxora, ${name}! 🎉`, 'success'); return true
      },

      hotels: mockHotels,
      addHotel: (h) => set(s => ({ hotels: [...s.hotels, h] })),
      updateHotel: (id, d) => set(s => ({ hotels: s.hotels.map(h => h.id === id ? { ...h, ...d } : h) })),
      deleteHotel: (id) => set(s => ({ hotels: s.hotels.filter(h => h.id !== id) })),
      toggleHotelActive: (id) => set(s => ({ hotels: s.hotels.map(h => h.id === id ? { ...h, isActive: !h.isActive } : h) })),

      toggleWishlist: (hotelId) => {
        const u = get().currentUser; if (!u) { get().notify('Sign in to save hotels', 'warning'); return }
        const has = u.wishlist.includes(hotelId)
        get().updateUser({ wishlist: has ? u.wishlist.filter(i => i !== hotelId) : [...u.wishlist, hotelId] })
        get().notify(has ? 'Removed from wishlist' : 'Added to wishlist ❤️', 'info')
      },
      isWishlisted: (id) => !!get().currentUser?.wishlist.includes(id),

      searchFilters: { destination:'',checkIn:'',checkOut:'',guests:2,minPrice:0,maxPrice:2000,stars:[],amenities:[],sortBy:'recommended' },
      setSearchFilters: (f) => set(s => ({ searchFilters: { ...s.searchFilters, ...f } })),
      getFilteredHotels: () => {
        const { hotels, searchFilters: f } = get()
        let res = hotels.filter(h => h.isActive)
        if (f.destination) { const q = f.destination.toLowerCase(); res = res.filter(h => h.location.toLowerCase().includes(q)||h.country.toLowerCase().includes(q)||h.name.toLowerCase().includes(q)) }
        if (f.stars.length) res = res.filter(h => f.stars.includes(h.stars))
        res = res.filter(h => h.pricePerNight >= f.minPrice && h.pricePerNight <= f.maxPrice)
        if (f.amenities.length) res = res.filter(h => f.amenities.every(a => h.amenities.includes(a)))
        if (f.sortBy === 'price-asc') res.sort((a,b) => a.pricePerNight - b.pricePerNight)
        else if (f.sortBy === 'price-desc') res.sort((a,b) => b.pricePerNight - a.pricePerNight)
        else if (f.sortBy === 'rating') res.sort((a,b) => b.rating - a.rating)
        return res
      },

      bookings: mockBookings,
      addBooking: (hotel, values, couponDiscount = 0) => {
        const user = get().currentUser!
        const nights = values.checkIn && values.checkOut ? Math.max(1, Math.round((new Date(values.checkOut).getTime()-new Date(values.checkIn).getTime())/86400000)) : 1
        const room = hotel.rooms.find(r => r.id === values.roomTypeId)
        const sp = get().getPriceForDate(hotel.id, values.checkIn)
        const base = sp ?? (hotel.pricePerNight+(room?.priceExtra||0))
        const total = Math.round(base * nights * (1 - couponDiscount/100) * 1.15)
        const b: Booking = { id:`BK-${Date.now()}`, userId: user.id, hotel, formValues: values, totalPrice: total, nights, status:'pending', createdAt: new Date().toISOString() }
        set(s => ({ bookings: [...s.bookings, b] }))
        // Award loyalty points: 10 per $1
        get().addPoints(user.id, Math.floor(total * 10))
        get().notify('Booking submitted! ✨ +' + Math.floor(total*10) + ' loyalty points earned!', 'success')
        get().sendPushNotification('Booking Submitted!', `Your stay at ${hotel.name} is pending.`)
        get().checkPriceAlerts()
        return b
      },
      updateBookingStatus: (id, status) => {
        set(s => ({ bookings: s.bookings.map(b => b.id === id ? { ...b, status } : b) }))
        const b = get().bookings.find(x => x.id === id)
        if (b && status === 'confirmed') { get().notify(`Booking confirmed! ✅`, 'success'); get().sendPushNotification('Confirmed! ✅', `Your stay at ${b.hotel.name} is confirmed.`) }
        if (b && status === 'cancelled') { get().notify(`Booking cancelled.`, 'info'); get().sendPushNotification('Cancelled', `Booking at ${b.hotel.name} was cancelled.`) }
      },
      cancelBooking: (id) => get().updateBookingStatus(id, 'cancelled'),
      getUserBookings: () => { const u = get().currentUser; return u ? get().bookings.filter(b => b.userId === u.id) : [] },
      getHotelBookings: (id) => get().bookings.filter(b => b.hotel.id === id),
      getAllBookings: () => get().bookings,

      reviews: mockReviews,
      addReview: (hotelId, rating, title, comment) => {
        const u = get().currentUser; if (!u) return
        set(s => ({ reviews: [...s.reviews, { id:`rv${Date.now()}`, userId:u.id, userName:u.name, hotelId, rating, title, comment, createdAt:new Date().toISOString() }] }))
        get().notify('Review submitted! 🙏', 'success')
      },
      getHotelReviews: (id) => get().reviews.filter(r => r.hotelId === id),

      notifications: [],
      notify: (message, type: AppNotification['type'] = 'info') => {
        const id = `n${Date.now()}`
        set(s => ({ notifications: [...s.notifications, { id, message, type }] }))
        setTimeout(() => get().dismissNotification(id), 5000)
      },
      dismissNotification: (id) => set(s => ({ notifications: s.notifications.filter(n => n.id !== id) })),

      pushPermission: 'default',
      requestPushPermission: async () => {
        if (!('Notification' in window)) return
        const p = await Notification.requestPermission()
        set({ pushPermission: p })
        if (p === 'granted') get().notify('Push notifications enabled! 🔔', 'success')
      },
      sendPushNotification: (title, body) => {
        if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
          try { new Notification(title, { body }) } catch {}
        }
      },

      coupons: [
        { code:'LUXORA10', discount:10, expiresAt:'2025-12-31', usedBy:[] },
        { code:'SUMMER20', discount:20, expiresAt:'2025-08-31', usedBy:[] },
        { code:'VIP30',    discount:30, expiresAt:'2025-12-31', usedBy:[] },
      ],
      validateCoupon: (code) => {
        const c = get().coupons.find(x => x.code.toUpperCase()===code.toUpperCase())
        if (!c || new Date(c.expiresAt) < new Date()) return null
        const u = get().currentUser
        if (u && c.usedBy.includes(u.id)) return null
        return c
      },
      addCoupon: (c) => set(s => ({ coupons: [...s.coupons, c] })),

      seasonalPrices: [
        { hotelId:'h1', label:'Summer Peak',  startDate:'2025-07-01', endDate:'2025-08-31', pricePerNight:520 },
        { hotelId:'h2', label:'Spring Special',startDate:'2025-04-01', endDate:'2025-05-31', pricePerNight:290 },
        { hotelId:'h3', label:'New Year',      startDate:'2024-12-26', endDate:'2025-01-05', pricePerNight:750 },
      ],
      addSeasonalPrice: (sp) => set(s => ({ seasonalPrices: [...s.seasonalPrices, sp] })),
      removeSeasonalPrice: (hotelId, label) => set(s => ({ seasonalPrices: s.seasonalPrices.filter(x => !(x.hotelId===hotelId&&x.label===label)) })),
      getPriceForDate: (hotelId, date) => {
        if (!date) return null
        const d = new Date(date)
        const sp = get().seasonalPrices.find(x => x.hotelId===hotelId && new Date(x.startDate)<=d && d<=new Date(x.endDate))
        return sp ? sp.pricePerNight : null
      },
      getBookedDates: (hotelId) => {
        const dates: string[] = []
        get().bookings.filter(b => b.hotel.id===hotelId && b.status!=='cancelled').forEach(b => {
          if (!b.formValues.checkIn||!b.formValues.checkOut) return
          const cur = new Date(b.formValues.checkIn), end = new Date(b.formValues.checkOut)
          while (cur < end) { dates.push(cur.toISOString().split('T')[0]); cur.setDate(cur.getDate()+1) }
        })
        return dates
      },

      chatMessages: [],
      chatOpen: false,
      setChatOpen: (v) => set({ chatOpen: v }),
      sendChatMessage: (text) => {
        set(s => ({ chatMessages: [...s.chatMessages, { id:`m${Date.now()}`, role:'user', text, ts:new Date().toISOString() }] }))
        setTimeout(() => set(s => ({ chatMessages: [...s.chatMessages, { id:`m${Date.now()+1}`, role:'bot', text:botReply(text), ts:new Date().toISOString() }] })), 850)
      },
      clearChat: () => set({ chatMessages: [] }),

      // ── Loyalty ──
      loyaltyPoints: { u3: 1200 }, // demo: guest has 1200 points
      addPoints: (userId, points) => set(s => ({ loyaltyPoints: { ...s.loyaltyPoints, [userId]: (s.loyaltyPoints[userId]||0) + points } })),
      redeemPoints: (userId, points) => {
        const current = get().loyaltyPoints[userId] || 0
        if (current < points) { get().notify('Not enough points', 'error'); return false }
        set(s => ({ loyaltyPoints: { ...s.loyaltyPoints, [userId]: current - points } }))
        get().notify(`Redeemed ${points} points! 🎉`, 'success')
        return true
      },
      getUserPoints: () => { const u = get().currentUser; return u ? (get().loyaltyPoints[u.id]||0) : 0 },
      getUserTier: () => {
        const pts = get().getUserPoints()
        return [...LOYALTY_TIERS].reverse().find(t => pts >= t.minPoints) || LOYALTY_TIERS[0]
      },
      getPointsValue: (points) => Math.floor(points / 100), // 100 points = $1

      // ── Price Alerts ──
      priceAlerts: [],
      addPriceAlert: (hotelId, targetPrice) => {
        const u = get().currentUser; if (!u) { get().notify('Sign in to set alerts', 'warning'); return }
        const existing = get().priceAlerts.find(a => a.hotelId===hotelId && a.userId===u.id)
        if (existing) { get().notify('Alert already set for this hotel', 'info'); return }
        set(s => ({ priceAlerts: [...s.priceAlerts, { id:`pa${Date.now()}`, userId:u.id, hotelId, targetPrice, createdAt:new Date().toISOString(), triggered:false }] }))
        get().notify(`Price alert set for $${targetPrice}! 🔔`, 'success')
      },
      removePriceAlert: (id) => set(s => ({ priceAlerts: s.priceAlerts.filter(a => a.id !== id) })),
      getUserAlerts: () => { const u = get().currentUser; return u ? get().priceAlerts.filter(a => a.userId===u.id) : [] },
      checkPriceAlerts: () => {
        const { hotels, priceAlerts } = get()
        priceAlerts.filter(a => !a.triggered).forEach(alert => {
          const hotel = hotels.find(h => h.id === alert.hotelId)
          if (hotel && hotel.pricePerNight <= alert.targetPrice) {
            get().notify(`🎉 Price drop! ${hotel.name} is now $${hotel.pricePerNight}/night`, 'success')
            get().sendPushNotification('Price Drop Alert! 🎉', `${hotel.name} is now $${hotel.pricePerNight}/night`)
            set(s => ({ priceAlerts: s.priceAlerts.map(a => a.id===alert.id ? {...a, triggered:true} : a) }))
          }
        })
      },

      // ── Guest Photos ──
      guestPhotos: [
        { id:'gp1', userId:'u3', userName:'Sophie Laurent', hotelId:'h1', url:'https://images.unsplash.com/photo-1582719508461-905c673771fd?w=800&q=80', caption:'Amazing view from our suite!', createdAt:'2024-01-15T00:00:00Z', likes:['u2'] },
        { id:'gp2', userId:'u3', userName:'Sophie Laurent', hotelId:'h2', url:'https://images.unsplash.com/photo-1570213489059-0aac6626cade?w=800&q=80', caption:'Magical sunset at the caldera', createdAt:'2024-02-10T00:00:00Z', likes:[] },
      ],
      addGuestPhoto: (hotelId, url, caption) => {
        const u = get().currentUser; if (!u) return
        set(s => ({ guestPhotos: [...s.guestPhotos, { id:`gp${Date.now()}`, userId:u.id, userName:u.name, hotelId, url, caption, createdAt:new Date().toISOString(), likes:[] }] }))
        get().notify('Photo uploaded! 📸', 'success')
      },
      likePhoto: (photoId) => {
        const u = get().currentUser; if (!u) return
        set(s => ({ guestPhotos: s.guestPhotos.map(p => {
          if (p.id !== photoId) return p
          const liked = p.likes.includes(u.id)
          return { ...p, likes: liked ? p.likes.filter(id => id!==u.id) : [...p.likes, u.id] }
        })}))
      },
      getHotelPhotos: (hotelId) => get().guestPhotos.filter(p => p.hotelId === hotelId),

      // ── Group Booking ──
      groupBookings: [],
      createGroupBooking: (hotelId, totalAmount) => {
        const u = get().currentUser!
        const code = Math.random().toString(36).substring(2, 8).toUpperCase()
        const group: GroupBooking = { id:`gb${Date.now()}`, createdBy:u.id, hotelId, inviteCode:code, members:[{ userId:u.id, name:u.name, paid:false, amount:totalAmount }], totalAmount, status:'open', createdAt:new Date().toISOString() }
        set(s => ({ groupBookings: [...s.groupBookings, group] }))
        get().notify(`Group booking created! Share code: ${code} 🎉`, 'success')
        return group
      },
      joinGroupBooking: (inviteCode) => {
        const u = get().currentUser; if (!u) { get().notify('Sign in to join', 'warning'); return false }
        const group = get().groupBookings.find(g => g.inviteCode===inviteCode && g.status==='open')
        if (!group) { get().notify('Invalid or expired invite code', 'error'); return false }
        if (group.members.find(m => m.userId===u.id)) { get().notify('You already joined this group', 'info'); return false }
        const splitAmount = Math.round(group.totalAmount / (group.members.length + 1))
        set(s => ({ groupBookings: s.groupBookings.map(g => g.id===group.id ? { ...g, members:[...g.members, { userId:u.id, name:u.name, paid:false, amount:splitAmount }] } : g) }))
        get().notify(`Joined group booking! Your share: $${splitAmount} 🤝`, 'success')
        return true
      },
      markGroupPaid: (groupId, userId) => set(s => ({ groupBookings: s.groupBookings.map(g => g.id===groupId ? { ...g, members: g.members.map(m => m.userId===userId ? {...m, paid:true} : m) } : g) })),
      getUserGroups: () => { const u = get().currentUser; return u ? get().groupBookings.filter(g => g.members.some(m => m.userId===u.id)) : [] },

      // ── Itinerary ──
      itineraries: [],
      createItinerary: (title, destination, days) => {
        const u = get().currentUser!
        const itin: Itinerary = { id:`it${Date.now()}`, userId:u.id, title, destination, days, createdAt:new Date().toISOString(), shared:false }
        set(s => ({ itineraries: [...s.itineraries, itin] }))
        get().notify('Itinerary created! 🗺️', 'success')
        return itin
      },
      updateItinerary: (id, data) => set(s => ({ itineraries: s.itineraries.map(i => i.id===id ? {...i,...data} : i) })),
      deleteItinerary: (id) => set(s => ({ itineraries: s.itineraries.filter(i => i.id!==id) })),
      getUserItineraries: () => { const u = get().currentUser; return u ? get().itineraries.filter(i => i.userId===u.id) : [] },

      // ── Currency ──
      currency: 'USD',
      setCurrency: (c) => set({ currency: c }),
      convertPrice: (usd) => {
        const { currency } = get()
        return Math.round(usd * (RATES[currency] || 1) * 100) / 100
      },
      formatPrice: (usd) => {
        const { currency, convertPrice } = get()
        const sym = SYMBOLS[currency] || '$'
        const val = convertPrice(usd)
        return `${sym}${val.toLocaleString()}`
      },

      // ── Language ──
      language: 'en',
      setLanguage: (lang) => {
        set({ language: lang })
        document.documentElement.dir = lang==='ar'?'rtl':'ltr'
        document.documentElement.lang = lang
      },

      // ── PWA ──
      pwaInstallPrompt: null,
      setPwaInstallPrompt: (e) => set({ pwaInstallPrompt: e }),
      installPWA: () => {
        const prompt = get().pwaInstallPrompt
        if (prompt) { prompt.prompt(); set({ pwaInstallPrompt: null }) }
      },
    }),
    {
      name: 'luxora-v4',
      partialize: s => ({
        bookings: s.bookings, language: s.language, reviews: s.reviews,
        pushPermission: s.pushPermission, loyaltyPoints: s.loyaltyPoints,
        priceAlerts: s.priceAlerts, guestPhotos: s.guestPhotos,
        groupBookings: s.groupBookings, itineraries: s.itineraries,
        currency: s.currency,
      })
    }
  )
)
