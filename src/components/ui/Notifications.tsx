import { useStore } from '../../store'

const icons = { success: '✓', error: '✕', info: 'ℹ', warning: '⚠' }
const colors = {
  success: 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300',
  error: 'bg-red-500/20 border-red-500/40 text-red-300',
  info: 'bg-gold-400/20 border-gold-400/40 text-gold-300',
  warning: 'bg-yellow-500/20 border-yellow-500/40 text-yellow-300',
}

export default function Notifications() {
  const { notifications, dismissNotification } = useStore()
  return (
    <div className="fixed bottom-5 right-5 z-[200] flex flex-col gap-2 max-w-sm w-full px-4 sm:px-0">
      {notifications.map((n, i) => (
        <div key={n.id}
          className={`flex items-start gap-3 px-4 py-3.5 rounded-xl border backdrop-blur-xl shadow-2xl animate-fade-up ${colors[n.type]}`}
          style={{ animationDelay: `${i * 50}ms`, animationFillMode: 'both' }}>
          <span className="font-bold text-base mt-0.5 flex-shrink-0">{icons[n.type]}</span>
          <p className="text-sm font-medium flex-1">{n.message}</p>
          <button onClick={() => dismissNotification(n.id)} className="opacity-50 hover:opacity-100 text-base leading-none flex-shrink-0 mt-0.5">×</button>
        </div>
      ))}
    </div>
  )
}
