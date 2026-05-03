import { Link } from 'react-router-dom'
export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center px-6">
      <div className="text-center">
        <p className="font-heading text-[120px] leading-none text-gradient opacity-10 select-none">404</p>
        <h1 className="font-heading text-3xl text-white -mt-6 mb-3">Page Not Found</h1>
        <p className="text-ink-400 mb-8 text-sm max-w-xs mx-auto">The page you're looking for doesn't exist or has been moved.</p>
        <Link to="/" className="btn-gold">Back to Home</Link>
      </div>
    </div>
  )
}
