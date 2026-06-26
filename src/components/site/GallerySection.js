'use client'

import { useEffect, useState, useCallback } from 'react'
import { supabase } from '@/lib/supabaseClient'

const CATEGORY_LABELS = {
  hotel: 'Hôtel',
  restaurant: 'Restaurant',
  bungalow: 'Bungalow',
  plage: 'Plage',
  evenement: 'Événement',
}

const FILTER_OPTIONS = [
  { key: 'all', label: 'Tout' },
  { key: 'lodge', label: 'Lodge' },
  { key: 'restaurant', label: 'Restaurant' },
  { key: 'nature', label: 'Nature' },
]

const FALLBACK_HEIGHTS = [280, 360, 320, 400, 260, 340, 380, 300]

export default function GallerySection() {
  const [photos, setPhotos] = useState([])
  const [filter, setFilter] = useState('all')
  const [lightboxOpen, setLightboxOpen] = useState(false)
  const [lightboxIndex, setLightboxIndex] = useState(0)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      const { data } = await supabase
        .from('gallery_photos')
        .select('*')
        .order('created_at', { ascending: false })
      if (data) setPhotos(data)
      setLoading(false)
    }
    load()

    const channel = supabase
      .channel('gallery-realtime')
      .on('postgres_changes',
        { event: '*', schema: 'public', table: 'gallery_photos' },
        () => load()
      )
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [])

  const filtered = filter === 'all'
    ? photos
    : photos.filter(p => {
        if (filter === 'lodge') return p.category === 'bungalow' || p.category === 'hotel'
        if (filter === 'nature') return p.category === 'plage' || p.category === 'evenement'
        return p.category === filter
      })

  const openLightbox = useCallback((index) => {
    setLightboxIndex(index)
    setLightboxOpen(true)
    document.body.style.overflow = 'hidden'
  }, [])

  const closeLightbox = useCallback(() => {
    setLightboxOpen(false)
    setLightboxIndex(0)
    document.body.style.overflow = ''
  }, [])

  const navigateLightbox = useCallback((dir) => {
    setLightboxIndex(prev => (prev + dir + filtered.length) % filtered.length)
  }, [filtered.length])

  useEffect(() => {
    if (!lightboxOpen) return
    function handleKey(e) {
      if (e.key === 'Escape') closeLightbox()
      if (e.key === 'ArrowLeft') navigateLightbox(-1)
      if (e.key === 'ArrowRight') navigateLightbox(1)
    }
    document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [lightboxOpen, closeLightbox, navigateLightbox])

  if (loading) return null

  if (!photos.length) return null

  const current = filtered[lightboxIndex]

  return (
    <>
      <section id="gallery" className="section gallery" aria-labelledby="gallery-title">
        <div className="container">
          <div className="section-header reveal">
            <p className="section-suptitle">Immortalisez</p>
            <h2 id="gallery-title" className="section-title">Galerie</h2>
            <p className="section-desc">Plongez en images dans l'univers de Mahé Lodge.</p>
          </div>
          <div className="gallery-filters reveal" id="galleryFilters" role="tablist" aria-label="Filtrer la galerie">
            {FILTER_OPTIONS.map(opt => (
              <button
                key={opt.key}
                className={`filter-btn ${filter === opt.key ? 'active' : ''}`}
                data-filter={opt.key}
                role="tab"
                aria-selected={filter === opt.key}
                onClick={() => setFilter(opt.key)}
              >
                {opt.label}
              </button>
            ))}
          </div>
          <div className="gallery-grid" id="galleryGrid" role="list">
            {filtered.map((p, i) => (
              <div
                key={p.id}
                className="gallery-item"
                data-category={p.category}
                role="button"
                tabIndex={0}
                onClick={() => openLightbox(i)}
                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openLightbox(i) } }}
              >
                <img
                  src={p.image_url || '/images/1000430801.jpg'}
                  alt={p.title || p.description || ''}
                  loading="lazy"
                  style={{ minHeight: `${FALLBACK_HEIGHTS[i % FALLBACK_HEIGHTS.length]}px`, objectFit: 'cover' }}
                />
                <div className="gallery-item-overlay">
                  <span className="gallery-item-label">{CATEGORY_LABELS[p.category] || p.category}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {lightboxOpen && current && (
        <div className="lightbox open" role="dialog" aria-modal="true" aria-label="Galerie agrandie">
          <div className="lightbox-overlay" onClick={closeLightbox}></div>
          <div className="lightbox-content">
            <button className="lightbox-close" onClick={closeLightbox} aria-label="Fermer la galerie">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
            </button>
            <button className="lightbox-nav lightbox-prev" onClick={() => navigateLightbox(-1)} aria-label="Image précédente">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}><polyline points="15,18 9,12 15,6" /></svg>
            </button>
            <button className="lightbox-nav lightbox-next" onClick={() => navigateLightbox(1)} aria-label="Image suivante">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}><polyline points="9,18 15,12 9,6" /></svg>
            </button>
            <figure className="lightbox-figure">
              <img className="lightbox-img" src={current.image_url || '/images/1000430801.jpg'} alt={current.title || current.description || ''} />
              <figcaption className="lightbox-caption">{current.title || current.description || ''}</figcaption>
            </figure>
          </div>
        </div>
      )}
    </>
  )
}
