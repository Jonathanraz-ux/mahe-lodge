'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabaseClient'

export default function LodgesSection() {
  const [lodges, setLodges] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      const { data } = await supabase
        .from('bungalows')
        .select('*')
        .order('name')
      if (data) setLodges(data)
      setLoading(false)
    }
    load()

    const channel = supabase
      .channel('bungalows-realtime')
      .on('postgres_changes',
        { event: '*', schema: 'public', table: 'bungalows' },
        () => load()
      )
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [])

  if (loading) return null

  if (!lodges.length) return null

  return (
    <section id="lodges" className="section lodges" aria-labelledby="lodges-title">
      <div className="container">
        <div className="section-header reveal">
          <p className="section-suptitle">Nos hébergements</p>
          <h2 id="lodges-title" className="section-title">Les Lodges</h2>
          <p className="section-desc">Des espaces conçus pour allier confort moderne et authenticité naturelle.</p>
        </div>
        <div className="lodges-grid" id="lodgesGrid" role="list">
          {lodges.map((l, i) => (
            <article key={l.id} className={`lodge-card reveal reveal-delay-${(i % 3) + 1}`} role="listitem">
              <div className="lodge-card-image">
                <img src={l.image_url || '/images/1000430802.jpg'} alt={l.name} loading="lazy" />
                <div className="lodge-card-overlay"></div>
              </div>
              <div className="lodge-card-body">
                <h3 className="lodge-card-name">{l.name}</h3>
                <p className="lodge-card-capacity">{l.capacity ? `Jusqu'à ${l.capacity} personnes` : ''}</p>
                {l.features?.length > 0 && (
                  <div className="lodge-card-equipments">
                    {(Array.isArray(l.features) ? l.features : []).map(f => (
                      <span key={f} className="lodge-card-tag">{f}</span>
                    ))}
                  </div>
                )}
                <p className="lodge-card-price">{l.price_per_night ? `À partir de ${l.price_per_night} € / nuit` : ''}</p>
                <a href="#contact" className="btn btn-primary" data-subject={`Disponibilité ${l.name}`}>Demander disponibilité</a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
