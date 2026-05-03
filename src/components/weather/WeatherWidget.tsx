import { useState, useEffect } from 'react'

interface Props { city: string; checkIn?: string; checkOut?: string }

// Mock weather data by city
const MOCK_WEATHER: Record<string, { temp: number; condition: string; icon: string; humidity: number; wind: number }> = {
  paris:      { temp: 18, condition: 'Partly Cloudy', icon: '⛅', humidity: 72, wind: 12 },
  santorini:  { temp: 26, condition: 'Sunny', icon: '☀️', humidity: 55, wind: 18 },
  dubai:      { temp: 38, condition: 'Sunny & Hot', icon: '🌞', humidity: 40, wind: 10 },
  tokyo:      { temp: 22, condition: 'Mostly Clear', icon: '🌤', humidity: 65, wind: 14 },
  maldives:   { temp: 30, condition: 'Tropical Sun', icon: '☀️', humidity: 78, wind: 8 },
  malé:       { temp: 30, condition: 'Tropical Sun', icon: '☀️', humidity: 78, wind: 8 },
  zermatt:    { temp: 8,  condition: 'Snowy',        icon: '❄️', humidity: 80, wind: 20 },
  default:    { temp: 22, condition: 'Mostly Clear', icon: '🌤', humidity: 60, wind: 12 },
}

export default function WeatherWidget({ city, checkIn, checkOut }: Props) {
  const [loading, setLoading] = useState(true)
  const [weather, setWeather] = useState<typeof MOCK_WEATHER['default'] | null>(null)

  useEffect(() => {
    setLoading(true)
    setTimeout(() => {
      const key = city.toLowerCase().split(',')[0].trim()
      const data = MOCK_WEATHER[key] || MOCK_WEATHER.default
      // slight random variation
      setWeather({ ...data, temp: data.temp + Math.round((Math.random()-0.5)*4) })
      setLoading(false)
    }, 600)
  }, [city])

  if (loading) return (
    <div className="card p-4 animate-pulse">
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 bg-ink-800 rounded-xl" />
        <div className="space-y-1.5 flex-1">
          <div className="h-3 bg-ink-800 rounded w-24" />
          <div className="h-3 bg-ink-800 rounded w-16" />
        </div>
      </div>
    </div>
  )

  if (!weather) return null

  const dateRange = checkIn && checkOut
    ? `${new Date(checkIn).toLocaleDateString('en-US',{month:'short',day:'numeric'})} – ${new Date(checkOut).toLocaleDateString('en-US',{month:'short',day:'numeric'})}`
    : 'Current conditions'

  return (
    <div className="card p-4">
      <div className="flex items-center justify-between mb-3">
        <p className="text-xs text-gold-400 font-semibold tracking-wider uppercase">Weather in {city.split(',')[0]}</p>
        <span className="text-ink-500 text-[10px]">{dateRange}</span>
      </div>
      <div className="flex items-center gap-4">
        <span className="text-4xl">{weather.icon}</span>
        <div>
          <p className="font-heading text-3xl text-white">{weather.temp}°C</p>
          <p className="text-ink-400 text-sm">{weather.condition}</p>
        </div>
        <div className="ml-auto space-y-1 text-right">
          <div className="flex items-center gap-1.5 text-xs text-ink-400 justify-end">
            <span>💧</span><span>{weather.humidity}%</span>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-ink-400 justify-end">
            <span>💨</span><span>{weather.wind} km/h</span>
          </div>
        </div>
      </div>
      <p className="text-ink-600 text-[10px] mt-3">* Estimated conditions for your stay period</p>
    </div>
  )
}
