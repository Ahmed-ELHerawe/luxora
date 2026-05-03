import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useStore } from '../../store'
import i18n from '../../i18n'
import PushBell from '../notifications/PushBell'
import CurrencySelector from '../currency/CurrencySelector'

export default function Navbar() {
  const { t } = useTranslation()
  const location = useLocation()
  const { currentUser, logout, language, setLanguage, getUserBookings, getUserPoints, getUserTier } = useStore()
  const [menuOpen, setMenuOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const pendingCount = getUserBookings().filter(b => b.status === 'pending').length
  const wishlistCount = currentUser?.wishlist.length || 0
  const tier = getUserTier()
  const points = getUserPoints()
  const toggleLang = () => { const n = language==='en'?'ar':'en'; setLanguage(n); i18n.changeLanguage(n) }
  const navLinks = [{to:'/',label:t('nav.home')},{to:'/hotels',label:t('nav.hotels')},{to:'/map',label:t('nav.map')},{to:'/ai',label:'✨ AI'}]
  const isActive = (p: string) => location.pathname === p
  return (
    <nav className="fixed top-0 inset-x-0 z-50 bg-ink-950/80 backdrop-blur-xl border-b border-ink-800/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        <Link to="/" className="flex items-center gap-2 flex-shrink-0">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-gold-400 to-gold-600 flex items-center justify-center"><span className="text-ink-950 font-heading font-bold text-sm">L</span></div>
          <span className="font-heading text-lg font-semibold text-white hidden sm:block">Luxo<span className="text-gold-400">ra</span></span>
        </Link>
        <div className="hidden md:flex items-center gap-1">
          {navLinks.map(l=><Link key={l.to} to={l.to} className={`px-3 py-2 rounded-xl text-sm font-medium transition-all ${isActive(l.to)?'bg-gold-400/15 text-gold-300':'text-ink-400 hover:text-white hover:bg-ink-800'}`}>{l.label}</Link>)}
        </div>
        <div className="flex items-center gap-1.5">
          <div className="hidden lg:block"><PushBell/></div>
          <div className="hidden sm:block"><CurrencySelector/></div>
          <button onClick={toggleLang} className="hidden sm:flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-ink-700 hover:border-gold-400/40 text-ink-400 hover:text-gold-400 text-xs font-semibold transition-all">{language==='en'?'🇸🇦':'🇬🇧'}</button>
          {currentUser ? (
            <>
              <Link to="/wishlist" className="relative p-2 rounded-xl hover:bg-ink-800 text-ink-400 hover:text-gold-400 transition-all hidden sm:flex">
                <svg className="w-5 h-5" fill={wishlistCount>0?'currentColor':'none'} stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"/></svg>
                {wishlistCount>0&&<span className="absolute top-1 right-1 w-3.5 h-3.5 bg-gold-400 text-ink-950 text-[9px] font-bold rounded-full flex items-center justify-center">{wishlistCount}</span>}
              </Link>
              <Link to="/bookings" className="relative p-2 rounded-xl hover:bg-ink-800 text-ink-400 hover:text-white transition-all hidden sm:flex">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>
                {pendingCount>0&&<span className="absolute top-1 right-1 w-3.5 h-3.5 bg-gold-400 text-ink-950 text-[9px] font-bold rounded-full flex items-center justify-center">{pendingCount}</span>}
              </Link>
              <div className="relative">
                <button onClick={()=>setProfileOpen(!profileOpen)} className="flex items-center gap-1.5 px-2 py-1.5 rounded-xl hover:bg-ink-800 transition-all">
                  <div className="relative">
                    <div className="w-7 h-7 rounded-full bg-gradient-to-br from-gold-400 to-gold-600 flex items-center justify-center text-ink-950 text-xs font-bold">{currentUser.avatar||currentUser.name.slice(0,2).toUpperCase()}</div>
                    <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-ink-950" style={{background:tier.color}}/>
                  </div>
                  <span className="text-sm text-ink-200 hidden sm:block">{currentUser.name.split(' ')[0]}</span>
                </button>
                {profileOpen && (
                  <div className="absolute right-0 mt-2 w-56 card shadow-2xl py-1 z-50" onClick={()=>setProfileOpen(false)}>
                    <div className="px-4 py-3 border-b border-ink-800">
                      <p className="text-sm font-semibold text-white">{currentUser.name}</p>
                      <p className="text-xs text-ink-500 mb-2">{currentUser.email}</p>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold px-2 py-0.5 rounded-full" style={{background:`${tier.color}25`,color:tier.color,border:`1px solid ${tier.color}40`}}>{tier.name}</span>
                        <span className="text-gold-400 text-xs">{points.toLocaleString()} pts</span>
                      </div>
                    </div>
                    {[
                      {to:'/dashboard',icon:'👤',label:'My Dashboard'},
                      {to:'/loyalty',icon:'🏆',label:'Loyalty Program'},
                      {to:'/itinerary',icon:'🗺️',label:'My Itineraries'},
                      {to:'/groups',icon:'🤝',label:'Group Bookings'},
                      ...(currentUser.role==='admin'?[{to:'/admin',icon:'🛡',label:'Admin Panel'},{to:'/analytics',icon:'📈',label:'Analytics'}]:[]),
                      ...(currentUser.role==='owner'?[{to:'/owner',icon:'🏨',label:'My Hotels'}]:[]),
                      {to:'/wishlist',icon:'❤️',label:'Wishlist'},
                      {to:'/bookings',icon:'📅',label:'Bookings'},
                    ].map(item=><Link key={item.to} to={item.to} className="flex items-center gap-2 px-4 py-2 text-sm text-ink-300 hover:text-gold-400 hover:bg-ink-800 transition-colors">{item.icon} {item.label}</Link>)}
                    <div className="border-t border-ink-800 mt-1">
                      <button onClick={logout} className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-400 hover:bg-red-500/10 transition-colors">🚪 {t('nav.signOut')}</button>
                    </div>
                  </div>
                )}
              </div>
            </>
          ) : <Link to="/auth" className="btn-gold text-sm py-2 px-4">{t('nav.signIn')}</Link>}
          <button onClick={()=>setMenuOpen(!menuOpen)} className="md:hidden p-2 text-ink-400 hover:text-white">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">{menuOpen?<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12"/>:<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16"/>}</svg>
          </button>
        </div>
      </div>
      {menuOpen && (
        <div className="md:hidden bg-ink-900/95 backdrop-blur-xl border-t border-ink-800/50 px-4 py-3 space-y-1" onClick={()=>setMenuOpen(false)}>
          {navLinks.map(l=><Link key={l.to} to={l.to} className={`block px-4 py-2.5 rounded-xl text-sm font-medium ${isActive(l.to)?'bg-gold-400/15 text-gold-300':'text-ink-300'}`}>{l.label}</Link>)}
          {currentUser&&<>
            {[{to:'/dashboard',l:'👤 Dashboard'},{to:'/loyalty',l:'🏆 Loyalty'},{to:'/itinerary',l:'🗺️ Itineraries'},{to:'/groups',l:'🤝 Groups'},{to:'/wishlist',l:'❤️ Wishlist'},{to:'/bookings',l:'📅 Bookings'}].map(i=><Link key={i.to} to={i.to} className="block px-4 py-2.5 rounded-xl text-sm text-ink-300">{i.l}</Link>)}
          </>}
          <div className="px-4 py-2 flex items-center gap-3 flex-wrap"><CurrencySelector/><button onClick={toggleLang} className="px-3 py-1.5 rounded-xl border border-ink-700 text-ink-400 text-xs">{language==='en'?'🇸🇦 AR':'🇬🇧 EN'}</button><PushBell/></div>
        </div>
      )}
    </nav>
  )
}
