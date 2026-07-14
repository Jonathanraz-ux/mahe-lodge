'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { MenuItem } from '@/lib/types'
import Spinner from '@/components/ui/Spinner'
import PageHeader from '@/components/ui/PageHeader'
import { useDemoMode } from '@/contexts/DemoContext'

const categoryLabels: Record<MenuItem['category'], string> = {
  entree: '🥗 Entrée',
  plat: '🍽️ Plat',
  dessert: '🍰 Dessert',
  boisson: '🥤 Boisson',
  cocktail: '🍹 Cocktail',
}

const categoryColors: Record<MenuItem['category'], string> = {
  entree: 'bg-emerald-50 text-emerald-700',
  plat: 'bg-amber-50 text-amber-700',
  dessert: 'bg-rose-50 text-rose-600',
  boisson: 'bg-blue-50 text-blue-700',
  cocktail: 'bg-purple-50 text-purple-600',
}

export default function RestaurantPage() {
  const { isDemoMode, demoMenuItems, showDemoToast } = useDemoMode()
  const supabase = createClient()
  const [items, setItems] = useState<MenuItem[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null)
  const [filterCategory, setFilterCategory] = useState<string>('all')

  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [price, setPrice] = useState('')
  const [category, setCategory] = useState<MenuItem['category']>('plat')
  const [isAvailable, setIsAvailable] = useState(true)

  useEffect(() => {
    if (isDemoMode) {
      setItems(demoMenuItems)
      setIsLoading(false)
      return
    }
    loadItems()
  }, [isDemoMode, demoMenuItems])

  async function loadItems() {
    const { data } = await supabase
      .from('menu_items')
      .select('*')
      .order('created_at', { ascending: false })
    if (data) setItems(data as MenuItem[])
    setIsLoading(false)
  }

  function resetForm() {
    setName(''); setDescription(''); setPrice('')
    setCategory('plat'); setIsAvailable(true)
    setEditingItem(null); setShowForm(false)
  }

  function openEditForm(item: MenuItem) {
    setEditingItem(item); setName(item.name)
    setDescription(item.description); setPrice(String(item.price))
    setCategory(item.category); setIsAvailable(item.is_available)
    setShowForm(true)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (isDemoMode) {
      showDemoToast()
      resetForm()
      return
    }
    const payload = { name, description, price: Number(price), category, is_available: isAvailable, image_url: '' }

    if (editingItem) {
      const { data } = await supabase.from('menu_items').update(payload).eq('id', editingItem.id).select().single()
      if (data) setItems((prev) => prev.map((i) => (i.id === editingItem.id ? data as MenuItem : i)))
    } else {
      const { data } = await supabase.from('menu_items').insert(payload).select().single()
      if (data) setItems((prev) => [data as MenuItem, ...prev])
    }
    resetForm()
  }

  async function handleDelete(id: string) {
    if (!confirm('Supprimer cet élément du menu ?')) return
    if (isDemoMode) {
      showDemoToast()
      return
    }
    await supabase.from('menu_items').delete().eq('id', id)
    setItems((prev) => prev.filter((i) => i.id !== id))
  }

  async function toggleAvailability(id: string) {
    if (isDemoMode) {
      showDemoToast()
      return
    }
    const item = items.find((i) => i.id === id)
    if (!item) return
    const { data } = await supabase.from('menu_items').update({ is_available: !item.is_available }).eq('id', id).select().single()
    if (data) setItems((prev) => prev.map((i) => (i.id === id ? data as MenuItem : i)))
  }

  const filtered = filterCategory === 'all' ? items : items.filter((i) => i.category === filterCategory)

  if (isLoading) return <Spinner text="Chargement du menu..." />

  return (
    <div className="space-y-6 animate-fadeIn">
      <PageHeader
        title="Restaurant & Bar"
        subtitle={`${items.length} élément${items.length > 1 ? 's' : ''} au menu`}
        action={
          <button onClick={() => { resetForm(); setShowForm(true); }}
            className="flex items-center gap-2 px-4 py-2.5 lg:px-5 lg:py-3 bg-slate-900 text-white rounded-xl text-sm font-semibold shadow-sm hover:bg-slate-800 hover:shadow-md hover:-translate-y-0.5 active:translate-y-0 transition-all"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Ajouter au menu
          </button>
        }
      />

      <div className="flex flex-wrap gap-2">
        <button onClick={() => setFilterCategory('all')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${filterCategory === 'all' ? 'bg-slate-900 text-white shadow-sm' : 'bg-white text-slate-500 border border-slate-200/70 hover:bg-slate-50'}`}
        >Tout ({items.length})</button>
        {(Object.keys(categoryLabels) as MenuItem['category'][]).map((cat) => (
          <button key={cat} onClick={() => setFilterCategory(cat)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${filterCategory === cat ? 'bg-slate-900 text-white shadow-sm' : 'bg-white text-slate-500 border border-slate-200/70 hover:bg-slate-50'}`}
          >{categoryLabels[cat]} ({items.filter((i) => i.category === cat).length})</button>
        ))}
      </div>

      {showForm && (
        <div className="bg-white rounded-2xl border border-slate-200/70 p-5 sm:p-6 lg:p-7 shadow-sm animate-scaleIn">
          <h3 className="text-base sm:text-lg font-semibold text-slate-900 mb-5 sm:mb-6">{editingItem ? "Modifier l'élément" : 'Nouvel élément au menu'}</h3>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
            <div>
              <label htmlFor="menu-name" className="admin-label">Nom</label>
              <input id="menu-name" type="text" required value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex: Langouste Grillée" className="admin-input" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="menu-price" className="admin-label">Prix (&euro;)</label>
                <input id="menu-price" type="number" required min="0" step="0.01" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="25" className="admin-input" />
              </div>
              <div>
                <label htmlFor="menu-category" className="admin-label">Catégorie</label>
                <select id="menu-category" value={category} onChange={(e) => setCategory(e.target.value as MenuItem['category'])} className="admin-input">
                  {(Object.keys(categoryLabels) as MenuItem['category'][]).map((cat) => (
                    <option key={cat} value={cat}>{categoryLabels[cat]}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="md:col-span-2">
              <label htmlFor="menu-desc" className="admin-label">Description</label>
              <textarea id="menu-desc" required rows={3} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Décrivez le plat ou la boisson..." className="admin-input resize-none" />
            </div>
            <div className="flex items-center gap-3">
              <input id="menu-available" type="checkbox" checked={isAvailable} onChange={(e) => setIsAvailable(e.target.checked)} className="w-4 h-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500/20" />
              <label htmlFor="menu-available" className="text-sm font-medium text-slate-700">Disponible</label>
            </div>
            <div className="md:col-span-2 flex gap-3 justify-end">
              <button type="button" onClick={resetForm} className="px-5 py-2.5 text-sm font-medium text-slate-500 bg-slate-100 hover:bg-slate-200/70 rounded-xl transition-colors">Annuler</button>
              <button type="submit" className="admin-btn-primary">
                {editingItem ? 'Enregistrer' : 'Ajouter'}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-slate-200/70 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-100">
                <th className="text-left px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-400">Nom</th>
                <th className="text-left px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-400">Catégorie</th>
                <th className="text-left px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-400">Prix</th>
                <th className="text-left px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-400">Statut</th>
                <th className="text-right px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-400">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((item) => (
                <tr key={item.id} className="border-b border-slate-100/60 hover:bg-slate-50/50 transition-colors">
                  <td className="px-6 py-4">
                    <p className="text-sm font-semibold text-slate-900">{item.name}</p>
                    <p className="text-xs text-slate-500 line-clamp-1">{item.description}</p>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${categoryColors[item.category]}`}>{categoryLabels[item.category]}</span>
                  </td>
                  <td className="px-6 py-4"><span className="text-sm font-semibold text-slate-900">{item.price}€</span></td>
                  <td className="px-6 py-4">
                    <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${item.is_available ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-600'}`}>
                      {item.is_available ? 'Disponible' : 'Indisponible'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button onClick={() => openEditForm(item)} className="text-xs font-medium text-slate-500 hover:text-slate-800 bg-slate-100 hover:bg-slate-200/70 px-3 py-1.5 rounded-lg transition-colors">Modifier</button>
                      <button onClick={() => toggleAvailability(item.id)} className="text-xs font-medium text-slate-500 hover:text-emerald-600 bg-slate-100 hover:bg-slate-200/70 px-3 py-1.5 rounded-lg transition-colors">
                        {item.is_available ? 'Désactiver' : 'Activer'}
                      </button>
                      <button onClick={() => handleDelete(item.id)} className="text-xs font-medium text-red-500 hover:text-red-600 bg-red-50 hover:bg-red-100/70 p-1.5 rounded-lg transition-colors">
                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {filtered.length === 0 && (
          <div className="text-center py-12"><p className="text-sm text-slate-500">Aucun élément dans cette catégorie.</p></div>
        )}
      </div>
    </div>
  )
}
