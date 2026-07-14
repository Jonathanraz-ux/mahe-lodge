'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { Bungalow } from '@/lib/types'
import Spinner from '@/components/ui/Spinner'
import PageHeader from '@/components/ui/PageHeader'
import EmptyState from '@/components/ui/EmptyState'
import ImageUpload from '@/components/ui/ImageUpload'
import { useDemoMode } from '@/contexts/DemoContext'

export default function BungalowsPage() {
  const { isDemoMode, demoBungalows, showDemoToast } = useDemoMode()
  const supabase = createClient()
  const [bungalows, setBungalows] = useState<Bungalow[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editingBungalow, setEditingBungalow] = useState<Bungalow | null>(null)

  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [price, setPrice] = useState('')
  const [capacity, setCapacity] = useState('')
  const [features, setFeatures] = useState('')
  const [isAvailable, setIsAvailable] = useState(true)
  const [imageUrl, setImageUrl] = useState('')

  useEffect(() => {
    if (isDemoMode) {
      setBungalows(demoBungalows)
      setIsLoading(false)
      return
    }
    loadBungalows()
  }, [isDemoMode, demoBungalows])

  async function loadBungalows() {
    const { data } = await supabase
      .from('bungalows')
      .select('*')
      .order('created_at', { ascending: false })
    if (data) setBungalows(data as Bungalow[])
    setIsLoading(false)
  }

  function resetForm() {
    setName('')
    setDescription('')
    setPrice('')
    setCapacity('')
    setFeatures('')
    setIsAvailable(true)
    setImageUrl('')
    setEditingBungalow(null)
    setShowForm(false)
  }

  function openEditForm(b: Bungalow) {
    setEditingBungalow(b)
    setName(b.name)
    setDescription(b.description)
    setPrice(String(b.price_per_night))
    setCapacity(String(b.capacity))
    setFeatures(b.features.join(', '))
    setIsAvailable(b.is_available)
    setImageUrl(b.image_url)
    setShowForm(true)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (isDemoMode) {
      showDemoToast()
      resetForm()
      return
    }
    const payload = {
      name,
      description,
      price_per_night: Number(price),
      capacity: Number(capacity),
      image_url: imageUrl,
      is_available: isAvailable,
      features: features.split(',').map((f) => f.trim()).filter(Boolean),
    }

    if (editingBungalow) {
      const { data } = await supabase
        .from('bungalows')
        .update(payload)
        .eq('id', editingBungalow.id)
        .select()
        .single()
      if (data) {
        setBungalows((prev) => prev.map((b) => (b.id === editingBungalow.id ? data as Bungalow : b)))
      }
    } else {
      const { data } = await supabase
        .from('bungalows')
        .insert(payload)
        .select()
        .single()
      if (data) {
        setBungalows((prev) => [data as Bungalow, ...prev])
      }
    }
    resetForm()
  }

  async function handleDelete(id: string) {
    if (!confirm('Supprimer ce bungalow ?')) return
    if (isDemoMode) {
      showDemoToast()
      return
    }
    await supabase.from('bungalows').delete().eq('id', id)
    setBungalows((prev) => prev.filter((b) => b.id !== id))
  }

  async function toggleAvailability(id: string) {
    if (isDemoMode) {
      showDemoToast()
      return
    }
    const bungalow = bungalows.find((b) => b.id === id)
    if (!bungalow) return
    const { data } = await supabase
      .from('bungalows')
      .update({ is_available: !bungalow.is_available })
      .eq('id', id)
      .select()
      .single()
    if (data) {
      setBungalows((prev) => prev.map((b) => (b.id === id ? data as Bungalow : b)))
    }
  }

  if (isLoading) return <Spinner text="Chargement des bungalows..." />

  return (
    <div className="space-y-6 animate-fadeIn">
      <PageHeader
        title="Gestion des Bungalows"
        subtitle={`${bungalows.length} bungalow${bungalows.length > 1 ? 's' : ''} • ${bungalows.filter((b) => b.is_available).length} disponible${bungalows.filter((b) => b.is_available).length > 1 ? 's' : ''}`}
        action={
          <button
            onClick={() => { resetForm(); setShowForm(true); }}
            className="flex items-center gap-2 px-4 py-2.5 lg:px-5 lg:py-3 bg-slate-900 text-white rounded-xl text-sm font-semibold shadow-sm hover:bg-slate-800 hover:shadow-md hover:-translate-y-0.5 active:translate-y-0 transition-all"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Ajouter un bungalow
          </button>
        }
      />

      {showForm && (
        <div className="bg-white rounded-2xl border border-slate-200/70 p-5 sm:p-6 lg:p-7 shadow-sm animate-scaleIn">
          <h3 className="text-base sm:text-lg font-semibold text-slate-900 mb-5 sm:mb-6">
            {editingBungalow ? 'Modifier le bungalow' : 'Nouveau bungalow'}
          </h3>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
            <div>
              <label htmlFor="bungalow-name" className="admin-label">Nom</label>
              <input id="bungalow-name" type="text" required value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex: Bungalow Premium" className="admin-input" />
            </div>
            <div>
              <label htmlFor="bungalow-price" className="admin-label">Prix / nuit (&euro;)</label>
              <input id="bungalow-price" type="number" required min="0" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="350" className="admin-input" />
            </div>
            <div className="md:col-span-2">
              <label htmlFor="bungalow-desc" className="admin-label">Description</label>
              <textarea id="bungalow-desc" required rows={3} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Décrivez le bungalow..." className="admin-input resize-none" />
            </div>
            <div>
              <label htmlFor="bungalow-capacity" className="admin-label">Capacité</label>
              <input id="bungalow-capacity" type="number" required min="1" value={capacity} onChange={(e) => setCapacity(e.target.value)} placeholder="4" className="admin-input" />
            </div>
            <div>
              <label htmlFor="bungalow-features" className="admin-label">Caractéristiques</label>
              <input id="bungalow-features" type="text" value={features} onChange={(e) => setFeatures(e.target.value)} placeholder="Piscine, Terrasse, WiFi" className="admin-input" />
            </div>
            <div className="flex items-center gap-3">
              <input id="bungalow-available" type="checkbox" checked={isAvailable} onChange={(e) => setIsAvailable(e.target.checked)} className="w-4 h-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500/20" />
              <label htmlFor="bungalow-available" className="text-sm font-medium text-slate-700">Disponible</label>
            </div>
            <div className="md:col-span-2">
              <label className="admin-label">Image</label>
              <ImageUpload bucket="gallery" folder="bungalows/" onUpload={(url) => setImageUrl(url)} currentImage={imageUrl} />
            </div>
            <div className="md:col-span-2 flex gap-3 justify-end">
              <button type="button" onClick={resetForm} className="px-5 py-2.5 text-sm font-medium text-slate-500 bg-slate-100 hover:bg-slate-200/70 rounded-xl transition-colors">Annuler</button>
              <button type="submit" className="admin-btn-primary">
                {editingBungalow ? 'Enregistrer' : 'Ajouter'}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {bungalows.map((b) => (
          <div key={b.id} className="bg-white rounded-2xl border border-slate-200/70 shadow-sm overflow-hidden hover:shadow-md hover:border-slate-300/60 transition-all duration-200 group">
            {b.image_url ? (
              <div className="h-40 overflow-hidden">
                <img src={b.image_url} alt={b.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
              </div>
            ) : (
              <div className="h-40 bg-gradient-to-br from-slate-100 to-slate-200/50 flex items-center justify-center">
                <svg className="w-16 h-16 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M3 12l9-9 9 9M5 10v10a1 1 0 001 1h4a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1h4a1 1 0 001-1V10" />
                </svg>
              </div>
            )}
            <div className="p-5">
              <div className="flex items-start justify-between mb-2">
                <h3 className="text-sm font-semibold text-slate-900">{b.name}</h3>
                <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${b.is_available ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-600'}`}>
                  {b.is_available ? 'Disponible' : 'Indisponible'}
                </span>
              </div>
              <p className="text-xs text-slate-500 line-clamp-2 mb-3">{b.description}</p>
              <div className="flex items-center gap-4 text-xs text-slate-500 mb-3">
                <span className="flex items-center gap-1">{b.price_per_night}€/nuit</span>
                <span className="flex items-center gap-1">{b.capacity} pers.</span>
              </div>
              {b.features.length > 0 && (
                <div className="flex flex-wrap gap-1 mb-4">
                  {b.features.slice(0, 3).map((f) => (
                    <span key={f} className="text-[10px] px-2 py-0.5 bg-slate-100 text-slate-500 rounded-full font-medium">{f}</span>
                  ))}
                  {b.features.length > 3 && (
                    <span className="text-[10px] px-2 py-0.5 bg-slate-100 text-slate-400 rounded-full font-medium">+{b.features.length - 3}</span>
                  )}
                </div>
              )}
              <div className="flex items-center gap-2 pt-3 border-t border-slate-100">
                <button onClick={() => openEditForm(b)} className="flex-1 text-xs font-medium text-slate-500 hover:text-slate-800 bg-slate-100 hover:bg-slate-200/70 py-2 rounded-lg transition-colors text-center">Modifier</button>
                <button onClick={() => toggleAvailability(b.id)} className="flex-1 text-xs font-medium text-slate-500 hover:text-emerald-600 bg-slate-100 hover:bg-slate-200/70 py-2 rounded-lg transition-colors text-center">
                  {b.is_available ? 'Désactiver' : 'Activer'}
                </button>
                <button onClick={() => handleDelete(b.id)} className="text-xs font-medium text-red-500 hover:text-red-600 bg-red-50 hover:bg-red-100/70 py-2 px-3 rounded-lg transition-colors">
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {bungalows.length === 0 && <EmptyState title="Aucun bungalow" description="Commencez par ajouter un bungalow." />}
    </div>
  )
}
