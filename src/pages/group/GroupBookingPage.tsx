import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../../store'

export default function GroupBookingPage() {
  const navigate = useNavigate()
  const { currentUser, getUserGroups, joinGroupBooking, markGroupPaid, hotels, formatPrice } = useStore()
  const [joinCode, setJoinCode] = useState('')
  const [joinError, setJoinError] = useState('')

  if (!currentUser) { navigate('/auth'); return null }

  const groups = getUserGroups()

  const handleJoin = () => {
    setJoinError('')
    if (!joinCode.trim()) return
    const ok = joinGroupBooking(joinCode.trim().toUpperCase())
    if (!ok) setJoinError('Invalid or expired invite code')
    else setJoinCode('')
  }

  const allPaid = (g: any) => g.members.every((m: any) => m.paid)

  return (
    <div className="min-h-screen pt-20 pb-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        <div className="mb-8">
          <p className="section-label mb-2">Travel Together</p>
          <h1 className="font-heading text-4xl text-white">Group <span className="text-gradient italic">Booking</span></h1>
          <p className="text-ink-400 mt-2 text-sm">Split costs with friends and family</p>
        </div>

        {/* Join a group */}
        <div className="card p-6 mb-8">
          <h3 className="font-heading text-xl text-white mb-4">Join a Group</h3>
          <p className="text-ink-400 text-sm mb-4">Enter an invite code shared by the group organizer</p>
          <div className="flex gap-3">
            <input
              type="text"
              placeholder="Enter invite code (e.g. ABC123)"
              value={joinCode}
              onChange={e => { setJoinCode(e.target.value.toUpperCase()); setJoinError('') }}
              onKeyDown={e => e.key==='Enter' && handleJoin()}
              className="input flex-1 font-mono uppercase tracking-widest"
            />
            <button onClick={handleJoin} className="btn-gold px-5">Join</button>
          </div>
          {joinError && <p className="error-text mt-2">⚠ {joinError}</p>}
        </div>

        {/* My Groups */}
        <div>
          <h3 className="font-heading text-xl text-white mb-5">My Groups ({groups.length})</h3>

          {groups.length === 0 ? (
            <div className="card p-14 text-center">
              <p className="text-5xl mb-4">🤝</p>
              <h3 className="font-heading text-xl text-white mb-2">No group bookings yet</h3>
              <p className="text-ink-400 text-sm mb-6">Start a group booking from any hotel page</p>
              <button onClick={() => navigate('/hotels')} className="btn-gold">Browse Hotels</button>
            </div>
          ) : (
            <div className="space-y-4">
              {groups.map(group => {
                const hotel = hotels.find(h => h.id === group.hotelId)
                const myMember = group.members.find(m => m.userId === currentUser.id)
                const paidCount = group.members.filter(m => m.paid).length
                const isOrganizer = group.createdBy === currentUser.id

                return (
                  <div key={group.id} className="card overflow-hidden">
                    <div className="flex flex-col sm:flex-row">
                      {hotel && (
                        <div className="sm:w-40 h-32 sm:h-auto flex-shrink-0">
                          <img src={hotel.image} alt={hotel.name} className="w-full h-full object-cover" />
                        </div>
                      )}
                      <div className="flex-1 p-5">
                        <div className="flex items-start justify-between gap-3 flex-wrap mb-4">
                          <div>
                            <div className="flex items-center gap-2 mb-1 flex-wrap">
                              <span className="font-mono text-[10px] text-gold-500 bg-gold-400/10 border border-gold-400/20 px-2 py-0.5 rounded-full">
                                {group.inviteCode}
                              </span>
                              {isOrganizer && <span className="badge-gold text-[10px]">Organizer</span>}
                              <span className={`badge text-[10px] ${group.status==='open'?'badge-green':'badge-ink'}`}>{group.status}</span>
                            </div>
                            <h3 className="font-heading text-lg text-white">{hotel?.name || 'Hotel'}</h3>
                            <p className="text-ink-400 text-xs">📍 {hotel?.location}</p>
                          </div>
                          <div className="text-right">
                            <p className="font-heading text-xl text-white">{formatPrice(group.totalAmount)}</p>
                            <p className="text-ink-500 text-xs">total</p>
                          </div>
                        </div>

                        {/* Members */}
                        <div className="space-y-2 mb-4">
                          <p className="text-xs text-gold-400 font-semibold tracking-wider uppercase">Members ({group.members.length})</p>
                          <div className="space-y-1.5">
                            {group.members.map(member => (
                              <div key={member.userId} className="flex items-center justify-between py-1.5 border-b border-ink-800/40 last:border-0">
                                <div className="flex items-center gap-2">
                                  <div className="w-6 h-6 rounded-full bg-ink-700 flex items-center justify-center text-[10px] font-bold text-ink-300">
                                    {member.name.slice(0,2).toUpperCase()}
                                  </div>
                                  <span className="text-ink-300 text-xs">{member.name}</span>
                                  {member.userId === currentUser.id && <span className="text-[9px] text-gold-400">(you)</span>}
                                </div>
                                <div className="flex items-center gap-3">
                                  <span className="text-gold-400 text-xs font-semibold">{formatPrice(member.amount)}</span>
                                  {member.paid
                                    ? <span className="badge-green text-[10px]">✓ Paid</span>
                                    : member.userId === currentUser.id
                                      ? <button onClick={() => markGroupPaid(group.id, currentUser.id)} className="badge text-[10px] bg-gold-400/15 text-gold-400 border border-gold-400/30 hover:bg-gold-400/25 transition-all cursor-pointer">Mark Paid</button>
                                      : <span className="badge-red text-[10px]">Pending</span>
                                  }
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Progress */}
                        <div>
                          <div className="flex justify-between text-xs text-ink-500 mb-1.5">
                            <span>{paidCount}/{group.members.length} paid</span>
                            <span>{Math.round((paidCount/group.members.length)*100)}%</span>
                          </div>
                          <div className="h-1.5 bg-ink-800 rounded-full overflow-hidden">
                            <div className="h-full bg-emerald-400 rounded-full transition-all"
                              style={{ width: `${(paidCount/group.members.length)*100}%` }} />
                          </div>
                          {allPaid(group) && (
                            <p className="text-emerald-400 text-xs mt-2 text-center font-semibold">🎉 All members have paid!</p>
                          )}
                        </div>

                        {/* Share code */}
                        {isOrganizer && (
                          <div className="mt-4 flex items-center gap-3 p-3 bg-ink-800/50 rounded-xl">
                            <p className="text-ink-400 text-xs flex-1">Share code: <span className="font-mono font-bold text-gold-400">{group.inviteCode}</span></p>
                            <button onClick={() => { navigator.clipboard?.writeText(group.inviteCode); }}
                              className="text-xs text-ink-400 hover:text-gold-400 transition-colors">📋 Copy</button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
