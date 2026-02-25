'use client'

import { Place, CATEGORIES } from '@/types'
import { useEffect } from 'react'

interface PlaceModalProps {
  place: Place
  onClose: () => void
}

export default function PlaceModal({ place, onClose }: PlaceModalProps) {
  const cat = CATEGORIES[place.category]

  useEffect(() => {
    const fn = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', fn)
    return () => window.removeEventListener('keydown', fn)
  }, [onClose])

  const gmapsUrl = `https://www.google.com/maps/search/?api=1&query=${place.lat},${place.lng}`
  const wazeUrl = `https://waze.com/ul?ll=${place.lat},${place.lng}&navigate=yes`

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center"
      onClick={onClose}
    >
      <div
        className="absolute inset-0"
        style={{
          background: 'rgba(6, 74, 94, 0.5)',
          backdropFilter: 'blur(4px)',
          WebkitBackdropFilter: 'blur(4px)',
        }}
      />

      <div
        className="relative w-full sm:max-w-md overflow-hidden"
        onClick={e => e.stopPropagation()}
        style={{
          background: 'white',
          borderRadius: '24px 24px 0 0',
          boxShadow: '0 -8px 40px rgba(0,0,0,0.25)',
          maxHeight: '92dvh',
          overflowY: 'auto',
          animation: 'slideUp 0.3s cubic-bezier(0.32, 0.72, 0, 1)',
        }}
      >
        {/* Drag handle */}
        <div className="flex justify-center pt-3 pb-1">
          <div className="w-10 h-1 rounded-full" style={{ background: '#d1d5db' }} />
        </div>

        {/* Header */}
        <div
          className="relative px-5 pt-2 pb-5"
          style={{
            background: `linear-gradient(160deg, ${cat.color}18 0%, ${cat.color}06 100%)`,
            borderBottom: `1px solid ${cat.color}20`,
          }}
        >
          <button
            onClick={onClose}
            className="absolute top-2 right-4 w-8 h-8 rounded-full flex items-center justify-center"
            style={{ background: 'rgba(0,0,0,0.07)', color: '#6b7280' }}
          >
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M1 1l12 12M13 1L1 13" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
            </svg>
          </button>

          <div className="flex items-start gap-4 mt-1">
            <div
              className="w-14 h-14 rounded-2xl flex items-center justify-center text-3xl flex-shrink-0"
              style={{ background: cat.color + '22', border: `2px solid ${cat.color}30` }}
            >
              {cat.emoji}
            </div>

            <div className="flex-1 min-w-0 pr-8">
              <span
                className="text-xs font-bold px-2 py-0.5 rounded-full inline-block mb-1.5"
                style={{ background: cat.color + '20', color: cat.color }}
              >
                {cat.label.toUpperCase()}
              </span>
              <h2
                className="font-bold text-xl leading-tight"
                style={{ fontFamily: 'var(--font-display)', color: 'var(--dark)' }}
              >
                {place.name}
              </h2>
              {place.open_24h && (
                <div className="flex items-center gap-1.5 mt-2">
                  <span
                    className="w-2 h-2 rounded-full inline-block flex-shrink-0 animate-pulse"
                    style={{ background: '#22c55e' }}
                  />
                  <span className="text-xs font-semibold" style={{ color: '#16a34a' }}>
                    Aberto 24 horas
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="px-5 pb-6 pt-4 space-y-4">
          {place.description && (
            <p
              className="text-sm leading-relaxed"
              style={{ color: '#4b5563', borderLeft: `3px solid ${cat.color}60`, paddingLeft: '12px' }}
            >
              {place.description}
            </p>
          )}

          <div className="space-y-2.5">
            {place.address && (
              <InfoRow
                icon={<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/></svg>}
                color={cat.color}
                label="Endereço"
                value={place.address}
              />
            )}

            {place.phone && (
              <InfoRow
                icon={<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 11.5a19.79 19.79 0 01-3.07-8.67A2 2 0 012 .84h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L6.91 8.28a16 16 0 006.22 6.22l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z"/></svg>}
                color={cat.color}
                label="Telefone"
                value={
                  <a href={`tel:${place.phone}`} className="font-semibold hover:underline" style={{ color: 'var(--ocean)' }}>
                    {place.phone}
                  </a>
                }
              />
            )}

            {place.hours && (
              <InfoRow
                icon={<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>}
                color={cat.color}
                label="Horário"
                value={place.hours}
              />
            )}
          </div>

          <div style={{ height: '1px', background: '#f0f0f0' }} />

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider mb-2.5" style={{ color: '#9ca3af' }}>
              Como chegar
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              <a
                href={gmapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-semibold text-white"
                style={{ background: 'var(--ocean)', fontFamily: 'var(--font-display)' }}
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="12" cy="12" r="10"/><polygon points="10 8 16 12 10 16 10 8"/></svg>
                Google Maps
              </a>

              <a
                href={wazeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-semibold"
                style={{ background: '#00b4d815', color: '#00b4d8', border: '2px solid #00b4d825', fontFamily: 'var(--font-display)' }}
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"/></svg>
                Waze
              </a>
            </div>
          </div>

          <p className="text-center text-xs" style={{ color: '#e5e7eb' }}>
            {place.lat.toFixed(5)}, {place.lng.toFixed(5)}
          </p>
        </div>
      </div>

      <style jsx>{`
        @keyframes slideUp {
          from { transform: translateY(100%); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
      `}</style>
    </div>
  )
}

function InfoRow({ icon, color, label, value }: {
  icon: React.ReactNode
  color: string
  label: string
  value: React.ReactNode
}) {
  return (
    <div className="flex items-start gap-3">
      <div
        className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5"
        style={{ background: color + '15', color }}
      >
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs font-medium mb-0.5" style={{ color: '#9ca3af' }}>{label}</p>
        <div className="text-sm font-medium leading-snug" style={{ color: '#1f2937' }}>{value}</div>
      </div>
    </div>
  )
}
