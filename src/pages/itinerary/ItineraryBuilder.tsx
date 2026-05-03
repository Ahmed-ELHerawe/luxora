import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore, Itinerary, ItineraryDay } from '../../store'

const ACTIVITY_ICONS = ['🏛️','🍽️','🛍️','🌳','🎭','🚢','🏖️','🎨','🏔️','🌅','☕','🏊','🎯','📸','🎪']

function emptyDay(date: string): ItineraryDay {
  return { date, activities: [{ time: '09:00', title: '', note: '', icon: '🏛️' }] }
}

export default function ItineraryBuilder() {
  const navigate = useNavigate()
  const { currentUser, createItinerary, getUserItineraries, deleteItinerary, updateItinerary } = useStore()
  if (!currentUser) { navigate('/auth'); return null }

  const itineraries = getUserItineraries()
  const [creating, setCreating] = useState(false)
  const [title, setTitle] = useState('')
  const [destination, setDestination] = useState('')
  const [startDate, setStartDate] = useState('')
  const [numDays, setNumDays] = useState(3)
  const [days, setDays] = useState<ItineraryDay[]>([])
  const [viewId, setViewId] = useState<string | null>(null)

  const initDays = () => {
    if (!startDate) return
    const d = Array.from({ length: numDays }, (_, i) => {
      const date = new Date(startDate)
      date.setDate(date.getDate() + i)
      return emptyDay(date.toISOString().split('T')[0])
    })
    setDays(d)
  }

  const addActivity = (dayIdx: number) => {
    setDays(prev => prev.map((d, i) => i===dayIdx ? { ...d, activities: [...d.activities, { time:'12:00', title:'', note:'', icon:'🍽️' }] } : d))
  }

  const updateActivity = (dayIdx: number, actIdx: number, field: string, value: string) => {
    setDays(prev => prev.map((d, i) => i!==dayIdx ? d : {
      ...d, activities: d.activities.map((a, j) => j!==actIdx ? a : { ...a, [field]: value })
    }))
  }

  const removeActivity = (dayIdx: number, actIdx: number) => {
    setDays(prev => prev.map((d, i) => i!==dayIdx ? d : { ...d, activities: d.activities.filter((_, j) => j!==actIdx) }))
  }

  const handleSave = () => {
    if (!title || !destination || days.length === 0) return
    createItinerary(title, destination, days)
    setCreating(false); setTitle(''); setDestination(''); setDays([])
  }

  const viewItinerary = itineraries.find(i => i.id === viewId)

  return (
    <div className="min-h-screen pt-20 pb-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between mb-8 flex-wrap gap-4">
          <div>
            <p className="section-label mb-2">Plan Your Trip</p>
            <h1 className="font-heading text-4xl text-white">Itinerary <span className="text-gradient italic">Builder</span></h1>
          </div>
          {!creating && !viewId && (
            <button onClick={() => setCreating(true)} className="btn-gold">+ New Itinerary</button>
          )}
        </div>

        {/* Create form */}
        {creating && (
          <div className="card p-6 mb-8 animate-fade-up">
            <h3 className="font-heading text-xl text-white mb-5">New Itinerary</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
              <div><label className="label">Trip Title</label><input className="input" value={title} onChange={e=>setTitle(e.target.value)} placeholder="Paris Romantic Getaway" /></div>
              <div><label className="label">Destination</label><input className="input" value={destination} onChange={e=>setDestination(e.target.value)} placeholder="Paris, France" /></div>
              <div><label className="label">Start Date</label><input type="date" className="input" value={startDate} onChange={e=>setStartDate(e.target.value)} /></div>
              <div>
                <label className="label">Number of Days</label>
                <select className="input" value={numDays} onChange={e=>setNumDays(Number(e.target.value))}>
                  {[2,3,4,5,6,7,10,14].map(n=><option key={n} className="bg-ink-800">{n} days</option>)}
                </select>
              </div>
            </div>
            <button onClick={initDays} disabled={!startDate} className="btn-outline text-sm mb-6 disabled:opacity-40">
              Generate Day Structure →
            </button>

            {days.map((day, di) => (
              <div key={di} className="card p-5 mb-4">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-8 h-8 rounded-full bg-gold-400/20 border border-gold-400/40 flex items-center justify-center text-gold-400 text-sm font-bold">{di+1}</div>
                  <div>
                    <p className="text-white font-semibold">Day {di+1}</p>
                    <p className="text-ink-500 text-xs">{new Date(day.date).toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'})}</p>
                  </div>
                </div>
                <div className="space-y-3">
                  {day.activities.map((act, ai) => (
                    <div key={ai} className="flex items-start gap-2">
                      <select value={act.icon} onChange={e=>updateActivity(di,ai,'icon',e.target.value)} className="bg-ink-800 border border-ink-700 rounded-lg px-2 py-2 text-lg focus:outline-none flex-shrink-0">
                        {ACTIVITY_ICONS.map(ic=><option key={ic} className="bg-ink-800">{ic}</option>)}
                      </select>
                      <input type="time" value={act.time} onChange={e=>updateActivity(di,ai,'time',e.target.value)} className="input w-24 flex-shrink-0 text-xs" />
                      <input placeholder="Activity title" value={act.title} onChange={e=>updateActivity(di,ai,'title',e.target.value)} className="input flex-1 text-sm" />
                      <input placeholder="Note (optional)" value={act.note} onChange={e=>updateActivity(di,ai,'note',e.target.value)} className="input flex-1 text-xs hidden sm:block" />
                      <button onClick={()=>removeActivity(di,ai)} className="p-2 text-ink-600 hover:text-red-400 flex-shrink-0">×</button>
                    </div>
                  ))}
                  <button onClick={()=>addActivity(di)} className="text-xs text-gold-400 hover:text-gold-300 flex items-center gap-1.5 transition-colors">
                    + Add Activity
                  </button>
                </div>
              </div>
            ))}

            {days.length > 0 && (
              <div className="flex gap-3 mt-2">
                <button onClick={handleSave} className="btn-gold">💾 Save Itinerary</button>
                <button onClick={()=>setCreating(false)} className="btn-ghost">Cancel</button>
              </div>
            )}
          </div>
        )}

        {/* View single itinerary */}
        {viewItinerary && (
          <div className="animate-fade-up">
            <button onClick={()=>setViewId(null)} className="text-ink-400 hover:text-gold-400 text-sm mb-5 flex items-center gap-2 transition-colors">
              ← Back to list
            </button>
            <div className="card p-6 mb-5">
              <div className="flex items-start justify-between gap-3 mb-2">
                <div>
                  <h2 className="font-heading text-2xl text-white">{viewItinerary.title}</h2>
                  <p className="text-ink-400 text-sm flex items-center gap-1.5 mt-1">✈️ {viewItinerary.destination}</p>
                </div>
                <button onClick={()=>{ deleteItinerary(viewItinerary.id); setViewId(null) }} className="btn-danger text-xs">Delete</button>
              </div>
            </div>
            <div className="relative pl-6">
              <div className="absolute left-3 top-0 bottom-0 w-px bg-gradient-to-b from-gold-400/50 via-ink-700 to-transparent" />
              {viewItinerary.days.map((day, di) => (
                <div key={di} className="mb-6 relative animate-fade-up" style={{animationDelay:`${di*60}ms`,animationFillMode:'both'}}>
                  <div className="absolute -left-9 top-2 w-8 h-8 rounded-full bg-gold-400/20 border-2 border-gold-400/40 flex items-center justify-center text-gold-400 text-xs font-bold z-10">
                    {di+1}
                  </div>
                  <div className="card p-5">
                    <p className="text-white font-semibold mb-1">Day {di+1}</p>
                    <p className="text-ink-500 text-xs mb-4">{new Date(day.date).toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'})}</p>
                    <div className="space-y-2.5">
                      {day.activities.map((act, ai) => (
                        <div key={ai} className="flex items-start gap-3 py-2 border-b border-ink-800/40 last:border-0">
                          <span className="text-xl flex-shrink-0">{act.icon}</span>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="font-mono text-gold-400 text-[11px]">{act.time}</span>
                              <span className="text-white text-sm font-medium">{act.title || 'Untitled activity'}</span>
                            </div>
                            {act.note && <p className="text-ink-500 text-xs mt-0.5 italic">{act.note}</p>}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* List */}
        {!creating && !viewId && (
          <div>
            {itineraries.length === 0 ? (
              <div className="card p-14 text-center">
                <p className="text-5xl mb-4">🗺️</p>
                <h3 className="font-heading text-xl text-white mb-2">No itineraries yet</h3>
                <p className="text-ink-400 text-sm mb-6">Build your first trip plan</p>
                <button onClick={()=>setCreating(true)} className="btn-gold">+ Create Itinerary</button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {itineraries.map(itin => (
                  <div key={itin.id} className="card-hover p-5 cursor-pointer" onClick={()=>setViewId(itin.id)}>
                    <div className="flex items-start justify-between gap-3 mb-3">
                      <div>
                        <h3 className="font-heading text-lg text-white">{itin.title}</h3>
                        <p className="text-ink-400 text-xs mt-0.5">✈️ {itin.destination}</p>
                      </div>
                      <span className="badge-gold text-[10px]">{itin.days.length}d</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {itin.days.slice(0,3).map((d,i)=>(
                        <span key={i} className="text-xs bg-ink-800 text-ink-400 px-2 py-0.5 rounded-lg">Day {i+1}: {d.activities[0]?.title||'—'}</span>
                      ))}
                      {itin.days.length > 3 && <span className="text-xs text-ink-600">+{itin.days.length-3} more</span>}
                    </div>
                    <p className="text-ink-600 text-[10px] mt-3">{new Date(itin.createdAt).toLocaleDateString()}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
