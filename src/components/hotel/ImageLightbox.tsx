import { useState, useEffect } from 'react'

interface Props {
  images: string[]
  hotelName: string
}

export default function ImageLightbox({ images, hotelName }: Props) {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (!open) return
      if (e.key === 'Escape') setOpen(false)
      if (e.key === 'ArrowRight') setActive(a => (a + 1) % images.length)
      if (e.key === 'ArrowLeft') setActive(a => (a - 1 + images.length) % images.length)
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [open, images.length])

  return (
    <>
      {/* Gallery grid trigger */}
      <div className="grid grid-cols-4 gap-2 mb-2">
        {/* Main image */}
        <div className="col-span-4 sm:col-span-3 relative overflow-hidden rounded-2xl h-72 sm:h-[420px] cursor-pointer group"
          onClick={() => { setActive(0); setOpen(true) }}>
          <img src={images[0]} alt={hotelName} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-all" />
          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all">
            <div className="bg-black/60 text-white text-sm font-semibold px-4 py-2 rounded-full backdrop-blur-sm">
              🔍 View All Photos
            </div>
          </div>
        </div>

        {/* Side thumbnails */}
        {images.length > 1 && (
          <div className="hidden sm:flex flex-col gap-2">
            {images.slice(1, 3).map((img, i) => (
              <div key={i} className="relative overflow-hidden rounded-xl flex-1 cursor-pointer group"
                onClick={() => { setActive(i+1); setOpen(true) }}>
                <img src={img} alt="" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
                {i === 1 && images.length > 3 && (
                  <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                    <span className="text-white font-semibold text-lg">+{images.length - 3}</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Mobile thumbnails row */}
      {images.length > 1 && (
        <div className="flex sm:hidden gap-2 overflow-x-auto scrollbar-hide pb-1">
          {images.slice(1).map((img, i) => (
            <button key={i} onClick={() => { setActive(i+1); setOpen(true) }}
              className="flex-shrink-0 w-16 h-12 rounded-xl overflow-hidden border-2 border-transparent hover:border-gold-400/50 transition-all">
              <img src={img} alt="" className="w-full h-full object-cover" />
            </button>
          ))}
        </div>
      )}

      {/* Lightbox overlay */}
      {open && (
        <div className="fixed inset-0 z-[100] bg-ink-950/95 backdrop-blur-xl flex flex-col animate-fade-in">
          {/* Top bar */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-ink-800/50">
            <p className="font-heading text-white text-lg">{hotelName}</p>
            <div className="flex items-center gap-4">
              <span className="text-ink-400 text-sm">{active + 1} / {images.length}</span>
              <button onClick={() => setOpen(false)} className="p-2 rounded-xl hover:bg-ink-800 text-ink-400 hover:text-white transition-all">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>

          {/* Main image */}
          <div className="flex-1 flex items-center justify-center relative px-16 py-6 min-h-0">
            <img src={images[active]} alt={`${hotelName} ${active+1}`}
              className="max-w-full max-h-full object-contain rounded-xl shadow-2xl animate-fade-in" />

            {/* Arrows */}
            {images.length > 1 && (<>
              <button onClick={() => setActive(a => (a-1+images.length)%images.length)}
                className="absolute left-4 p-3 rounded-full bg-ink-800/80 border border-ink-700 text-white hover:bg-ink-700 transition-all hover:scale-110">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7"/></svg>
              </button>
              <button onClick={() => setActive(a => (a+1)%images.length)}
                className="absolute right-4 p-3 rounded-full bg-ink-800/80 border border-ink-700 text-white hover:bg-ink-700 transition-all hover:scale-110">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7"/></svg>
              </button>
            </>)}
          </div>

          {/* Thumbnails strip */}
          <div className="flex gap-2 px-6 pb-4 overflow-x-auto scrollbar-hide justify-center">
            {images.map((img, i) => (
              <button key={i} onClick={() => setActive(i)}
                className={`flex-shrink-0 w-16 h-12 rounded-lg overflow-hidden border-2 transition-all ${active===i?'border-gold-400 opacity-100':'border-transparent opacity-40 hover:opacity-70'}`}>
                <img src={img} alt="" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        </div>
      )}
    </>
  )
}
