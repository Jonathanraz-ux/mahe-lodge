'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabaseClient'

export default function NewsSection() {
  const [contents, setContents] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      try {
        setLoading(true)
        const { data, error } = await supabase
          .from('site_content')
          .select('*')
          .order('created_at', { ascending: false })
        if (error) {
          console.error('Supabase error:', JSON.stringify(error))
          throw error
        }
        setContents(data || [])
      } catch (err) {
        console.error('Erreur Supabase site_content:', err)
      } finally {
        setLoading(false)
      }
    }
    load()

    const channel = supabase
      .channel('site-content-realtime')
      .on('postgres_changes',
        { event: '*', schema: 'public', table: 'site_content' },
        () => load()
      )
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [])

  return (
    <section id="annonces" className="section bg-white" aria-labelledby="annonces-title">
      <div className="container">
        <div className="section-header">
          <p className="section-suptitle">Actualités & Découvertes</p>
          <h2 id="annonces-title" className="section-title" style={{ color: '#1a3c2a' }}>Nouveautés du Lodge</h2>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-12 space-y-3">
            <div className="w-8 h-8 border-4 border-[#1a3c2a] border-t-transparent rounded-full animate-spin"></div>
            <p className="text-sm text-gray-500 font-medium">Chargement des actualités...</p>
          </div>
        ) : contents.length === 0 ? (
          <div className="text-center py-12 text-gray-500 text-sm">
            Aucune actualité disponible pour le moment.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {contents.map((item) => (
              <article key={item.id} className="bg-white rounded-2xl overflow-hidden border border-gray-100 shadow-sm hover:shadow-md hover:border-gray-200 transition duration-300 flex flex-col">
                <div className="aspect-video relative overflow-hidden bg-gray-50">
                  <img src={item.image_url || '/images/1000430803.jpg'} alt={item.title} className="w-full h-full object-cover hover:scale-105 transition duration-500" loading="lazy" />
                </div>
                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="text-xl font-bold text-[#1a3c2a] mb-2 leading-snug">{item.title}</h3>
                    <p className="text-sm text-gray-600 leading-relaxed line-clamp-3 mb-4">{item.description}</p>
                  </div>
                  <span className="text-[10px] text-gray-400 font-medium">
                    Publié le {new Date(item.created_at).toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' })}
                  </span>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
