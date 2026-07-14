'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { NewsItem } from '@/lib/types'
import Spinner from '@/components/ui/Spinner'
import PageHeader from '@/components/ui/PageHeader'
import EmptyState from '@/components/ui/EmptyState'
import { useDemoMode } from '@/contexts/DemoContext'

export default function NewsPage() {
  const { isDemoMode, demoNews, showDemoToast } = useDemoMode()
  const supabase = createClient()
  const [news, setNews] = useState<NewsItem[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editingItem, setEditingItem] = useState<NewsItem | null>(null)

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [imageUrl, setImageUrl] = useState('')

  useEffect(() => {
    if (isDemoMode) {
      setNews(demoNews)
      setIsLoading(false)
      return
    }
    loadNews()
  }, [isDemoMode, demoNews])

  async function loadNews() {
    const { data } = await supabase
      .from('site_content')
      .select('*')
      .order('created_at', { ascending: false })
    if (data) setNews(data as NewsItem[])
    setIsLoading(false)
  }

  function resetForm() {
    setTitle(''); setDescription(''); setImageUrl(''); setEditingItem(null); setShowForm(false)
  }

  function openEditForm(item: NewsItem) {
    setEditingItem(item); setTitle(item.title); setDescription(item.description); setImageUrl(item.image_url || ''); setShowForm(true)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (isDemoMode) {
      showDemoToast()
      resetForm()
      return
    }
    const payload = { title, description, image_url: imageUrl || 'https://images.unsplash.com/photo-1540553016722-983e48a2cd10?w=800&auto=format&fit=crop&q=60' }

    if (editingItem) {
      const { data } = await supabase.from('site_content').update(payload).eq('id', editingItem.id).select().single()
      if (data) {
        setNews((prev) => prev.map((n) => (n.id === editingItem.id ? data as NewsItem : n)))
      }
    } else {
      const { data } = await supabase.from('site_content').insert(payload).select().single()
      if (data) {
        setNews((prev) => [data as NewsItem, ...prev])
      }
    }
    resetForm()
  }

  async function handleDelete(id: string) {
    if (!confirm('Supprimer cette actualité ?')) return
    if (isDemoMode) {
      showDemoToast()
      return
    }
    await supabase.from('site_content').delete().eq('id', id)
    setNews((prev) => prev.filter((n) => n.id !== id))
  }

  if (isLoading) return <Spinner text="Chargement des actualités..." />

  return (
    <div className="space-y-6 animate-fadeIn">
      <PageHeader
        title="Gestion des Actualités"
        subtitle={`${news.length} actualité${news.length > 1 ? 's' : ''} publiée${news.length > 1 ? 's' : ''}`}
        action={
          <button onClick={() => { resetForm(); setShowForm(true); }}
            className="flex items-center gap-2 px-4 py-2.5 lg:px-5 lg:py-3 bg-slate-900 text-white rounded-xl text-sm font-semibold shadow-sm hover:bg-slate-800 hover:shadow-md hover:-translate-y-0.5 active:translate-y-0 transition-all"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Créer une actualité
          </button>
        }
      />

      {showForm && (
        <div className="bg-white rounded-2xl border border-slate-200/70 p-5 sm:p-6 lg:p-7 shadow-sm animate-scaleIn">
          <h3 className="text-base sm:text-lg font-semibold text-slate-900 mb-5 sm:mb-6">
            {editingItem ? "Modifier l'actualité" : 'Nouvelle actualité'}
          </h3>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
            <div className="md:col-span-2">
              <label htmlFor="news-title" className="admin-label">Titre</label>
              <input id="news-title" type="text" required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Ex: Soirée Langouste ce Samedi !" className="admin-input" />
            </div>
            <div className="md:col-span-2">
              <label htmlFor="news-image" className="admin-label">URL de l'image</label>
              <input id="news-image" type="text" value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} placeholder="https://images.unsplash.com/..." className="admin-input" />
            </div>
            <div className="md:col-span-2">
              <label htmlFor="news-desc" className="admin-label">Description / Contenu</label>
              <textarea id="news-desc" required rows={4} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Détaillez l'actualité ou l'événement..." className="admin-input resize-none" />
            </div>
            <div className="md:col-span-2 flex gap-3 justify-end">
              <button type="button" onClick={resetForm} className="px-5 py-2.5 text-sm font-medium text-slate-500 bg-slate-100 hover:bg-slate-200/70 rounded-xl transition-colors">Annuler</button>
              <button type="submit" className="admin-btn-primary">
                {editingItem ? 'Enregistrer' : 'Publier'}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {news.map((item) => (
          <div key={item.id} className="bg-white rounded-2xl border border-slate-200/70 shadow-sm overflow-hidden hover:shadow-md hover:border-slate-300/60 transition-all duration-200 group flex flex-col justify-between">
            <div>
              <div className="h-44 bg-slate-100 relative overflow-hidden">
                <img src={item.image_url} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
              </div>
              <div className="p-5 space-y-2">
                <h3 className="text-sm font-semibold text-slate-900 line-clamp-1">{item.title}</h3>
                <p className="text-xs text-slate-500 line-clamp-3 leading-relaxed">{item.description}</p>
                <p className="text-[10px] font-medium text-slate-400">
                  Publié le : {new Date(item.created_at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}
                </p>
              </div>
            </div>
            <div className="px-5 pb-5 pt-3 border-t border-slate-100 flex items-center gap-2">
              <button onClick={() => openEditForm(item)} className="flex-1 text-xs font-medium text-slate-500 hover:text-slate-800 bg-slate-100 hover:bg-slate-200/70 py-2 rounded-lg transition-colors text-center">Modifier</button>
              <button onClick={() => handleDelete(item.id)} className="text-xs font-medium text-red-500 hover:text-red-600 bg-red-50 hover:bg-red-100/70 py-2 px-3 rounded-lg transition-colors">
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
              </button>
            </div>
          </div>
        ))}
      </div>

      {news.length === 0 && <EmptyState title="Aucune actualité" description="Créez votre première actualité pour le site public." />}
    </div>
  )
}
