import { BrowserRouter, Routes, Route } from 'react-router-dom'
import './i18n'
import Navbar from './components/layout/Navbar'
import Notifications from './components/ui/Notifications'
import LiveChat from './components/chat/LiveChat'
import PWAInstallBanner from './components/pwa/PWAInstallBanner'
import Home from './pages/Home'
import Hotels from './pages/Hotels'
import HotelDetail from './pages/HotelDetail'
import BookingPage from './pages/BookingPage'
import Bookings from './pages/Bookings'
import Wishlist from './pages/Wishlist'
import MapPage from './pages/MapPage'
import Auth from './pages/Auth'
import AdminDashboard from './pages/admin/AdminDashboard'
import AnalyticsDashboard from './pages/admin/AnalyticsDashboard'
import OwnerPanel from './pages/owner/OwnerPanel'
import UserDashboard from './pages/dashboard/UserDashboard'
import EmailPreview from './pages/email/EmailPreview'
import AIPage from './pages/AIPage'
import LoyaltyPage from './pages/loyalty/LoyaltyPage'
import GroupBookingPage from './pages/group/GroupBookingPage'
import ItineraryBuilder from './pages/itinerary/ItineraryBuilder'
import NotFound from './pages/NotFound'

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-ink-950">
        <Navbar />
        <Notifications />
        <LiveChat />
        <PWAInstallBanner />
        <Routes>
          <Route path="/"           element={<Home />} />
          <Route path="/hotels"     element={<Hotels />} />
          <Route path="/hotels/:id" element={<HotelDetail />} />
          <Route path="/book/:id"   element={<BookingPage />} />
          <Route path="/bookings"   element={<Bookings />} />
          <Route path="/wishlist"   element={<Wishlist />} />
          <Route path="/map"        element={<MapPage />} />
          <Route path="/auth"       element={<Auth />} />
          <Route path="/dashboard"  element={<UserDashboard />} />
          <Route path="/admin"      element={<AdminDashboard />} />
          <Route path="/analytics"  element={<AnalyticsDashboard />} />
          <Route path="/owner"      element={<OwnerPanel />} />
          <Route path="/email/:id"  element={<EmailPreview />} />
          <Route path="/ai"         element={<AIPage />} />
          <Route path="/loyalty"    element={<LoyaltyPage />} />
          <Route path="/groups"     element={<GroupBookingPage />} />
          <Route path="/itinerary"  element={<ItineraryBuilder />} />
          <Route path="*"           element={<NotFound />} />
        </Routes>
      </div>
    </BrowserRouter>
  )
}
