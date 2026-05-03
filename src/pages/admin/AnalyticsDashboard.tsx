import { useNavigate } from 'react-router-dom'
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import { useStore } from '../../store'

const COLORS = ['#e4a52a', '#34d399', '#60a5fa', '#f472b6', '#a78bfa']

export default function AnalyticsDashboard() {
  const navigate = useNavigate()
  const { currentUser, getAllBookings, hotels } = useStore()
  if (!currentUser || currentUser.role !== 'admin') { navigate('/'); return null }

  const bookings = getAllBookings()

  // Monthly revenue
  const monthlyData = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(); d.setMonth(d.getMonth() - (5 - i))
    const label = d.toLocaleDateString('en-US', { month: 'short' })
    const month = d.getMonth(); const year = d.getFullYear()
    const rev = bookings
      .filter(b => { const c = new Date(b.createdAt); return c.getMonth()===month && c.getFullYear()===year && b.status!=='cancelled' })
      .reduce((s, b) => s + b.totalPrice, 0)
    const count = bookings.filter(b => { const c = new Date(b.createdAt); return c.getMonth()===month && c.getFullYear()===year }).length
    return { month: label, revenue: rev, bookings: count }
  })

  // Bookings by hotel
  const hotelData = hotels.slice(0, 5).map(h => ({
    name: h.name.split(' ').slice(0, 2).join(' '),
    bookings: bookings.filter(b => b.hotel.id === h.id).length,
    revenue: bookings.filter(b => b.hotel.id === h.id && b.status !== 'cancelled').reduce((s,b) => s + b.totalPrice, 0),
  })).sort((a, b) => b.bookings - a.bookings)

  // Status distribution
  const statusData = [
    { name: 'Confirmed', value: bookings.filter(b => b.status==='confirmed').length },
    { name: 'Pending',   value: bookings.filter(b => b.status==='pending').length },
    { name: 'Cancelled', value: bookings.filter(b => b.status==='cancelled').length },
    { name: 'Completed', value: bookings.filter(b => b.status==='completed').length },
  ].filter(d => d.value > 0)

  const totalRevenue = bookings.filter(b => b.status!=='cancelled').reduce((s,b) => s+b.totalPrice, 0)
  const avgBookingValue = bookings.length ? Math.round(totalRevenue / bookings.filter(b=>b.status!=='cancelled').length) : 0

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (!active || !payload?.length) return null
    return (
      <div className="bg-ink-900 border border-ink-700 rounded-xl px-4 py-3 shadow-2xl text-sm">
        <p className="text-gold-400 font-semibold mb-1">{label}</p>
        {payload.map((p: any) => <p key={p.name} style={{ color: p.color }}>{p.name}: {p.name.includes('revenue') || p.name === 'revenue' ? '$' : ''}{p.value.toLocaleString()}</p>)}
      </div>
    )
  }

  return (
    <div className="min-h-screen pt-20 pb-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="mb-8">
          <p className="section-label mb-1">Admin</p>
          <h1 className="font-heading text-4xl text-white">Analytics <span className="text-gradient italic">Dashboard</span></h1>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[
            { icon:'💰', label:'Total Revenue', value:`$${totalRevenue.toLocaleString()}`, sub:`Avg $${avgBookingValue}/booking`, color:'text-gold-400', bg:'from-gold-400/10 to-gold-500/5' },
            { icon:'📅', label:'Total Bookings', value:bookings.length, sub:`${bookings.filter(b=>b.status==='confirmed').length} confirmed`, color:'text-blue-400', bg:'from-blue-400/10 to-blue-500/5' },
            { icon:'🏨', label:'Active Hotels', value:hotels.filter(h=>h.isActive).length, sub:`${hotels.length} total`, color:'text-emerald-400', bg:'from-emerald-400/10 to-emerald-500/5' },
            { icon:'⏳', label:'Pending', value:bookings.filter(b=>b.status==='pending').length, sub:'Awaiting confirmation', color:'text-yellow-400', bg:'from-yellow-400/10 to-yellow-500/5' },
          ].map(s => (
            <div key={s.label} className={`card p-5 bg-gradient-to-br ${s.bg}`}>
              <span className="text-2xl mb-3 block">{s.icon}</span>
              <p className={`font-heading text-2xl font-bold ${s.color}`}>{s.value}</p>
              <p className="text-ink-500 text-xs mt-0.5">{s.label}</p>
              <p className="text-ink-600 text-[10px] mt-0.5">{s.sub}</p>
            </div>
          ))}
        </div>

        {/* Charts row 1 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* Revenue trend */}
          <div className="card p-5">
            <h3 className="font-heading text-lg text-white mb-1">Revenue Trend</h3>
            <p className="text-ink-500 text-xs mb-5">Last 6 months</p>
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={monthlyData}>
                <defs>
                  <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#e4a52a" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#e4a52a" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#2a2a38" />
                <XAxis dataKey="month" tick={{ fill:'#63637e', fontSize:11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill:'#63637e', fontSize:11 }} axisLine={false} tickLine={false} tickFormatter={v => `$${v}`} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="revenue" stroke="#e4a52a" strokeWidth={2} fill="url(#revGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Bookings per month */}
          <div className="card p-5">
            <h3 className="font-heading text-lg text-white mb-1">Monthly Bookings</h3>
            <p className="text-ink-500 text-xs mb-5">Last 6 months</p>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2a2a38" />
                <XAxis dataKey="month" tick={{ fill:'#63637e', fontSize:11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill:'#63637e', fontSize:11 }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="bookings" fill="#e4a52a" radius={[6,6,0,0]} opacity={0.85} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Charts row 2 */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Top hotels */}
          <div className="card p-5 lg:col-span-2">
            <h3 className="font-heading text-lg text-white mb-1">Top Hotels by Bookings</h3>
            <p className="text-ink-500 text-xs mb-5">All time performance</p>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={hotelData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#2a2a38" horizontal={false} />
                <XAxis type="number" tick={{ fill:'#63637e', fontSize:11 }} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="name" tick={{ fill:'#a8a8bc', fontSize:10 }} axisLine={false} tickLine={false} width={90} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="bookings" fill="#34d399" radius={[0,6,6,0]} opacity={0.85} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Status pie */}
          <div className="card p-5">
            <h3 className="font-heading text-lg text-white mb-1">Booking Status</h3>
            <p className="text-ink-500 text-xs mb-5">Distribution</p>
            {statusData.length === 0 ? (
              <div className="flex items-center justify-center h-40 text-ink-500 text-sm">No data yet</div>
            ) : (
              <>
                <ResponsiveContainer width="100%" height={160}>
                  <PieChart>
                    <Pie data={statusData} cx="50%" cy="50%" innerRadius={45} outerRadius={70} paddingAngle={3} dataKey="value">
                      {statusData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                    </Pie>
                    <Tooltip content={<CustomTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="space-y-1.5 mt-2">
                  {statusData.map((d, i) => (
                    <div key={d.name} className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full" style={{ background: COLORS[i % COLORS.length] }} />
                        <span className="text-ink-400">{d.name}</span>
                      </div>
                      <span className="text-ink-200 font-semibold">{d.value}</span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
