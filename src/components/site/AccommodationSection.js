'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabaseClient'

export default function AccommodationSection() {
  const [rooms, setRooms] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      const { data } = await supabase
        .from('rooms')
        .select('*')
        .order('name')
      if (data) setRooms(data)
      setLoading(false)
    }
    load()

    const channel = supabase
      .channel('rooms-realtime')
      .on('postgres_changes',
        { event: '*', schema: 'public', table: 'rooms' },
        () => load()
      )
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [])

  if (loading) return null

  if (!rooms.length) return null

  return (
    <section id="hebergement" className="section hebergement" aria-labelledby="hebergement-title">
      <div className="container">
        <div className="section-header reveal">
          <p className="section-suptitle">Nos chambres</p>
          <h2 id="hebergement-title" className="section-title">Hébergement</h2>
          <p className="section-desc">Choisissez parmi nos chambres au rez-de-chaussée, à l'étage ou notre bungalow indépendant.</p>
        </div>
        <div className="hebergement-grid" id="hebergementGrid" role="list">
          {rooms.map((r, i) => (
            <article key={r.id} className={`accommodation-card reveal reveal-delay-${(i % 3) + 1}`} role="listitem">
              <div className="accommodation-card-image">
                <img src={r.image_url || '/images/1000430802.jpg'} alt={r.name} loading="lazy" />
                <div className="accommodation-card-overlay"></div>
              </div>
              <div className="accommodation-card-body">
                <h3 className="accommodation-card-name">{r.name}</h3>
                <p className="accommodation-card-details">{r.description || ''}</p>
                <p className="accommodation-card-price">{r.price_per_night ? `${r.price_per_night} € / nuit` : ''}</p>
                <a href="#contact" className="btn btn-primary" data-subject={`Disponibilité ${r.name}`}>Réserver</a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
