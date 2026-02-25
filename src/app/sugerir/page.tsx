'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { CATEGORIES, Category } from '@/types'

export default function SugerirPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [geocoding, setGeocoding] = useState(false)
  const [form, setForm] = useState({
    name: '',
    category: '' as Category | '',
    address: '',
    phone: '',
    hours: '',
    open_24h: false,
    description: '',
    lat: '',
    lng: '',
  })

  const set = (key: string, value: any) => setForm(f => ({ ...f, [key]: value }))

  const geocodeAddress = async () => {
    if (!form.address.trim()) return
    setGeocoding(true)
    try {
      const query = encodeURIComponent(`${form.address}, Balneário Camboriú, SC, Brasil`)
      const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${query}&limit=1`)
      const data = await res.json()
      if (data[0]) {
        set('lat', data[0].lat)
        set('lng', data[0].lon)
      } else {
        alert('Endereço não encontrado. Tente ser mais específico.')
      }
    } catch {
      alert('Erro ao buscar coordenadas.')
    } finally {
      setGeocoding(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.name || !form.category || !form.lat || !form.lng) {
      alert('Preencha nome, categoria e endereço (use o botão "Buscar coordenadas").')
      return
    }

    setLoading(true)
    try {
      const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
      if (!supabaseUrl || supabaseUrl.includes('SEU_PROJETO')) {
        // Demo mode: just simulate success
        await new Promise(r => setTimeout(r, 800))
        setSuccess(true)
        return
      }

      const { createClient } = await import('@/lib/supabase')
      const supabase = createClient()
      const { error } = await supabase.from('suggestions').insert({
        name: form.name,
        category: form.category,
        address: form.address || null,
        phone: form.phone || null,
        hours: form.hours || null,
        open_24h: form.open_24h,
        description: form.description || null,
        lat: parseFloat(form.lat),
        lng: parseFloat(form.lng),
        status: 'pending',
      })
      if (error) throw error
      setSuccess(true)
    } catch (err: any) {
      alert('Erro ao enviar sugestão: ' + err.message)
    } finally {
      setLoading(false)
    }
  }

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4" style={{ background: 'var(--white)' }}>
        <div className="text-center max-w-sm">
          <div className="text-6xl mb-4">✅</div>
          <h1 className="text-2xl font-bold mb-2" style={{ fontFamily: 'var(--font-display)', color: 'var(--ocean-deep)' }}>
            Sugestão enviada!
          </h1>
          <p className="text-gray-600 mb-6 text-sm leading-relaxed">
            Obrigado! Sua sugestão será revisada pelo administrador antes de aparecer no mapa.
          </p>
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-white"
            style={{ background: 'var(--ocean)', fontFamily: 'var(--font-display)' }}
          >
            ← Voltar ao mapa
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen" style={{ background: 'var(--white)' }}>
      {/* Header */}
      <header
        className="sticky top-0 z-10 px-4 py-3 flex items-center gap-3"
        style={{ background: 'var(--ocean-deep)', boxShadow: '0 2px 12px rgba(0,0,0,0.2)' }}
      >
        <Link
          href="/"
          className="w-9 h-9 rounded-xl flex items-center justify-center transition-colors"
          style={{ background: 'rgba(255,255,255,0.15)', color: 'white' }}
        >
          ←
        </Link>
        <h1 className="text-white font-bold text-lg" style={{ fontFamily: 'var(--font-display)' }}>
          Sugerir local
        </h1>
      </header>

      <div className="max-w-lg mx-auto p-4">
        <p className="text-sm text-gray-500 mb-6 mt-2">
          Conhece um local útil que não está no mapa? Preencha abaixo e nossa equipe vai revisar.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Nome */}
          <div>
            <label className="block text-sm font-semibold mb-1.5" style={{ color: 'var(--dark)' }}>
              Nome do local *
            </label>
            <input
              type="text"
              value={form.name}
              onChange={e => set('name', e.target.value)}
              placeholder="Ex: Restaurante do João"
              required
              className="w-full px-4 py-3 rounded-xl border-2 text-sm outline-none transition-colors"
              style={{ borderColor: '#e5e7eb', fontFamily: 'var(--font-body)' }}
              onFocus={e => (e.target.style.borderColor = 'var(--ocean)')}
              onBlur={e => (e.target.style.borderColor = '#e5e7eb')}
            />
          </div>

          {/* Categoria */}
          <div>
            <label className="block text-sm font-semibold mb-1.5" style={{ color: 'var(--dark)' }}>
              Categoria *
            </label>
            <div className="grid grid-cols-2 gap-2">
              {Object.entries(CATEGORIES).map(([key, cat]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => set('category', key)}
                  className="flex items-center gap-2 px-3 py-2.5 rounded-xl border-2 text-sm font-medium text-left transition-all"
                  style={{
                    borderColor: form.category === key ? cat.color : '#e5e7eb',
                    background: form.category === key ? cat.color + '15' : 'white',
                    color: form.category === key ? cat.color : '#374151',
                  }}
                >
                  <span>{cat.emoji}</span>
                  <span style={{ fontFamily: 'var(--font-display)' }}>{cat.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Endereço + Geocode */}
          <div>
            <label className="block text-sm font-semibold mb-1.5" style={{ color: 'var(--dark)' }}>
              Endereço *
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={form.address}
                onChange={e => set('address', e.target.value)}
                placeholder="Av. Atlântica, 800 - Centro"
                className="flex-1 px-4 py-3 rounded-xl border-2 text-sm outline-none transition-colors"
                style={{ borderColor: '#e5e7eb' }}
                onFocus={e => (e.target.style.borderColor = 'var(--ocean)')}
                onBlur={e => (e.target.style.borderColor = '#e5e7eb')}
              />
              <button
                type="button"
                onClick={geocodeAddress}
                disabled={geocoding || !form.address}
                className="px-3 py-2 rounded-xl text-sm font-semibold text-white flex-shrink-0 transition-opacity disabled:opacity-50"
                style={{ background: 'var(--ocean)', fontFamily: 'var(--font-display)' }}
              >
                {geocoding ? '...' : '📍 OK'}
              </button>
            </div>
            {form.lat && form.lng && (
              <p className="text-xs mt-1.5 text-green-600 font-medium">
                ✓ Coordenadas encontradas: {parseFloat(form.lat).toFixed(5)}, {parseFloat(form.lng).toFixed(5)}
              </p>
            )}
          </div>

          {/* Telefone */}
          <div>
            <label className="block text-sm font-semibold mb-1.5" style={{ color: 'var(--dark)' }}>
              Telefone
            </label>
            <input
              type="tel"
              value={form.phone}
              onChange={e => set('phone', e.target.value)}
              placeholder="(47) 3366-0000"
              className="w-full px-4 py-3 rounded-xl border-2 text-sm outline-none transition-colors"
              style={{ borderColor: '#e5e7eb' }}
              onFocus={e => (e.target.style.borderColor = 'var(--ocean)')}
              onBlur={e => (e.target.style.borderColor = '#e5e7eb')}
            />
          </div>

          {/* Horário */}
          <div>
            <label className="block text-sm font-semibold mb-1.5" style={{ color: 'var(--dark)' }}>
              Horário de funcionamento
            </label>
            <input
              type="text"
              value={form.hours}
              onChange={e => set('hours', e.target.value)}
              placeholder="Seg-Sex: 8h-18h | Sáb: 8h-12h"
              className="w-full px-4 py-3 rounded-xl border-2 text-sm outline-none transition-colors"
              style={{ borderColor: '#e5e7eb' }}
              onFocus={e => (e.target.style.borderColor = 'var(--ocean)')}
              onBlur={e => (e.target.style.borderColor = '#e5e7eb')}
            />
          </div>

          {/* 24h toggle */}
          <div className="flex items-center justify-between p-4 rounded-xl" style={{ background: '#f9fafb', border: '2px solid #e5e7eb' }}>
            <div>
              <p className="font-semibold text-sm" style={{ color: 'var(--dark)' }}>Aberto 24 horas?</p>
              <p className="text-xs text-gray-500 mt-0.5">Emergências, postos, etc.</p>
            </div>
            <button
              type="button"
              onClick={() => set('open_24h', !form.open_24h)}
              className="w-12 h-6 rounded-full transition-all relative flex-shrink-0"
              style={{ background: form.open_24h ? 'var(--ocean)' : '#d1d5db' }}
            >
              <div
                className="absolute top-1 w-4 h-4 rounded-full bg-white transition-all shadow"
                style={{ left: form.open_24h ? '26px' : '2px' }}
              />
            </button>
          </div>

          {/* Descrição */}
          <div>
            <label className="block text-sm font-semibold mb-1.5" style={{ color: 'var(--dark)' }}>
              Descrição (opcional)
            </label>
            <textarea
              value={form.description}
              onChange={e => set('description', e.target.value)}
              placeholder="Algum detalhe útil sobre o local..."
              rows={3}
              className="w-full px-4 py-3 rounded-xl border-2 text-sm outline-none transition-colors resize-none"
              style={{ borderColor: '#e5e7eb', fontFamily: 'var(--font-body)' }}
              onFocus={e => (e.target.style.borderColor = 'var(--ocean)')}
              onBlur={e => (e.target.style.borderColor = '#e5e7eb')}
            />
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 rounded-xl font-bold text-white text-base transition-opacity hover:opacity-90 disabled:opacity-60"
            style={{ background: 'var(--ocean-deep)', fontFamily: 'var(--font-display)' }}
          >
            {loading ? 'Enviando...' : 'Enviar sugestão →'}
          </button>
        </form>
      </div>
    </div>
  )
}
