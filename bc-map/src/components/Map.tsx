'use client'

import { useEffect, useRef, useState } from 'react'
import { Place, CATEGORIES, Category } from '@/types'

interface MapProps {
  places: Place[]
  onPlaceClick: (place: Place) => void
  selectedCategory: Category | 'all'
}

export default function Map({ places, onPlaceClick, selectedCategory }: MapProps) {
  const mapRef = useRef<HTMLDivElement>(null)
  const mapInstanceRef = useRef<any>(null)
  const markersRef = useRef<any[]>([])

  useEffect(() => {
    if (typeof window === 'undefined' || !mapRef.current) return
    if (mapInstanceRef.current) return

    const L = require('leaflet')
    require('leaflet/dist/leaflet.css')

    const map = L.map(mapRef.current, {
      center: [-26.9934, -48.6349],
      zoom: 14,
      zoomControl: true,
    })

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© <a href="https://openstreetmap.org">OpenStreetMap</a>',
      maxZoom: 19,
    }).addTo(map)

    mapInstanceRef.current = map
    return () => {
      map.remove()
      mapInstanceRef.current = null
    }
  }, [])

  useEffect(() => {
    if (!mapInstanceRef.current) return
    const L = require('leaflet')

    // Clear existing markers
    markersRef.current.forEach(m => m.remove())
    markersRef.current = []

    const filtered = selectedCategory === 'all'
      ? places
      : places.filter(p => p.category === selectedCategory)

    filtered.forEach(place => {
      const cat = CATEGORIES[place.category]

      const iconHtml = `
        <div class="custom-marker" style="background:${cat.color}">
          <span class="emoji">${cat.emoji}</span>
        </div>
      `

      const icon = L.divIcon({
        html: iconHtml,
        className: '',
        iconSize: [40, 40],
        iconAnchor: [20, 40],
        popupAnchor: [0, -44],
      })

      const marker = L.marker([place.lat, place.lng], { icon })
        .addTo(mapInstanceRef.current)
        .on('click', () => onPlaceClick(place))

      markersRef.current.push(marker)
    })
  }, [places, selectedCategory, onPlaceClick])

  return (
    <div
      ref={mapRef}
      style={{ width: '100%', height: '100%', minHeight: '400px' }}
    />
  )
}
