export interface Room {
  id: string
  name: string
  description: string
  price_per_night: number
  capacity: number
  image_url: string
  is_available: boolean
  amenities: string[]
  created_at: string
}

export interface Bungalow {
  id: string
  name: string
  description: string
  price_per_night: number
  capacity: number
  image_url: string
  is_available: boolean
  features: string[]
  created_at: string
}

export interface MenuItem {
  id: string
  name: string
  description: string
  price: number
  category: 'entree' | 'plat' | 'dessert' | 'boisson' | 'cocktail'
  image_url: string
  is_available: boolean
  created_at: string
}

export interface GalleryPhoto {
  id: string
  title: string
  description: string
  image_url: string
  category: 'hotel' | 'restaurant' | 'bungalow' | 'plage' | 'evenement'
  created_at: string
}

export interface ContactInfo {
  id: string
  phone: string
  email: string
  address: string
  facebook_url: string
  instagram_url: string
  whatsapp: string
  opening_hours: string
  map_embed_url: string
  updated_at: string
}

export interface NewsItem {
  id: string
  title: string
  description: string
  image_url: string
  created_at: string
}
