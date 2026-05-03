import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import SearchBar from '../components/hotel/SearchBar'
import HotelCard from '../components/hotel/HotelCard'
import { mockHotels } from '../data/mock'

const stats = [
  { label: 'Luxury Hotels', value: '2,400+', icon: '🏨' },
  { label: 'Destinations', value: '120+', icon: '🌍' },
  { label: 'Happy Guests', value: '98K+', icon: '⭐' },
  { label: 'Years of Excellence', value: '15', icon: '🏆' },
]

const whyUs = [
  { icon: '🏆', title: 'Curated Excellence', desc: 'Every property is personally vetted by our hospitality experts to meet strict luxury standards.' },
  { icon: '💰', title: 'Best Rate Guarantee', desc: "Find it cheaper elsewhere and we'll beat it. Your satisfaction is our priority." },
  { icon: '🎯', title: '24/7 Concierge', desc: 'Our team is always on hand to personalise your experience and handle any requests.' },
]

const testimonials = [
  { name: 'Sophie Laurent', loc: 'Paris, France', text: 'Luxora found us the perfect honeymoon suite in Santorini. Absolutely magical.', avatar: 'SL', rating: 5 },
  { name: 'James Harrington', loc: 'London, UK', text: 'I travel monthly and Luxora is the only platform I trust for consistent luxury.', avatar: 'JH', rating: 5 },
  { name: 'Aiko Tanaka', loc: 'Tokyo, Japan', text: 'The booking process was seamless. Hotels always exceed expectations.', avatar: 'AT', rating: 5 },
]

export default function Home() {
  const { t } = useTranslation()

  return (
    <div>
      {/* ── Hero ── */}
      <section className="relative min-h-screen flex items-center pt-16 overflow-hidden">
        {/* BG */}
        <div className="absolute inset-0">
          <img src="https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=1920&q=75" alt="" className="w-full h-full object-cover opacity-25" />
          <div className="absolute inset-0 bg-gradient-to-b from-ink-950/30 via-ink-950/60 to-ink-950" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] rounded-full bg-gold-500/6 blur-[140px] pointer-events-none" />
        </div>

        <div className="relative max-w-7xl mx-auto px-6 py-24 w-full">
          <div className="max-w-2xl">
            <p className="section-label mb-4 animate-fade-up" style={{animationFillMode:'both'}}>◆ {t('home.hero_tag')}</p>
            <h1 className="page-title mb-5 animate-fade-up animate-delay-100">
              {t('home.hero_title').split('Perfect')[0]}
              <span className="text-gradient italic">Perfect Stay</span>
            </h1>
            <p className="text-ink-300 text-lg max-w-lg leading-relaxed mb-10 animate-fade-up animate-delay-200">
              {t('home.hero_sub')}
            </p>
            <div className="animate-fade-up animate-delay-300">
              <SearchBar />
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-16 animate-fade-up animate-delay-400">
            {stats.map(s => (
              <div key={s.label} className="flex items-center gap-3">
                <span className="text-2xl">{s.icon}</span>
                <div>
                  <p className="font-heading text-2xl font-bold text-gradient">{s.value}</p>
                  <p className="text-ink-500 text-xs">{s.label}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Featured Hotels ── */}
      <section className="max-w-7xl mx-auto px-6 py-20">
        <div className="flex items-end justify-between mb-10">
          <div>
            <p className="section-label mb-2">{t('home.featured')}</p>
            <h2 className="font-heading text-4xl text-white">{t('home.featured_sub').split('for')[0]}<span className="text-gradient italic">Excellence</span></h2>
          </div>
          <Link to="/hotels" className="btn-outline text-sm hidden md:flex">{t('home.view_all')}</Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {mockHotels.slice(0, 3).map((h, i) => <HotelCard key={h.id} hotel={h} index={i} />)}
        </div>
        <div className="mt-6 text-center md:hidden">
          <Link to="/hotels" className="btn-outline">{t('home.view_all')}</Link>
        </div>
      </section>

      {/* ── Destinations Scroll ── */}
      <section className="py-10 overflow-hidden">
        <div className="flex gap-4 animate-[scroll_30s_linear_infinite] whitespace-nowrap">
          {[...Array(2)].map((_, pass) =>
            ['Paris', 'Santorini', 'Dubai', 'Tokyo', 'Maldives', 'Zermatt', 'Bali', 'New York', 'Rome', 'Barcelona'].map(d => (
              <span key={`${pass}-${d}`} className="inline-flex items-center gap-2 text-ink-600 font-heading text-xl px-6">
                <span className="text-gold-500/40">◆</span> {d}
              </span>
            ))
          )}
        </div>
        <style>{`@keyframes scroll { from { transform: translateX(0); } to { transform: translateX(-50%); } }`}</style>
      </section>

      {/* ── Why Luxora ── */}
      <section className="bg-ink-900/30 border-y border-ink-800/40 py-20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-14">
            <p className="section-label mb-3">{t('home.why_tag')}</p>
            <h2 className="font-heading text-4xl text-white">{t('home.why_title').split('Luxora')[0]}<span className="text-gradient italic">Luxora</span></h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {whyUs.map(w => (
              <div key={w.title} className="card-hover p-8 text-center">
                <span className="text-4xl block mb-4">{w.icon}</span>
                <h3 className="font-heading text-xl text-white mb-3">{w.title}</h3>
                <p className="text-ink-400 text-sm leading-relaxed">{w.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Testimonials ── */}
      <section className="max-w-7xl mx-auto px-6 py-20">
        <div className="text-center mb-14">
          <p className="section-label mb-3">{t('home.testimonials_tag')}</p>
          <h2 className="font-heading text-4xl text-white">{t('home.testimonials_title').split('Guests')[0]}<span className="text-gradient italic">Guests Say</span></h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {testimonials.map(t2 => (
            <div key={t2.name} className="card-hover p-7">
              <div className="flex gap-0.5 mb-4">{Array.from({ length: t2.rating }).map((_, i) => <span key={i} className="text-gold-400">★</span>)}</div>
              <p className="text-ink-300 text-sm leading-relaxed mb-5 italic">"{t2.text}"</p>
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-gold-400/30 to-gold-600/30 border border-gold-400/30 flex items-center justify-center text-gold-400 font-semibold text-xs">{t2.avatar}</div>
                <div>
                  <p className="text-white font-medium text-sm">{t2.name}</p>
                  <p className="text-ink-500 text-xs">{t2.loc}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="max-w-7xl mx-auto px-6 pb-20">
        <div className="relative card overflow-hidden p-12 md:p-16 text-center">
          <div className="absolute inset-0 bg-gradient-to-r from-gold-500/5 via-gold-400/8 to-gold-500/5" />
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-80 h-px bg-gradient-to-r from-transparent via-gold-400/40 to-transparent" />
          <div className="relative">
            <p className="section-label mb-3">{t('home.cta_tag')}</p>
            <h2 className="font-heading text-4xl text-white mb-3">{t('home.cta_title').split('30%')[0]}<span className="text-gradient">30% Off</span></h2>
            <p className="text-ink-400 mb-8 max-w-md mx-auto text-sm">{t('home.cta_sub')}</p>
            <Link to="/hotels" className="btn-gold inline-flex text-base">{t('home.explore')} ✦</Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-ink-800/50 py-10">
        <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md bg-gradient-to-br from-gold-400 to-gold-600 flex items-center justify-center">
              <span className="text-ink-950 font-heading font-bold text-xs">L</span>
            </div>
            <span className="font-heading text-white">Luxo<span className="text-gold-400">ra</span></span>
          </div>
          <p className="text-ink-600 text-xs">© 2024 Luxora Hotels. All rights reserved.</p>
          <div className="flex gap-5 text-ink-500 text-xs">
            <a href="#" className="hover:text-gold-400 transition-colors">Privacy</a>
            <a href="#" className="hover:text-gold-400 transition-colors">Terms</a>
            <a href="#" className="hover:text-gold-400 transition-colors">Contact</a>
          </div>
        </div>
      </footer>
    </div>
  )
}
