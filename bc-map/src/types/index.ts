export type Category =
  | 'restaurante'
  | 'posto'
  | 'bombeiros'
  | 'hospital'
  | 'farmacia'
  | 'hotel'
  | 'banco'
  | 'supermercado'
  | 'praia'
  | 'outro'

export interface Place {
  id: string
  name: string
  category: Category
  address: string | null
  lat: number
  lng: number
  phone: string | null
  hours: string | null
  open_24h: boolean
  status: 'active' | 'inactive'
  description: string | null
  created_at: string
}

export interface Suggestion {
  id: string
  name: string
  category: Category
  address: string | null
  lat: number | null
  lng: number | null
  phone: string | null
  hours: string | null
  open_24h: boolean
  description: string | null
  status: 'pending' | 'approved' | 'rejected'
  submitted_at: string
}

export const CATEGORIES: Record<Category, { label: string; emoji: string; color: string }> = {
  restaurante:  { label: 'Restaurante',   emoji: '🍽️',  color: '#e85d04' },
  posto:        { label: 'Posto',         emoji: '⛽',   color: '#6c3483' },
  bombeiros:    { label: 'Bombeiros',     emoji: '🚒',   color: '#c0392b' },
  hospital:     { label: 'Hospital',      emoji: '🏥',   color: '#1a5276' },
  farmacia:     { label: 'Farmácia',      emoji: '💊',   color: '#1e8449' },
  hotel:        { label: 'Hotel',         emoji: '🏨',   color: '#d4ac0d' },
  banco:        { label: 'Banco',         emoji: '🏦',   color: '#2e86c1' },
  supermercado: { label: 'Supermercado',  emoji: '🛒',   color: '#117a65' },
  praia:        { label: 'Praia',         emoji: '🏖️',  color: '#1a9bba' },
  outro:        { label: 'Atrações',      emoji: '🗺️',  color: '#7f8c8d' },
}
