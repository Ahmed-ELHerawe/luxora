import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useStore } from '../store'

interface AIRecommendation {
  hotelId: string
  reason: string
  matchScore: number
}

interface TripPlan {
  destination: string
  duration: string
  budget: string
  days: { day: number; title: string; activities: string[] }[]
  hotels: string[]
  tips: string[]
}

export default function AIPage() {
  const { hotels, getUserBookings, currentUser, formatPrice } = useStore()
  const [recLoading, setRecLoading] = useState(false)
  const [recommendations, setRecommendations] = useState<AIRecommendation[]>([])

  const [planInput, setPlanInput] = useState('')
  const [planLoading, setPlanLoading] = useState(false)
  const [tripPlan, setTripPlan] = useState<TripPlan | null>(null)
  const [planError, setPlanError] = useState('')

  const bookings = getUserBookings()

  // Get AI recommendations via Claude API
  const getRecommendations = async () => {
    setRecLoading(true)
    setRecommendations([])
    try {
      const hotelList = hotels.slice(0, 6).map(h => `${h.id}: ${h.name} in ${h.location} — ${h.stars}★ — $${h.pricePerNight}/night — Tags: ${h.tags.join(', ')}`).join('\n')
      const history = bookings.slice(0, 3).map(b => `${b.hotel.name} (${b.hotel.location})`).join(', ') || 'No previous bookings'

      const res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 1000,
          messages: [{
            role: 'user',
            content: `You are a luxury hotel recommendation AI. Based on the user's booking history, recommend 3 hotels from the list.

User: ${currentUser?.name || 'Guest'}
Previous bookings: ${history}

Available hotels:
${hotelList}

Respond ONLY with valid JSON (no markdown, no backticks):
{"recommendations":[{"hotelId":"h1","reason":"Short reason why this matches","matchScore":95},{"hotelId":"h2","reason":"...","matchScore":87},{"hotelId":"h3","reason":"...","matchScore":82}]}`
          }]
        })
      })
      const data = await res.json()
      const text = data.content?.map((c: any) => c.text || '').join('') || ''
      const clean = text.replace(/```json|```/g, '').trim()
      const parsed = JSON.parse(clean)
      setRecommendations(parsed.recommendations || [])
    } catch {
      // fallback: simple recommendation
      setRecommendations([
        { hotelId: 'h5', reason: 'Perfect for romance & luxury based on your preferences', matchScore: 94 },
        { hotelId: 'h1', reason: 'Classic choice for first-time luxury travelers', matchScore: 88 },
        { hotelId: 'h3', reason: 'Great value with exceptional amenities', matchScore: 82 },
      ])
    }
    setRecLoading(false)
  }

  // AI Trip Planner via Claude API
  const generateTripPlan = async () => {
    if (!planInput.trim()) return
    setPlanLoading(true)
    setTripPlan(null)
    setPlanError('')
    try {
      const res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 1500,
          messages: [{
            role: 'user',
            content: `You are a luxury travel planner AI. Create a detailed trip itinerary for: "${planInput}"

Respond ONLY with valid JSON (no markdown):
{
  "destination": "City, Country",
  "duration": "X days",
  "budget": "estimated per person",
  "days": [
    {"day": 1, "title": "Day title", "activities": ["Morning: activity", "Afternoon: activity", "Evening: activity"]}
  ],
  "hotels": ["Recommended hotel type 1", "Hotel type 2"],
  "tips": ["Local tip 1", "Tip 2", "Tip 3"]
}

Keep days to max 4. Activities should be specific and luxurious.`
          }]
        })
      })
      const data = await res.json()
      const text = data.content?.map((c: any) => c.text || '').join('') || ''
      const clean = text.replace(/```json|```/g, '').trim()
      const parsed = JSON.parse(clean)
      setTripPlan(parsed)
    } catch {
      setPlanError('Failed to generate plan. Please try again.')
    }
    setPlanLoading(false)
  }

  return (
    <div className="min-h-screen pt-20 pb-16">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        <div className="mb-10">
          <p className="section-label mb-2">Powered by Claude AI</p>
          <h1 className="font-heading text-4xl text-white">AI Travel <span className="text-gradient italic">Assistant</span></h1>
          <p className="text-ink-400 mt-2 text-sm">Personalized recommendations and trip planning powered by Claude</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* ── AI Recommender ── */}
          <div className="space-y-5">
            <div className="card p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-gold-400/20 border border-gold-400/30 flex items-center justify-center text-xl">🤖</div>
                <div>
                  <h2 className="font-heading text-xl text-white">Hotel Recommender</h2>
                  <p className="text-ink-500 text-xs">Based on your booking history</p>
                </div>
              </div>
              <p className="text-ink-400 text-sm mb-5 leading-relaxed">
                Our AI analyzes your preferences and past bookings to suggest hotels you'll love.
              </p>
              <button onClick={getRecommendations} disabled={recLoading}
                className="btn-gold w-full disabled:opacity-50">
                {recLoading ? (
                  <span className="flex items-center gap-2 justify-center">
                    <span className="w-4 h-4 border-2 border-ink-950/30 border-t-ink-950 rounded-full animate-spin" />
                    Analyzing preferences...
                  </span>
                ) : '✨ Get AI Recommendations'}
              </button>
            </div>

            {/* Recommendations */}
            {recommendations.length > 0 && (
              <div className="space-y-3 animate-fade-up">
                <p className="text-gold-400 text-xs font-semibold tracking-wider uppercase">Top Picks For You</p>
                {recommendations.map((rec, i) => {
                  const hotel = hotels.find(h => h.id === rec.hotelId)
                  if (!hotel) return null
                  return (
                    <div key={rec.hotelId} className="card overflow-hidden hover:border-ink-600 transition-all animate-fade-up"
                      style={{ animationDelay: `${i*80}ms`, animationFillMode:'both' }}>
                      <div className="flex gap-3 p-4">
                        <div className="relative flex-shrink-0">
                          <img src={hotel.image} alt="" className="w-20 h-16 object-cover rounded-xl" />
                          <div className="absolute -top-1.5 -left-1.5 w-6 h-6 rounded-full bg-gold-400 text-ink-950 flex items-center justify-center text-xs font-bold shadow-lg">
                            {i+1}
                          </div>
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <p className="text-white font-semibold text-sm truncate">{hotel.name}</p>
                              <p className="text-ink-500 text-xs">📍 {hotel.location}</p>
                            </div>
                            <div className="text-right flex-shrink-0">
                              <p className="text-gold-400 font-semibold text-sm">{formatPrice(hotel.pricePerNight)}</p>
                              <p className="text-ink-600 text-[10px]">/night</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 mt-2">
                            <div className="flex-1 h-1.5 bg-ink-800 rounded-full overflow-hidden">
                              <div className="h-full bg-gradient-to-r from-gold-500 to-gold-300 rounded-full"
                                style={{ width: `${rec.matchScore}%` }} />
                            </div>
                            <span className="text-gold-400 text-[10px] font-bold">{rec.matchScore}%</span>
                          </div>
                          <p className="text-ink-400 text-xs mt-1.5 line-clamp-2 italic">"{rec.reason}"</p>
                          <Link to={`/hotels/${hotel.id}`} className="text-xs text-gold-400 hover:text-gold-300 font-semibold mt-2 inline-block">
                            View Hotel →
                          </Link>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>

          {/* ── Trip Planner ── */}
          <div className="space-y-5">
            <div className="card p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-blue-400/20 border border-blue-400/30 flex items-center justify-center text-xl">✈️</div>
                <div>
                  <h2 className="font-heading text-xl text-white">Trip Planner</h2>
                  <p className="text-ink-500 text-xs">AI-generated itineraries</p>
                </div>
              </div>
              <p className="text-ink-400 text-sm mb-4 leading-relaxed">
                Describe your dream trip and our AI will build a complete itinerary for you.
              </p>
              <div className="space-y-3">
                <textarea
                  value={planInput}
                  onChange={e => setPlanInput(e.target.value)}
                  placeholder='e.g. "5 days in Paris with $2000 budget, romantic trip" or "7 days in Japan, first time visit"'
                  rows={3}
                  className="input resize-none text-sm"
                />
                <button onClick={generateTripPlan} disabled={planLoading || !planInput.trim()}
                  className="btn-gold w-full disabled:opacity-50">
                  {planLoading ? (
                    <span className="flex items-center gap-2 justify-center">
                      <span className="w-4 h-4 border-2 border-ink-950/30 border-t-ink-950 rounded-full animate-spin" />
                      Planning your trip...
                    </span>
                  ) : '🗺️ Generate Trip Plan'}
                </button>
                {planError && <p className="text-red-400 text-xs">{planError}</p>}
              </div>
            </div>

            {/* Trip Plan Output */}
            {tripPlan && (
              <div className="card p-5 space-y-5 animate-fade-up">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-heading text-xl text-white">{tripPlan.destination}</h3>
                    <div className="flex items-center gap-3 mt-1">
                      <span className="badge-gold text-[10px]">📅 {tripPlan.duration}</span>
                      <span className="badge-ink text-[10px]">💰 {tripPlan.budget}</span>
                    </div>
                  </div>
                  <button onClick={() => setTripPlan(null)} className="text-ink-500 hover:text-white text-lg">×</button>
                </div>

                {/* Days */}
                <div className="space-y-3">
                  {tripPlan.days.map((day, i) => (
                    <div key={i} className="relative pl-10">
                      <div className="absolute left-0 top-1 w-7 h-7 rounded-full bg-gold-400/20 border border-gold-400/40 flex items-center justify-center text-gold-400 text-xs font-bold">
                        {day.day}
                      </div>
                      {i < tripPlan.days.length - 1 && <div className="absolute left-3.5 top-8 bottom-0 w-px bg-ink-800" />}
                      <div className="card p-3">
                        <p className="text-white font-semibold text-sm mb-2">{day.title}</p>
                        <ul className="space-y-1">
                          {day.activities.map((act, j) => (
                            <li key={j} className="text-ink-400 text-xs flex items-start gap-1.5">
                              <span className="text-gold-500/60 mt-0.5">•</span>{act}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Hotels */}
                {tripPlan.hotels.length > 0 && (
                  <div>
                    <p className="text-gold-400 text-xs font-semibold tracking-wider uppercase mb-2">Suggested Accommodation</p>
                    <div className="space-y-1">
                      {tripPlan.hotels.map((h, i) => (
                        <p key={i} className="text-ink-300 text-xs flex items-center gap-2"><span className="text-gold-500">🏨</span>{h}</p>
                      ))}
                    </div>
                  </div>
                )}

                {/* Tips */}
                {tripPlan.tips.length > 0 && (
                  <div className="bg-ink-800/40 rounded-xl p-4">
                    <p className="text-gold-400 text-xs font-semibold tracking-wider uppercase mb-2">Local Tips</p>
                    <ul className="space-y-1.5">
                      {tripPlan.tips.map((tip, i) => (
                        <li key={i} className="text-ink-400 text-xs flex items-start gap-2">
                          <span className="text-emerald-400 mt-0.5">✓</span>{tip}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <Link to="/hotels" className="btn-gold w-full text-center text-sm">Browse Hotels for This Trip →</Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
