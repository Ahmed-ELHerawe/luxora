export type UserRole = 'guest' | 'owner' | 'admin'

export interface User {
  id: string
  name: string
  email: string
  password: string
  role: UserRole
  avatar?: string
  phone?: string
  createdAt: string
  wishlist: string[]   // hotel ids
}

export interface Review {
  id: string
  userId: string
  userName: string
  userAvatar?: string
  hotelId: string
  rating: number
  title: string
  comment: string
  createdAt: string
  stayDate?: string
}

export interface Hotel {
  id: string
  ownerId: string
  name: string
  location: string
  country: string
  city: string
  lat: number
  lng: number
  stars: number
  rating: number
  reviewCount: number
  pricePerNight: number
  image: string
  images: string[]
  amenities: string[]
  description: string
  tags: string[]
  isActive: boolean
  rooms: RoomType[]
}

export interface RoomType {
  id: string
  name: string
  capacity: number
  priceExtra: number
  description: string
}

export interface BookingFormValues {
  firstName: string
  lastName: string
  email: string
  phone: string
  checkIn: string
  checkOut: string
  guests: number
  roomTypeId: string
  specialRequests: string
  cardNumber: string
  cardName: string
  cardExpiry: string
  cardCVC: string
}

export type BookingStatus = 'pending' | 'confirmed' | 'cancelled' | 'completed'

export interface Booking {
  id: string
  userId: string
  hotel: Hotel
  formValues: BookingFormValues
  totalPrice: number
  nights: number
  status: BookingStatus
  createdAt: string
}

export interface SearchFilters {
  destination: string
  checkIn: string
  checkOut: string
  guests: number
  minPrice: number
  maxPrice: number
  stars: number[]
  amenities: string[]
  sortBy: 'recommended' | 'price-asc' | 'price-desc' | 'rating'
}

export interface AppNotification {
  id: string
  message: string
  type: 'success' | 'error' | 'info' | 'warning'
}
