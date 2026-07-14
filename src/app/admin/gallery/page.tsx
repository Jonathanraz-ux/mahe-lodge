'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { GalleryPhoto } from '@/lib/types'
import Spinner from '@/components/ui/Spinner'
import PageHeader from '@/components/ui/PageHeader'
import EmptyState from '@/components/ui/EmptyState'
import ImageUpload from '@/components/ui/ImageUpload'
import { useDemoMode } from '@/contexts/DemoContext'

const categoryLabels: Record<GalleryPhoto['category'], string> = {
  hotel: '🏨 Hôtel',
  restaurant: '🍽️ Restaurant',
  bungalow: '🏡 Bungalow',
  plage: '🏖️ Plage',
  evenement: '🎉 Événement',
}

const categoryColors: Record<GalleryPhoto['category'], string> = {
  hotel: 'bg-emerald-50 text-emerald-700',
  restaurant: 'bg-amber-50 text-amber-700',
  bungalow: 'bg-blue-50 text-blue-700',
  plage: 'bg-cyan-50 text-cyan-700',
  evenement: 'bg-purple-50 text-purple-600',
}

export default function GalleryPage() {
  const { isDemoMode, demoGalleryPhotos, showDemoToast } = useDemoMode()
  const supabase = createClient()
  const [photos, setPhotos] = useState<GalleryPhoto[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [filterCategory, setFilterCategory] = useState<string>('all')

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState<GalleryPhoto['category']>('hotel')
  const [imageUrl, setImageUrl] = useState('')

  useEffect(() => {
    if (isDemoMode) {
      setPhotos(demoGalleryPhotos)
      setIsLoading(false)
      return
    }
    loadPhotos()
  }, [isDemoMode, demoGalleryPhotos])

  async function loadPhotos() {
    const { data } = await supabase
      .from('gallery_photos')
      .select('*')
      .order('created_at', { ascending: false })
    if (data) setPhotos(data as GalleryPhoto[])
    setIsLoading(false)
  }

  function resetForm() {
    setTitle(''); setDescription(''); setCategory('hotel'); setImageUrl(''); setShowForm(false)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (isDemoMode) {
      showDemoToast()
      resetForm()
      return
    }
    if (!imageUrl) return

    const { data } = await supabase
      .from('gallery_photos')
      .insert({ title, description, image_url: imageUrl, category })
      .select()
      .single()

    if (data) {
      setPhotos((prev) => [data as GalleryPhoto, ...prev])
      resetForm()
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Supprimer cette photo ?')) return
    if (isDemoMode) {
      showDemoToast()
      return
    }

    const photo = photos.find((p) => p.id === id)
    if (photo?.image_url) {
      const path = photo.image_url.split('/').pop()
      if (path) {
        await supabase.storage.from('gallery').remove([path])
      }
    }

    await supabase.from('gallery_photos').delete().eq('id', id)
    setPhotos((prev) => prev.filter((p) => p.id !== id))
  }

  const filtered = filterCategory === 'all' ? photos : photos.filter((p) => p.category === filterCategory)

  if (isLoading) return <Spinner text="Chargement de la galerie..." />

  return (
    <div className="space-y-6 animate-fadeIn">
      <PageHeader
        title="Galerie Photos"
        subtitle={`${photos.length} photo${photos.length > 1 ? 's' : ''} publiée${photos.length > 1 ? 's' : ''}`}
        action={
          <button onClick={() => { resetForm(); setShowForm(true); }}
            className="flex items-center gap-2 px-4 py-2.5 lg:px-5 lg:py-3 bg-slate-900 text-white rounded-xl text-sm font-semibold shadow-sm hover:bg-slate-800 hover:shadow-md hover:-translate-y-0.5 active:translate-y-0 transition-all"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Ajouter une photo
          </button>
        }
      />

      <div className="flex flex-wrap gap-2">
        <button onClick={() => setFilterCategory('all')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${filterCategory === 'all' ? 'bg-slate-900 text-white shadow-sm' : 'bg-white text-slate-500 border border-slate-200/70 hover:bg-slate-50'}`}
        >Tout ({photos.length})</button>
        {(Object.keys(categoryLabels) as GalleryPhoto['category'][]).map((cat) => (
          <button key={cat} onClick={() => setFilterCategory(cat)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${filterCategory === cat ? 'bg-slate-900 text-white shadow-sm' : 'bg-white text-slate-500 border border-slate-200/70 hover:bg-slate-50'}`}
          >{categoryLabels[cat]} ({photos.filter((p) => p.category === cat).length})</button>
        ))}
      </div>

      {showForm && (
        <div className="bg-white rounded-2xl border border-slate-200/70 p-5 sm:p-6 lg:p-7 shadow-sm animate-scaleIn">
          <h3 className="text-base sm:text-lg font-semibold text-slate-900 mb-5 sm:mb-6">Ajouter une photo</h3>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
            <div>
              <label htmlFor="gallery-title" className="admin-label">Titre</label>
              <input id="gallery-title" type="text" required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Ex: Vue aérienne du lodge" className="admin-input" />
            </div>
            <div>
              <label htmlFor="gallery-category" className="admin-label">Catégorie</label>
              <select id="gallery-category" value={category} onChange={(e) => setCategory(e.target.value as GalleryPhoto['category'])} className="admin-input">
                {(Object.keys(categoryLabels) as GalleryPhoto['category'][]).map((cat) => (
                  <option key={cat} value={cat}>{categoryLabels[cat]}</option>
                ))}
              </select>
            </div>
            <div className="md:col-span-2">
              <label htmlFor="gallery-desc" className="admin-label">Description</label>
              <textarea id="gallery-desc" rows={2} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Description optionnelle..." className="admin-input resize-none" />
            </div>
            <div className="md:col-span-2">
              <label className="admin-label">Photo</label>
              <ImageUpload onUpload={(url) => setImageUrl(url)} />
            </div>
            <div className="md:col-span-2 flex gap-3 justify-end">
              <button type="button" onClick={resetForm} className="px-5 py-2.5 text-sm font-medium text-slate-500 bg-slate-100 hover:bg-slate-200/70 rounded-xl transition-colors">Annuler</button>
              <button type="submit" disabled={!imageUrl} className="admin-btn-primary disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none disabled:hover:translate-y-0">
                Ajouter
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
        {filtered.map((photo) => (
          <div key={photo.id} className="bg-white rounded-2xl border border-slate-200/70 shadow-sm overflow-hidden hover:shadow-md hover:border-slate-300/60 transition-all duration-200 group">
            {photo.image_url ? (
              <div className="aspect-square overflow-hidden relative">
                <img src={photo.image_url} alt={photo.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => handleDelete(photo.id)}
                    className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-sm"
                  >
                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                    Supprimer
                  </button>
                </div>
              </div>
            ) : null}
            <div className="p-4">
              <div className="flex items-center justify-between mb-1">
                <h3 className="text-sm font-semibold text-slate-900 truncate">{photo.title}</h3>
              </div>
              <p className="text-xs text-slate-500 line-clamp-1 mb-2">{photo.description}</p>
              <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${categoryColors[photo.category]}`}>
                {categoryLabels[photo.category]}
              </span>
            </div>
          </div>
        ))}
      </div>

      {filtered.length === 0 && <EmptyState title="Aucune photo" description="Ajoutez des photos pour enrichir votre galerie." />}
    </div>
  )
}
