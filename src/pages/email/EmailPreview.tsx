import { useParams, useNavigate } from 'react-router-dom'
import { useStore } from '../../store'

export default function EmailPreview() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { getAllBookings } = useStore()

  const booking = getAllBookings().find(b => b.id === id)
  if (!booking) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <p className="text-5xl mb-4">📧</p>
        <h2 className="font-heading text-2xl text-white mb-4">Booking not found</h2>
        <button onClick={() => navigate('/bookings')} className="btn-gold">My Bookings</button>
      </div>
    </div>
  )

  const { hotel, formValues: fv, totalPrice, nights } = booking
  const taxes = Math.round(totalPrice - (totalPrice / 1.15))
  const subtotal = totalPrice - taxes

  return (
    <div className="min-h-screen pt-16 pb-16 px-4">
      {/* Controls */}
      <div className="max-w-2xl mx-auto flex items-center justify-between gap-3 mb-6">
        <button onClick={() => navigate(-1)} className="btn-ghost text-sm">← Back</button>
        <div className="flex gap-2">
          <button onClick={() => window.print()} className="btn-outline text-sm">🖨 Print</button>
          <button onClick={() => { const el = document.getElementById('email-content'); if(el) { const w = window.open('','_blank'); w?.document.write(el.innerHTML); w?.print() } }} className="btn-gold text-sm">📄 Save PDF</button>
        </div>
      </div>

      {/* Email card */}
      <div id="email-content" className="max-w-2xl mx-auto">
        <div className="bg-ink-900 border border-ink-700 rounded-2xl overflow-hidden shadow-2xl">
          {/* Header */}
          <div className="bg-gradient-to-r from-ink-900 via-gold-500/10 to-ink-900 px-8 py-8 text-center border-b border-ink-800">
            <div className="flex items-center justify-center gap-2 mb-4">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-gold-400 to-gold-600 flex items-center justify-center text-ink-950 font-heading font-bold text-lg">L</div>
              <span className="font-heading text-2xl text-white">Luxo<span className="text-gold-400">ra</span></span>
            </div>
            <div className="w-16 h-16 rounded-full bg-emerald-400/20 border-2 border-emerald-400/40 flex items-center justify-center text-3xl mx-auto mb-4">✓</div>
            <h1 className="font-heading text-3xl text-white mb-1">Booking Confirmed!</h1>
            <p className="text-ink-400 text-sm">Your reservation has been successfully submitted</p>
          </div>

          {/* Hotel banner */}
          <div className="relative h-48 overflow-hidden">
            <img src={hotel.image} alt={hotel.name} className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-ink-900 to-transparent" />
            <div className="absolute bottom-4 left-6">
              <h2 className="font-heading text-2xl text-white">{hotel.name}</h2>
              <p className="text-ink-300 text-sm">📍 {hotel.location}</p>
            </div>
          </div>

          {/* Booking details */}
          <div className="px-8 py-6">
            {/* Booking ID */}
            <div className="text-center mb-6">
              <p className="text-ink-500 text-xs uppercase tracking-widest mb-1">Booking Reference</p>
              <p className="font-mono text-2xl font-bold text-gold-400">{booking.id}</p>
            </div>

            {/* Stay info grid */}
            <div className="grid grid-cols-2 gap-4 mb-6">
              {[
                { icon:'📅', label:'Check In', value:fv.checkIn || '—' },
                { icon:'📅', label:'Check Out', value:fv.checkOut || '—' },
                { icon:'🌙', label:'Duration', value:`${nights} Night${nights>1?'s':''}` },
                { icon:'👥', label:'Guests', value:`${fv.guests} Guest${fv.guests>1?'s':''}` },
              ].map(item => (
                <div key={item.label} className="bg-ink-800/50 rounded-xl px-4 py-3 border border-ink-700/50">
                  <p className="text-ink-500 text-xs mb-0.5">{item.icon} {item.label}</p>
                  <p className="text-white font-semibold text-sm">{item.value}</p>
                </div>
              ))}
            </div>

            {/* Guest info */}
            <div className="bg-ink-800/30 rounded-xl p-4 border border-ink-700/30 mb-6">
              <p className="text-gold-400 text-xs font-semibold tracking-wider uppercase mb-3">Guest Information</p>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div><p className="text-ink-500 text-xs">Name</p><p className="text-white">{fv.firstName} {fv.lastName}</p></div>
                <div><p className="text-ink-500 text-xs">Email</p><p className="text-white text-xs break-all">{fv.email}</p></div>
                <div><p className="text-ink-500 text-xs">Phone</p><p className="text-white">{fv.phone}</p></div>
                <div><p className="text-ink-500 text-xs">Room</p><p className="text-white text-xs">{hotel.rooms.find(r=>r.id===fv.roomTypeId)?.name||'Standard'}</p></div>
              </div>
              {fv.specialRequests && (
                <div className="mt-3 pt-3 border-t border-ink-700/50">
                  <p className="text-ink-500 text-xs mb-0.5">Special Requests</p>
                  <p className="text-ink-300 text-sm italic">"{fv.specialRequests}"</p>
                </div>
              )}
            </div>

            {/* Price breakdown */}
            <div className="bg-ink-800/30 rounded-xl p-4 border border-ink-700/30 mb-6">
              <p className="text-gold-400 text-xs font-semibold tracking-wider uppercase mb-3">Price Summary</p>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between text-ink-400">
                  <span>Subtotal</span><span>${subtotal}</span>
                </div>
                <div className="flex justify-between text-ink-400">
                  <span>Taxes & Fees (15%)</span><span>${taxes}</span>
                </div>
                <div className="flex justify-between text-white font-semibold text-base pt-2 border-t border-ink-700">
                  <span>Total Charged</span>
                  <span className="text-gold-400">${totalPrice}</span>
                </div>
              </div>
            </div>

            {/* Policies */}
            <div className="space-y-2 mb-6">
              {['Free cancellation before check-in date', 'Check-in from 3:00 PM, Check-out by 11:00 AM', 'Valid photo ID required at check-in'].map(p => (
                <div key={p} className="flex items-center gap-2 text-xs text-ink-400">
                  <span className="text-emerald-400 font-bold">✓</span>{p}
                </div>
              ))}
            </div>
          </div>

          {/* Footer */}
          <div className="bg-ink-950/50 px-8 py-5 border-t border-ink-800 text-center">
            <p className="text-ink-500 text-xs mb-1">Questions? Contact us at <span className="text-gold-400">support@luxora.com</span></p>
            <p className="text-ink-600 text-[10px]">© 2024 Luxora Hotels. All rights reserved.</p>
          </div>
        </div>
      </div>
    </div>
  )
}
