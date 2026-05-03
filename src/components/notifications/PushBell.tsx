import { useStore } from '../../store'

export default function PushNotificationBell() {
  const { pushPermission, requestPushPermission } = useStore()

  if (pushPermission === 'granted') return (
    <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-emerald-400/20 bg-emerald-400/10 text-emerald-400 text-xs font-medium">
      <span>🔔</span>
      <span className="hidden sm:inline">Notifications On</span>
    </div>
  )

  if (pushPermission === 'denied') return null

  return (
    <button
      onClick={requestPushPermission}
      className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-ink-700 hover:border-gold-400/40 text-ink-400 hover:text-gold-400 text-xs font-medium transition-all"
      title="Enable push notifications"
    >
      <span>🔔</span>
      <span className="hidden sm:inline">Enable Alerts</span>
    </button>
  )
}
