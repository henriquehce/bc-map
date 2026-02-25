'use client'

import dynamic from 'next/dynamic'
import { useEffect, useState, useCallback } from 'react'
import Link from 'next/link'
import { Place, Category } from '@/types'
import { DEMO_PLACES } from '@/lib/demo-data'
import CategoryFilter from '@/components/CategoryFilter'
import PlaceModal from '@/components/PlaceModal'

const Map = dynamic(() => import('@/components/Map'), { ssr: false })

export default function Home() {
  const [places, setPlaces] = useState<Place[]>([])
  const [selectedPlace, setSelectedPlace] = useState<Place | null>(null)
  const [selectedCategory, setSelectedCategory] = useState<Category | 'all'>('all')
  const [loading, setLoading] = useState(true)
  const [usingDemo, setUsingDemo] = useState(false)

  useEffect(() => {
    async function loadPlaces() {
      try {
        const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
        if (!supabaseUrl || supabaseUrl.includes('SEU_PROJETO')) {
          throw new Error('Supabase not configured')
        }

        const { createClient } = await import('@/lib/supabase')
        const supabase = createClient()
        const { data, error } = await supabase
          .from('places')
          .select('*')
          .eq('status', 'active')
          .order('name')

        if (error) throw error
        setPlaces(data || [])
      } catch {
        // Fallback to demo data if Supabase not configured
        setPlaces(DEMO_PLACES)
        setUsingDemo(true)
      } finally {
        setLoading(false)
      }
    }
    loadPlaces()
  }, [])

  const counts = places.reduce((acc, p) => {
    acc[p.category] = (acc[p.category] || 0) + 1
    return acc
  }, {} as Record<string, number>)

  const handlePlaceClick = useCallback((place: Place) => {
    setSelectedPlace(place)
  }, [])

  return (
    <div style={{ height: '100dvh', display: 'flex', flexDirection: 'column', background: 'var(--white)' }}>
      {/* Header */}
      <header
        className="flex-shrink-0 px-4 py-3 flex items-center justify-between gap-4"
        style={{
          background: 'var(--ocean-deep)',
          boxShadow: '0 2px 16px rgba(0,0,0,0.2)',
        }}
      >
        <div className="flex items-center gap-3">
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center text-xl flex-shrink-0"
            style={{ background: 'rgba(255,255,255,0.15)' }}
          >
            🌊
          </div>
          <div>
            <h1
              className="text-white font-bold text-lg leading-none"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              BC Map
            </h1>
            <p className="text-xs mt-0.5" style={{ color: 'rgba(255,255,255,0.6)' }}>
              Balneário Camboriú
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {usingDemo && (
            <span
              className="text-xs px-2 py-1 rounded-lg font-medium"
              style={{ background: 'rgba(255,200,0,0.2)', color: '#ffd700' }}
            >
              modo demo
            </span>
          )}
          <Link
            href="/sugerir"
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-semibold transition-opacity hover:opacity-90"
            style={{
              background: 'var(--coral)',
              color: 'white',
              fontFamily: 'var(--font-display)',
            }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M12 5v14M5 12h14"/>
            </svg>
            Sugerir local
          </Link>
        </div>
      </header>

      {/* Filter bar */}
      <div
        className="flex-shrink-0 px-4 py-2.5"
        style={{ background: 'white', borderBottom: '1px solid #f0f0f0' }}
      >
        <CategoryFilter
          selected={selectedCategory}
          onChange={setSelectedCategory}
          counts={counts}
        />
      </div>

      {/* Map */}
      <div className="flex-1 relative overflow-hidden">
        {loading ? (
          <div className="absolute inset-0 flex items-center justify-center" style={{ background: '#e8f4f8' }}>
            <div className="text-center">
              <div
                className="w-12 h-12 rounded-full border-4 border-t-transparent mx-auto mb-3 animate-spin"
                style={{ borderColor: 'var(--ocean)', borderTopColor: 'transparent' }}
              />
              <p className="text-sm" style={{ color: 'var(--gray)' }}>Carregando mapa...</p>
            </div>
          </div>
        ) : (
          <Map
            places={places}
            onPlaceClick={handlePlaceClick}
            selectedCategory={selectedCategory}
          />
        )}
      </div>

      {/* Place Modal */}
      {selectedPlace && (
        <PlaceModal
          place={selectedPlace}
          onClose={() => setSelectedPlace(null)}
        />
      )}
    </div>
  )
}
