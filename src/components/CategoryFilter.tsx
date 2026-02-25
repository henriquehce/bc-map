'use client'

import { CATEGORIES, Category } from '@/types'

interface CategoryFilterProps {
  selected: Category | 'all'
  onChange: (cat: Category | 'all') => void
  counts: Record<string, number>
}

export default function CategoryFilter({ selected, onChange, counts }: CategoryFilterProps) {
  const all = [
    { key: 'all' as const, label: 'Todos', emoji: '🗺️', color: '#0a6e8a' },
    ...Object.entries(CATEGORIES).map(([key, val]) => ({
      key: key as Category,
      ...val,
    })),
  ]

  return (
    <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide" style={{ scrollbarWidth: 'none' }}>
      {all.map(cat => {
        const isSelected = selected === cat.key
        const count = cat.key === 'all'
          ? Object.values(counts).reduce((a, b) => a + b, 0)
          : (counts[cat.key] || 0)

        return (
          <button
            key={cat.key}
            onClick={() => onChange(cat.key)}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all border-2 flex-shrink-0"
            style={{
              background: isSelected ? cat.color : 'white',
              color: isSelected ? 'white' : '#374151',
              borderColor: isSelected ? cat.color : '#e5e7eb',
              boxShadow: isSelected ? `0 4px 12px ${cat.color}40` : '0 1px 4px rgba(0,0,0,0.08)',
              transform: isSelected ? 'scale(1.05)' : 'scale(1)',
            }}
          >
            <span>{cat.emoji}</span>
            <span style={{ fontFamily: 'var(--font-display)', fontWeight: 600 }}>{cat.label}</span>
            {count > 0 && (
              <span
                className="text-xs px-1.5 py-0.5 rounded-full font-bold"
                style={{
                  background: isSelected ? 'rgba(255,255,255,0.3)' : '#f3f4f6',
                  color: isSelected ? 'white' : '#6b7280',
                }}
              >
                {count}
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}
