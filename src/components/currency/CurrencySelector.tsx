import { useStore } from '../../store'

const CURRENCIES = [
  { code: 'USD', symbol: '$',  flag: '🇺🇸', name: 'US Dollar' },
  { code: 'EUR', symbol: '€',  flag: '🇪🇺', name: 'Euro' },
  { code: 'GBP', symbol: '£',  flag: '🇬🇧', name: 'British Pound' },
  { code: 'EGP', symbol: 'E£', flag: '🇪🇬', name: 'Egyptian Pound' },
  { code: 'SAR', symbol: '﷼',  flag: '🇸🇦', name: 'Saudi Riyal' },
  { code: 'AED', symbol: 'د.إ',flag: '🇦🇪', name: 'UAE Dirham' },
]

export default function CurrencySelector() {
  const { currency, setCurrency } = useStore()
  const current = CURRENCIES.find(c => c.code === currency) || CURRENCIES[0]

  return (
    <div className="relative group">
      <button className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-ink-700 hover:border-gold-400/40 text-ink-400 hover:text-gold-400 text-xs font-semibold transition-all">
        <span>{current.flag}</span>
        <span className="hidden sm:inline">{current.code}</span>
      </button>
      <div className="absolute right-0 top-full mt-1 w-44 card shadow-2xl py-1 z-50 hidden group-hover:block">
        {CURRENCIES.map(c => (
          <button key={c.code} onClick={() => setCurrency(c.code)}
            className={`w-full flex items-center gap-3 px-3 py-2 text-xs transition-colors hover:bg-ink-800 ${currency===c.code?'text-gold-400':'text-ink-300'}`}>
            <span className="text-base">{c.flag}</span>
            <span className="font-semibold">{c.code}</span>
            <span className="text-ink-500 ml-auto">{c.symbol}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
