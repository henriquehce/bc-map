'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Place, Suggestion, CATEGORIES, Category } from '@/types'
import { DEMO_PLACES } from '@/lib/demo-data'

type Tab = 'places' | 'suggestions'

// Demo suggestions for when Supabase isn't configured
const DEMO_SUGGESTIONS: Suggestion[] = [
  {
    id: 's1',
    name: 'Padaria Pão & Arte',
    category: 'outro',
    address: 'R. 1000, 234 - Centro',
    lat: -26.9920,
    lng: -48.6360,
    phone: '(47) 3366-4444',
    hours: '06h-20h',
    open_24h: false,
    description: 'Ótima padaria artesanal.',
    status: 'pending',
    submitted_at: new Date().toISOString(),
  },
]

export default function AdminPage() {
  const [authed, setAuthed] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [authError, setAuthError] = useState('')
  const [authLoading, setAuthLoading] = useState(false)
  const [tab, setTab] = useState<Tab>('suggestions')
  const [places, setPlaces] = useState<Place[]>([])
  const [suggestions, setSuggestions] = useState<Suggestion[]>([])
  const [usingDemo, setUsingDemo] = useState(false)
  const [loadingData, setLoadingData] = useState(false)

  const isSupabaseConfigured = () => {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL
    return url && !url.includes('SEU_PROJETO')
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setAuthLoading(true)
    setAuthError('')

    if (!isSupabaseConfigured()) {
      // Demo mode: accept any credentials
      if (email && password) {
        setAuthed(true)
        setUsingDemo(true)
      } else {
        setAuthError('Preencha email e senha.')
      }
      setAuthLoading(false)
      return
    }

    try {
      const { createClient } = await import('@/lib/supabase')
      const supabase = createClient()
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) throw error
      setAuthed(true)
    } catch (err: any) {
      setAuthError(err.message || 'Credenciais inválidas.')
    } finally {
      setAuthLoading(false)
    }
  }

  const handleLogout = async () => {
    if (!usingDemo) {
      const { createClient } = await import('@/lib/supabase')
      const supabase = createClient()
      await supabase.auth.signOut()
    }
    setAuthed(false)
  }

  useEffect(() => {
    if (!authed) return
    setLoadingData(true)

    if (usingDemo) {
      setPlaces(DEMO_PLACES)
      setSuggestions(DEMO_SUGGESTIONS)
      setLoadingData(false)
      return
    }

    async function load() {
      try {
        const { createClient } = await import('@/lib/supabase')
        const supabase = createClient()
        const [p, s] = await Promise.all([
          supabase.from('places').select('*').order('name'),
          supabase.from('suggestions').select('*').eq('status', 'pending').order('submitted_at', { ascending: false }),
        ])
        setPlaces(p.data || [])
        setSuggestions(s.data || [])
      } catch (err) {
        console.error(err)
      } finally {
        setLoadingData(false)
      }
    }
    load()
  }, [authed, usingDemo])

  const approveSuggestion = async (s: Suggestion) => {
    if (usingDemo) {
      setSuggestions(prev => prev.filter(x => x.id !== s.id))
      setPlaces(prev => [...prev, { ...s, id: 'new-' + Date.now(), status: 'active', created_at: new Date().toISOString(), lat: s.lat!, lng: s.lng! }])
      return
    }
    const { createClient } = await import('@/lib/supabase')
    const supabase = createClient()
    const { lat, lng, ...rest } = s
    await supabase.from('places').insert({ ...rest, lat: lat!, lng: lng!, status: 'active', id: undefined, submitted_at: undefined })
    await supabase.from('suggestions').update({ status: 'approved' }).eq('id', s.id)
    setSuggestions(prev => prev.filter(x => x.id !== s.id))
  }

  const rejectSuggestion = async (id: string) => {
    if (usingDemo) { setSuggestions(prev => prev.filter(x => x.id !== id)); return }
    const { createClient } = await import('@/lib/supabase')
    const supabase = createClient()
    await supabase.from('suggestions').update({ status: 'rejected' }).eq('id', id)
    setSuggestions(prev => prev.filter(x => x.id !== id))
  }

  const togglePlaceStatus = async (place: Place) => {
    const newStatus = place.status === 'active' ? 'inactive' : 'active'
    if (usingDemo) { setPlaces(prev => prev.map(p => p.id === place.id ? { ...p, status: newStatus } : p)); return }
    const { createClient } = await import('@/lib/supabase')
    const supabase = createClient()
    await supabase.from('places').update({ status: newStatus }).eq('id', place.id)
    setPlaces(prev => prev.map(p => p.id === place.id ? { ...p, status: newStatus } : p))
  }

  const deletePlace = async (id: string) => {
    if (!confirm('Tem certeza que deseja remover este local?')) return
    if (usingDemo) { setPlaces(prev => prev.filter(p => p.id !== id)); return }
    const { createClient } = await import('@/lib/supabase')
    const supabase = createClient()
    await supabase.from('places').delete().eq('id', id)
    setPlaces(prev => prev.filter(p => p.id !== id))
  }

  if (!authed) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4" style={{ background: 'var(--ocean-deep)' }}>
        <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-sm">
          <div className="text-center mb-6">
            <div className="text-4xl mb-2">🔐</div>
            <h1 className="text-2xl font-bold" style={{ fontFamily: 'var(--font-display)', color: 'var(--ocean-deep)' }}>
              Admin
            </h1>
            <p className="text-sm text-gray-500 mt-1">Painel de administração do BC Map</p>
          </div>

          {!isSupabaseConfigured() && (
            <div className="mb-4 p-3 rounded-xl text-xs" style={{ background: '#fef9c3', color: '#854d0e' }}>
              <strong>Modo demo:</strong> use qualquer email e senha para entrar.
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="Email"
              required
              className="w-full px-4 py-3 rounded-xl border-2 text-sm outline-none"
              style={{ borderColor: '#e5e7eb' }}
            />
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="Senha"
              required
              className="w-full px-4 py-3 rounded-xl border-2 text-sm outline-none"
              style={{ borderColor: '#e5e7eb' }}
            />
            {authError && <p className="text-red-500 text-sm">{authError}</p>}
            <button
              type="submit"
              disabled={authLoading}
              className="w-full py-3 rounded-xl font-bold text-white text-sm transition-opacity hover:opacity-90 disabled:opacity-60"
              style={{ background: 'var(--ocean-deep)', fontFamily: 'var(--font-display)' }}
            >
              {authLoading ? 'Entrando...' : 'Entrar →'}
            </button>
          </form>

          <div className="mt-4 text-center">
            <Link href="/" className="text-xs text-gray-400 hover:underline">← Voltar ao mapa</Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen" style={{ background: '#f8fafc' }}>
      {/* Header */}
      <header
        className="sticky top-0 z-10 px-4 py-3 flex items-center justify-between"
        style={{ background: 'var(--ocean-deep)', boxShadow: '0 2px 12px rgba(0,0,0,0.2)' }}
      >
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-sm"
            style={{ background: 'rgba(255,255,255,0.15)' }}
          >
            ←
          </Link>
          <h1 className="text-white font-bold" style={{ fontFamily: 'var(--font-display)' }}>
            Admin
          </h1>
          {usingDemo && (
            <span className="text-xs px-2 py-0.5 rounded-lg" style={{ background: 'rgba(255,200,0,0.2)', color: '#ffd700' }}>
              demo
            </span>
          )}
        </div>
        <button
          onClick={handleLogout}
          className="text-xs px-3 py-1.5 rounded-lg font-medium"
          style={{ background: 'rgba(255,255,255,0.15)', color: 'white' }}
        >
          Sair
        </button>
      </header>

      {/* Tabs */}
      <div className="px-4 pt-4 flex gap-2">
        {(['suggestions', 'places'] as Tab[]).map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className="px-4 py-2 rounded-xl text-sm font-semibold transition-all"
            style={{
              background: tab === t ? 'var(--ocean)' : 'white',
              color: tab === t ? 'white' : '#374151',
              boxShadow: tab === t ? '0 4px 12px rgba(10,110,138,0.3)' : '0 1px 4px rgba(0,0,0,0.08)',
              fontFamily: 'var(--font-display)',
            }}
          >
            {t === 'suggestions' ? `Sugestões ${suggestions.length > 0 ? `(${suggestions.length})` : ''}` : `Locais (${places.length})`}
          </button>
        ))}
      </div>

      <div className="p-4 space-y-3">
        {loadingData ? (
          <div className="text-center py-12 text-gray-400">Carregando...</div>
        ) : tab === 'suggestions' ? (
          suggestions.length === 0 ? (
            <div className="text-center py-12 text-gray-400">
              <div className="text-4xl mb-2">✨</div>
              <p className="text-sm">Nenhuma sugestão pendente.</p>
            </div>
          ) : (
            suggestions.map(s => {
              const cat = CATEGORIES[s.category]
              return (
                <div key={s.id} className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <span className="text-xl">{cat.emoji}</span>
                      <div>
                        <p className="font-bold text-sm" style={{ fontFamily: 'var(--font-display)' }}>{s.name}</p>
                        <p className="text-xs text-gray-400">{cat.label} · {s.address || '—'}</p>
                      </div>
                    </div>
                  </div>
                  {s.phone && <p className="text-xs text-gray-500 mt-2">📞 {s.phone}</p>}
                  {s.hours && <p className="text-xs text-gray-500">🕐 {s.hours}</p>}
                  {s.description && <p className="text-xs text-gray-600 mt-1 italic">"{s.description}"</p>}
                  <div className="flex gap-2 mt-3">
                    <button
                      onClick={() => approveSuggestion(s)}
                      className="flex-1 py-2 rounded-xl text-xs font-bold text-white"
                      style={{ background: '#1e8449', fontFamily: 'var(--font-display)' }}
                    >
                      ✓ Aprovar
                    </button>
                    <button
                      onClick={() => rejectSuggestion(s.id)}
                      className="flex-1 py-2 rounded-xl text-xs font-bold"
                      style={{ background: '#fee2e2', color: '#b91c1c', fontFamily: 'var(--font-display)' }}
                    >
                      ✗ Rejeitar
                    </button>
                  </div>
                </div>
              )
            })
          )
        ) : (
          places.map(p => {
            const cat = CATEGORIES[p.category]
            return (
              <div key={p.id} className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">{cat.emoji}</span>
                    <div>
                      <p className="font-bold text-sm" style={{ fontFamily: 'var(--font-display)' }}>{p.name}</p>
                      <p className="text-xs text-gray-400">{cat.label}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => togglePlaceStatus(p)}
                      className="text-xs px-3 py-1.5 rounded-lg font-semibold"
                      style={{
                        background: p.status === 'active' ? '#dcfce7' : '#fee2e2',
                        color: p.status === 'active' ? '#166534' : '#b91c1c',
                      }}
                    >
                      {p.status === 'active' ? '● Ativo' : '○ Inativo'}
                    </button>
                    <button
                      onClick={() => deletePlace(p.id)}
                      className="w-8 h-8 rounded-lg flex items-center justify-center text-red-400 hover:bg-red-50 transition-colors"
                    >
                      🗑
                    </button>
                  </div>
                </div>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}
