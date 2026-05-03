import { useEffect, useRef, useState } from 'react'
import { useStore } from '../../store'

const quickReplies = ['Track my booking', 'Cancel booking', 'Coupon codes', 'Check-in time', 'WiFi info', 'Talk to human']

export default function LiveChat() {
  const { chatOpen, setChatOpen, chatMessages, sendChatMessage, clearChat } = useStore()
  const [input, setInput] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const endRef = useRef<HTMLDivElement>(null)
  const prevLen = useRef(chatMessages.length)

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [chatMessages])

  useEffect(() => {
    if (chatMessages.length > prevLen.current) {
      const last = chatMessages[chatMessages.length - 1]
      if (last?.role === 'user') { setIsTyping(true); setTimeout(() => setIsTyping(false), 800) }
    }
    prevLen.current = chatMessages.length
  }, [chatMessages])

  const send = (text: string) => {
    if (!text.trim()) return
    sendChatMessage(text.trim())
    setInput('')
  }

  return (
    <>
      {/* Bubble button */}
      <button
        onClick={() => setChatOpen(!chatOpen)}
        className={`fixed bottom-6 right-6 z-[90] w-14 h-14 rounded-full shadow-2xl flex items-center justify-center transition-all duration-300 ${chatOpen ? 'bg-ink-700 rotate-45' : 'bg-gradient-to-br from-gold-400 to-gold-600 hover:scale-110 animate-pulse-gold'}`}
        aria-label="Chat support"
      >
        {chatOpen
          ? <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
          : <svg className="w-6 h-6 text-ink-950" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" /></svg>
        }
        {/* Unread dot */}
        {!chatOpen && chatMessages.length === 0 && (
          <span className="absolute top-0 right-0 w-3.5 h-3.5 bg-emerald-400 rounded-full border-2 border-ink-950 animate-ping" />
        )}
      </button>

      {/* Chat window */}
      {chatOpen && (
        <div className="fixed bottom-24 right-4 sm:right-6 z-[90] w-[calc(100vw-2rem)] sm:w-96 flex flex-col card shadow-2xl shadow-ink-950/60 overflow-hidden animate-fade-up" style={{ maxHeight: '70vh', height: 480 }}>
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 bg-gradient-to-r from-gold-500/20 to-gold-400/10 border-b border-ink-700/50 flex-shrink-0">
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-gold-400 to-gold-600 flex items-center justify-center text-ink-950 font-bold text-sm">L</div>
                <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-400 rounded-full border-2 border-ink-900" />
              </div>
              <div>
                <p className="text-white font-semibold text-sm">Luxora Support</p>
                <p className="text-emerald-400 text-xs">● Online — replies instantly</p>
              </div>
            </div>
            <button onClick={clearChat} className="text-ink-500 hover:text-ink-300 text-xs transition-colors">Clear</button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 scrollbar-hide">
            {chatMessages.length === 0 && (
              <div className="text-center py-6">
                <p className="text-4xl mb-3">👋</p>
                <p className="text-white font-semibold text-sm mb-1">Hi! How can we help?</p>
                <p className="text-ink-500 text-xs mb-5">We typically reply instantly</p>
                <div className="flex flex-wrap gap-2 justify-center">
                  {quickReplies.map(q => (
                    <button key={q} onClick={() => send(q)}
                      className="text-xs bg-ink-800 hover:bg-ink-700 border border-ink-700 hover:border-gold-400/40 text-ink-300 hover:text-gold-400 px-3 py-1.5 rounded-full transition-all">
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {chatMessages.map((msg) => (
              <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                {msg.role === 'bot' && (
                  <div className="w-7 h-7 rounded-full bg-gradient-to-br from-gold-400 to-gold-600 flex items-center justify-center text-ink-950 font-bold text-xs mr-2 mt-1 flex-shrink-0">L</div>
                )}
                <div className={`max-w-[80%] px-3.5 py-2.5 rounded-2xl text-sm leading-relaxed ${msg.role === 'user' ? 'bg-gold-400/20 border border-gold-400/30 text-gold-100 rounded-br-sm' : 'bg-ink-800 border border-ink-700 text-ink-100 rounded-bl-sm'}`}>
                  {msg.text}
                  <p className="text-[10px] text-ink-600 mt-1 text-right">
                    {new Date(msg.ts).toLocaleTimeString([], { hour:'2-digit', minute:'2-digit' })}
                  </p>
                </div>
              </div>
            ))}

            {isTyping && (
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-full bg-gradient-to-br from-gold-400 to-gold-600 flex items-center justify-center text-ink-950 font-bold text-xs flex-shrink-0">L</div>
                <div className="bg-ink-800 border border-ink-700 px-4 py-3 rounded-2xl rounded-bl-sm flex gap-1">
                  {[0,1,2].map(i => <span key={i} className="w-1.5 h-1.5 bg-ink-400 rounded-full animate-bounce" style={{ animationDelay:`${i*150}ms` }} />)}
                </div>
              </div>
            )}
            <div ref={endRef} />
          </div>

          {/* Quick replies if messages exist */}
          {chatMessages.length > 0 && (
            <div className="flex gap-2 px-4 pb-2 overflow-x-auto scrollbar-hide flex-shrink-0">
              {quickReplies.slice(0, 3).map(q => (
                <button key={q} onClick={() => send(q)}
                  className="flex-shrink-0 text-[11px] bg-ink-800 hover:bg-ink-700 border border-ink-700 text-ink-400 hover:text-gold-400 px-2.5 py-1 rounded-full transition-all">
                  {q}
                </button>
              ))}
            </div>
          )}

          {/* Input */}
          <div className="flex gap-2 px-3 pb-3 pt-2 border-t border-ink-800 flex-shrink-0">
            <input
              type="text"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && send(input)}
              placeholder="Type a message..."
              className="flex-1 bg-ink-800/60 border border-ink-700 text-ink-100 placeholder-ink-500 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-gold-400/50 transition-all"
            />
            <button onClick={() => send(input)}
              disabled={!input.trim()}
              className="w-9 h-9 rounded-xl bg-gold-400 hover:bg-gold-300 disabled:opacity-40 text-ink-950 flex items-center justify-center transition-all flex-shrink-0">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
              </svg>
            </button>
          </div>
        </div>
      )}
    </>
  )
}
