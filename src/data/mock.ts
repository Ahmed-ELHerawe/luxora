import { Hotel, User, Review, Booking } from '../types'

export const mockUsers: User[] = [
  {
    id: 'u1', name: 'Admin User', email: 'admin@luxora.com', password: 'admin123',
    role: 'admin', avatar: 'AU', phone: '+1 555 0001',
    createdAt: '2023-01-01T00:00:00Z', wishlist: [],
  },
  {
    id: 'u2', name: 'Ahmed Hassan', email: 'owner@luxora.com', password: 'owner123',
    role: 'owner', avatar: 'AH', phone: '+20 100 123 4567',
    createdAt: '2023-03-15T00:00:00Z', wishlist: ['h3'],
  },
  {
    id: 'u3', name: 'Sophie Laurent', email: 'guest@luxora.com', password: 'guest123',
    role: 'guest', avatar: 'SL', phone: '+33 6 12 34 56 78',
    createdAt: '2023-06-20T00:00:00Z', wishlist: ['h1', 'h5'],
  },
]

export const mockHotels: Hotel[] = [
  {
    id: 'h1', ownerId: 'u2',
    name: 'The Grand Monarch', location: 'Paris, France',
    country: 'France', city: 'Paris', lat: 48.8566, lng: 2.3522,
    stars: 5, rating: 4.9, reviewCount: 2341, pricePerNight: 420,
    image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&q=80',
    images: [
      'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&q=80',
      'https://images.unsplash.com/photo-1582719508461-905c673771fd?w=800&q=80',
      'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800&q=80',
    ],
    amenities: ['WiFi', 'Pool', 'Spa', 'Restaurant', 'Gym', 'Concierge', 'Bar', 'Room Service'],
    description: 'An iconic Parisian palace nestled beside the Seine, offering breathtaking views of the Eiffel Tower. Each suite is a masterpiece of French art de vivre.',
    tags: ['Luxury', 'City View', 'Romantic'], isActive: true,
    rooms: [
      { id: 'r1', name: 'Classic Room', capacity: 2, priceExtra: 0, description: 'Elegant room with city views' },
      { id: 'r2', name: 'Deluxe Suite', capacity: 2, priceExtra: 200, description: 'Spacious suite with Eiffel Tower view' },
      { id: 'r3', name: 'Presidential Suite', capacity: 4, priceExtra: 600, description: 'Ultimate luxury experience' },
    ],
  },
  {
    id: 'h2', ownerId: 'u2',
    name: 'Azure Santorini', location: 'Oia, Santorini',
    country: 'Greece', city: 'Santorini', lat: 36.4618, lng: 25.3753,
    stars: 5, rating: 4.8, reviewCount: 1892, pricePerNight: 380,
    image: 'https://images.unsplash.com/photo-1601581875309-fafbf2d3ed3a?w=800&q=80',
    images: ['https://images.unsplash.com/photo-1601581875309-fafbf2d3ed3a?w=800&q=80'],
    amenities: ['WiFi', 'Infinity Pool', 'Spa', 'Restaurant', 'Bar', 'Terrace'],
    description: 'Perched on the caldera cliffs of Oia, Azure offers unrivalled views of the volcanic landscape.',
    tags: ['Sea View', 'Romantic', 'Adults Only'], isActive: true,
    rooms: [
      { id: 'r1', name: 'Cave Suite', capacity: 2, priceExtra: 0, description: 'Carved into the cliff' },
      { id: 'r2', name: 'Caldera View Suite', capacity: 2, priceExtra: 150, description: 'Stunning caldera panorama' },
    ],
  },
  {
    id: 'h3', ownerId: 'u2',
    name: 'Desert Bloom Resort', location: 'Dubai, UAE',
    country: 'UAE', city: 'Dubai', lat: 25.2048, lng: 55.2708,
    stars: 5, rating: 4.7, reviewCount: 3105, pricePerNight: 550,
    image: 'https://images.unsplash.com/photo-1590073242678-70ee3fc28e8e?w=800&q=80',
    images: ['https://images.unsplash.com/photo-1590073242678-70ee3fc28e8e?w=800&q=80'],
    amenities: ['WiFi', 'Private Beach', 'Spa', 'Multiple Restaurants', 'Gym', 'Butler Service', 'Kids Club'],
    description: 'Where the desert meets opulence. This architectural marvel rises from the sands with iconic silhouette.',
    tags: ['Luxury', 'Beach', 'Family Friendly'], isActive: true,
    rooms: [
      { id: 'r1', name: 'Deluxe Room', capacity: 2, priceExtra: 0, description: 'Gulf views and modern comfort' },
      { id: 'r2', name: 'Junior Suite', capacity: 3, priceExtra: 250, description: 'Separate living area' },
      { id: 'r3', name: 'Royal Villa', capacity: 6, priceExtra: 1000, description: 'Private pool and butler' },
    ],
  },
  {
    id: 'h4', ownerId: 'u2',
    name: 'Tokyo Zenith', location: 'Shinjuku, Tokyo',
    country: 'Japan', city: 'Tokyo', lat: 35.6762, lng: 139.6503,
    stars: 4, rating: 4.6, reviewCount: 2788, pricePerNight: 230,
    image: 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=800&q=80',
    images: ['https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=800&q=80'],
    amenities: ['WiFi', 'Rooftop Bar', 'Spa', 'Restaurant', 'Gym', 'Concierge'],
    description: 'A sleek urban sanctuary. Floor-to-ceiling windows frame the neon-lit skyline.',
    tags: ['City View', 'Business', 'Modern'], isActive: true,
    rooms: [
      { id: 'r1', name: 'City View Room', capacity: 2, priceExtra: 0, description: 'Panoramic Tokyo views' },
      { id: 'r2', name: 'Executive Suite', capacity: 2, priceExtra: 180, description: 'Premium amenities' },
    ],
  },
  {
    id: 'h5', ownerId: 'u2',
    name: 'Maldives Pearl Overwater', location: 'North Malé Atoll',
    country: 'Maldives', city: 'Malé', lat: 4.1755, lng: 73.5093,
    stars: 5, rating: 4.9, reviewCount: 987, pricePerNight: 750,
    image: 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800&q=80',
    images: ['https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800&q=80'],
    amenities: ['WiFi', 'Private Pool', 'Overwater Bungalow', 'Diving Center', 'Spa', 'Restaurant'],
    description: 'Each villa is a private sanctuary above crystal-clear lagoons. Wake to turquoise waters.',
    tags: ['Luxury', 'Overwater', 'Romantic', 'Honeymoon'], isActive: true,
    rooms: [
      { id: 'r1', name: 'Water Villa', capacity: 2, priceExtra: 0, description: 'Private deck & pool access' },
      { id: 'r2', name: 'Sunset Water Villa', capacity: 2, priceExtra: 300, description: 'Facing the sunset horizon' },
    ],
  },
  {
    id: 'h6', ownerId: 'u2',
    name: 'Alpine Chalet Zermatt', location: 'Zermatt, Switzerland',
    country: 'Switzerland', city: 'Zermatt', lat: 46.0207, lng: 7.7491,
    stars: 4, rating: 4.7, reviewCount: 1456, pricePerNight: 310,
    image: 'https://images.unsplash.com/photo-1549294413-26f195200c16?w=800&q=80',
    images: ['https://images.unsplash.com/photo-1549294413-26f195200c16?w=800&q=80'],
    amenities: ['WiFi', 'Ski Storage', 'Spa', 'Fireplace', 'Restaurant', 'Mountain Guide'],
    description: 'Nestled beneath the Matterhorn. Ski-in ski-out access and a roaring fireplace await.',
    tags: ['Mountain', 'Ski', 'Winter', 'Cozy'], isActive: true,
    rooms: [
      { id: 'r1', name: 'Mountain Room', capacity: 2, priceExtra: 0, description: 'Matterhorn views' },
      { id: 'r2', name: 'Chalet Suite', capacity: 4, priceExtra: 220, description: 'Full chalet experience' },
    ],
  },
]

export const mockReviews: Review[] = [
  { id: 'rv1', userId: 'u3', userName: 'Sophie Laurent', hotelId: 'h1', rating: 5, title: 'Absolute perfection', comment: 'The most incredible stay of my life. Every detail was immaculate.', createdAt: '2024-01-15T00:00:00Z', stayDate: 'January 2024' },
  { id: 'rv2', userId: 'u3', userName: 'Sophie Laurent', hotelId: 'h2', rating: 5, title: 'Magical Santorini', comment: 'Waking up to that caldera view every morning was surreal.', createdAt: '2024-02-10T00:00:00Z', stayDate: 'February 2024' },
]

export const mockBookings: Booking[] = [
  {
    id: 'BK-001', userId: 'u3', hotel: mockHotels[0],
    formValues: { firstName: 'Sophie', lastName: 'Laurent', email: 'guest@luxora.com', phone: '+33 6 12 34 56 78', checkIn: '2024-03-10', checkOut: '2024-03-15', guests: 2, roomTypeId: 'r2', specialRequests: 'Late checkout if possible', cardNumber: '', cardName: '', cardExpiry: '', cardCVC: '' },
    totalPrice: 2940, nights: 5, status: 'confirmed', createdAt: '2024-02-20T00:00:00Z',
  },
  {
    id: 'BK-002', userId: 'u3', hotel: mockHotels[4],
    formValues: { firstName: 'Sophie', lastName: 'Laurent', email: 'guest@luxora.com', phone: '+33 6 12 34 56 78', checkIn: '2024-06-01', checkOut: '2024-06-07', guests: 2, roomTypeId: 'r1', specialRequests: '', cardNumber: '', cardName: '', cardExpiry: '', cardCVC: '' },
    totalPrice: 5175, nights: 6, status: 'pending', createdAt: '2024-03-01T00:00:00Z',
  },
]

export const amenityOptions = ['WiFi', 'Pool', 'Spa', 'Restaurant', 'Gym', 'Bar', 'Beach', 'Concierge', 'Room Service', 'Parking']
export const destinations = ['Paris', 'Santorini', 'Dubai', 'Tokyo', 'Maldives', 'Zermatt', 'New York', 'Bali', 'Rome', 'Barcelona']
