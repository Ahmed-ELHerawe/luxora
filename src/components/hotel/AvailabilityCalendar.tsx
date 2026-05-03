import { useState } from 'react'
import { useStore } from '../../store'

interface Props { hotelId: string; basePrice: number }

function getDaysInMonth(year: number, month: number) {
  return new Date(year, month + 1, 0).getDate()
}

function getFirstDayOfMonth(year: number, month: number) {
  return new Date(year, month, 1).getDay()
}

export default function AvailabilityCalendar({ hotelId, basePrice }: Props) {
  const { getBookedDates, getPriceForDate, seasonalPrices } = useStore()
  const today = new Date()
  const [viewDate, setViewDate] = useState(new Date(today.getFullYear(), today.getMonth(), 1))

  const year = viewDate.getFullYear()
  const month = viewDate.getMonth()
  const daysInMonth = getDaysInMonth(year, month)
  const firstDay = getFirstDayOfMonth(year, month)
  const bookedDates = getBookedDates(hotelId)

  const monthName = viewDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
  const weekDays = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa']

  const prevMonth = () => setViewDate(new Date(year, month - 1, 1))
  const nextMonth = () => setViewDate(new Date(year, month + 1, 1))

  return (
    <div className="card p-5">
      <h3 className="font-heading text-lg text-white mb-4">Availability Calendar</h3>

      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <button onClick={prevMonth} className="p-2 rounded-xl hover:bg-ink-800 text-ink-400 hover:text-white transition-all">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
        </button>
        <p className="text-white font-semibold text-sm">{monthName}</p>
        <button onClick={nextMonth} className="p-2 rounded-xl hover:bg-ink-800 text-ink-400 hover:text-white transition-all">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
        </button>
      </div>

      {/* Weekday headers */}
      <div className="grid grid-cols-7 gap-1 mb-1">
        {weekDays.map(d => (
          <div key={d} className="text-center text-[10px] font-semibold text-ink-600 py-1">{d}</div>
        ))}
      </div>

      {/* Days grid */}
      <div className="grid grid-cols-7 gap-1">
        {/* Empty cells */}
        {Array.from({ length: firstDay }).map((_, i) => <div key={`e${i}`} />)}

        {Array.from({ length: daysInMonth }, (_, i) => {
          const day = i + 1
          const dateStr = `${year}-${String(month+1).padStart(2,'0')}-${String(day).padStart(2,'0')}`
          const isBooked = bookedDates.includes(dateStr)
          const isPast = new Date(dateStr) < today
          const isToday = new Date(dateStr).toDateString() === today.toDateString()
          const seasonalPrice = getPriceForDate(hotelId, dateStr)
          const price = seasonalPrice ?? basePrice
          const isPeakPrice = price > basePrice

          return (
            <div key={day}
              className={`relative aspect-square flex flex-col items-center justify-center rounded-lg text-xs transition-all
                ${isBooked ? 'bg-red-500/20 text-red-400/70 cursor-not-allowed' : isPast ? 'text-ink-700 cursor-default' : isToday ? 'bg-gold-400/20 border border-gold-400/50 text-gold-300' : 'hover:bg-ink-800 text-ink-300 cursor-pointer'}
                ${isPeakPrice && !isBooked && !isPast ? 'border border-gold-500/30' : ''}
              `}
              title={!isBooked && !isPast ? `$${price}/night${isPeakPrice ? ' (seasonal)' : ''}` : isBooked ? 'Not available' : ''}
            >
              <span className={`font-medium ${isToday ? 'text-gold-300' : ''}`}>{day}</span>
              {!isBooked && !isPast && isPeakPrice && (
                <span className="absolute bottom-0.5 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-gold-400" />
              )}
              {isBooked && <span className="absolute bottom-0.5 text-[8px] text-red-400/60">✕</span>}
            </div>
          )
        })}
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-3 mt-4 pt-4 border-t border-ink-800">
        <div className="flex items-center gap-1.5 text-[11px] text-ink-500">
          <div className="w-3 h-3 rounded bg-red-500/30 border border-red-500/40" />Booked
        </div>
        <div className="flex items-center gap-1.5 text-[11px] text-ink-500">
          <div className="w-3 h-3 rounded bg-gold-400/20 border border-gold-400/40" />Today
        </div>
        <div className="flex items-center gap-1.5 text-[11px] text-ink-500">
          <div className="w-2 h-2 rounded-full bg-gold-400" />Seasonal price
        </div>
      </div>

      {/* Seasonal prices for this month */}
      {seasonalPrices.filter(sp => sp.hotelId === hotelId).length > 0 && (
        <div className="mt-3 space-y-1">
          {seasonalPrices.filter(sp => sp.hotelId === hotelId).map(sp => (
            <div key={sp.label} className="flex justify-between text-[11px]">
              <span className="text-ink-500">{sp.label}</span>
              <span className="text-gold-400">${sp.pricePerNight}/night</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
