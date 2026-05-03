import { useEffect } from 'react'
import { useStore } from '../../store'

export default function PWAInstallBanner() {
  const { pwaInstallPrompt, setPwaInstallPrompt, installPWA, notify } = useStore()

  useEffect(() => {
    const handler = (e: any) => { e.preventDefault(); setPwaInstallPrompt(e) }
    window.addEventListener('beforeinstallprompt', handler)
    return () => window.removeEventListener('beforeinstallprompt', handler)
  }, [])

  if (!pwaInstallPrompt) return null

  return (
    <div className="fixed bottom-24 left-4 right-4 sm:left-auto sm:right-24 sm:w-80 z-[80] card p-4 shadow-2xl border-gold-400/20 animate-fade-up">
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-gold-400 to-gold-600 flex items-center justify-center text-ink-950 font-heading font-bold text-lg flex-shrink-0">L</div>
        <div className="flex-1 min-w-0">
          <p className="text-white font-semibold text-sm">Install Luxora App</p>
          <p className="text-ink-400 text-xs mt-0.5">Get the full experience — works offline too!</p>
          <div className="flex gap-2 mt-3">
            <button onClick={installPWA} className="btn-gold text-xs py-1.5 px-4 flex-shrink-0">
              📲 Install
            </button>
            <button onClick={() => setPwaInstallPrompt(null)}
              className="text-xs text-ink-500 hover:text-ink-300 transition-colors">
              Not now
            </button>
          </div>
        </div>
        <button onClick={() => setPwaInstallPrompt(null)} className="text-ink-600 hover:text-ink-300 flex-shrink-0">×</button>
      </div>
    </div>
  )
}
