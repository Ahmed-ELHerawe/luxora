import { useState } from 'react'
import { useStore } from '../../store'

interface Props { hotelId: string }

export default function GuestPhotoGallery({ hotelId }: Props) {
  const { getHotelPhotos, addGuestPhoto, likePhoto, currentUser } = useStore()
  const photos = getHotelPhotos(hotelId)
  const [showUpload, setShowUpload] = useState(false)
  const [url, setUrl] = useState('')
  const [caption, setCaption] = useState('')
  const [lightbox, setLightbox] = useState<string | null>(null)

  const handleUpload = () => {
    if (!url.trim()) return
    addGuestPhoto(hotelId, url.trim(), caption.trim())
    setUrl(''); setCaption(''); setShowUpload(false)
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-heading text-xl text-white">Guest Photos ({photos.length})</h3>
        {currentUser && (
          <button onClick={() => setShowUpload(!showUpload)} className="btn-outline text-xs py-2 px-4">
            📸 Add Photo
          </button>
        )}
      </div>

      {showUpload && (
        <div className="card p-5 mb-4 space-y-3 animate-fade-up">
          <p className="text-white font-semibold text-sm">Share your photo</p>
          <div>
            <label className="label">Image URL</label>
            <input type="url" value={url} onChange={e => setUrl(e.target.value)}
              placeholder="https://images.unsplash.com/..." className="input text-sm" />
          </div>
          <div>
            <label className="label">Caption (optional)</label>
            <input type="text" value={caption} onChange={e => setCaption(e.target.value)}
              placeholder="Amazing sunset from our suite!" className="input text-sm" />
          </div>
          {url && (
            <div className="w-full h-32 rounded-xl overflow-hidden bg-ink-800">
              <img src={url} alt="preview" className="w-full h-full object-cover" onError={e => (e.currentTarget.style.display='none')} />
            </div>
          )}
          <div className="flex gap-2">
            <button onClick={handleUpload} className="btn-gold text-sm py-2">Upload 📸</button>
            <button onClick={() => setShowUpload(false)} className="btn-ghost text-sm">Cancel</button>
          </div>
        </div>
      )}

      {photos.length === 0 ? (
        <div className="card p-10 text-center">
          <p className="text-3xl mb-2">📷</p>
          <p className="text-ink-400 text-sm">No guest photos yet. Be the first to share!</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {photos.map(photo => {
            const liked = currentUser && photo.likes.includes(currentUser.id)
            return (
              <div key={photo.id} className="group relative aspect-square rounded-xl overflow-hidden cursor-pointer"
                onClick={() => setLightbox(photo.url)}>
                <img src={photo.url} alt={photo.caption} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
                <div className="absolute inset-0 bg-gradient-to-t from-ink-950/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                <div className="absolute bottom-0 left-0 right-0 p-3 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
                  {photo.caption && <p className="text-white text-xs font-medium line-clamp-1">{photo.caption}</p>}
                  <p className="text-ink-400 text-[10px]">{photo.userName}</p>
                </div>
                <button
                  onClick={e => { e.stopPropagation(); likePhoto(photo.id) }}
                  className={`absolute top-2 right-2 flex items-center gap-1 px-2 py-1 rounded-full backdrop-blur-md text-xs font-semibold transition-all ${liked ? 'bg-gold-400/30 text-gold-300' : 'bg-ink-900/60 text-ink-300 hover:text-gold-400'}`}>
                  {liked ? '❤️' : '🤍'} {photo.likes.length}
                </button>
              </div>
            )
          })}
        </div>
      )}

      {/* Lightbox */}
      {lightbox && (
        <div className="fixed inset-0 z-[100] bg-ink-950/95 backdrop-blur-xl flex items-center justify-center animate-fade-in"
          onClick={() => setLightbox(null)}>
          <img src={lightbox} alt="" className="max-w-3xl max-h-[80vh] w-full object-contain rounded-2xl shadow-2xl" />
          <button className="absolute top-6 right-6 text-white text-3xl hover:text-gold-400 transition-colors">×</button>
        </div>
      )}
    </div>
  )
}
