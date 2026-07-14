'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { Room } from '@/lib/types'
import Spinner from '@/components/ui/Spinner'
import PageHeader from '@/components/ui/PageHeader'
import EmptyState from '@/components/ui/EmptyState'
import ImageUpload from '@/components/ui/ImageUpload'
import { useDemoMode } from '@/contexts/DemoContext'

export default function RoomsPage() {
  const { isDemoMode, demoRooms, showDemoToast } = useDemoMode()
  const supabase = createClient()
  const [rooms, setRooms] = useState<Room[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editingRoom, setEditingRoom] = useState<Room | null>(null)

  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [price, setPrice] = useState('')
  const [capacity, setCapacity] = useState('')
  const [amenities, setAmenities] = useState('')
  const [isAvailable, setIsAvailable] = useState(true)
  const [imageUrl, setImageUrl] = useState('')

  useEffect(() => {
    if (isDemoMode) {
      setRooms(demoRooms)
      setIsLoading(false)
      return
    }
    loadRooms()
  }, [isDemoMode, demoRooms])

  async function loadRooms() {
    const { data } = await supabase
      .from('rooms')
      .select('*')
      .order('created_at', { ascending: false })
    if (data) setRooms(data as Room[])
    setIsLoading(false)
  }

  function resetForm() {
    setName('')
    setDescription('')
    setPrice('')
    setCapacity('')
    setAmenities('')
    setIsAvailable(true)
    setImageUrl('')
    setEditingRoom(null)
    setShowForm(false)
  }

  function openEditForm(room: Room) {
    setEditingRoom(room)
    setName(room.name)
    setDescription(room.description)
    setPrice(String(room.price_per_night))
    setCapacity(String(room.capacity))
    setAmenities(room.amenities.join(', '))
    setIsAvailable(room.is_available)
    setImageUrl(room.image_url)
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
      amenities: amenities.split(',').map((a) => a.trim()).filter(Boolean),
    }

    if (editingRoom) {
      const { data } = await supabase
        .from('rooms')
        .update(payload)
        .eq('id', editingRoom.id)
        .select()
        .single()
      if (data) {
        setRooms((prev) => prev.map((r) => (r.id === editingRoom.id ? data as Room : r)))
      }
    } else {
      const { data } = await supabase
        .from('rooms')
        .insert(payload)
        .select()
        .single()
      if (data) {
        setRooms((prev) => [data as Room, ...prev])
      }
    }
    resetForm()
  }

  async function handleDelete(id: string) {
    if (!confirm('Supprimer cette chambre ?')) return
    if (isDemoMode) {
      showDemoToast()
      return
    }
    await supabase.from('rooms').delete().eq('id', id)
    setRooms((prev) => prev.filter((r) => r.id !== id))
  }

  async function toggleAvailability(id: string) {
    if (isDemoMode) {
      showDemoToast()
      return
    }
    const room = rooms.find((r) => r.id === id)
    if (!room) return
    const { data } = await supabase
      .from('rooms')
      .update({ is_available: !room.is_available })
      .eq('id', id)
      .select()
      .single()
    if (data) {
      setRooms((prev) => prev.map((r) => (r.id === id ? data as Room : r)))
    }
  }

  if (isLoading) return <Spinner text="Chargement des chambres..." />

  return (
    <div className="space-y-6 animate-fadeIn">
      <PageHeader
        title="Gestion des Chambres"
        subtitle={`${rooms.length} chambre${rooms.length > 1 ? 's' : ''} • ${rooms.filter((r) => r.is_available).length} disponible${rooms.filter((r) => r.is_available).length > 1 ? 's' : ''}`}
        action={
          <button
            onClick={() => { resetForm(); setShowForm(true); }}
            className="flex items-center gap-2 px-4 py-2.5 lg:px-5 lg:py-3 bg-slate-900 text-white rounded-xl text-sm font-semibold shadow-sm hover:bg-slate-800 hover:shadow-md hover:-translate-y-0.5 active:translate-y-0 transition-all"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Ajouter une chambre
          </button>
        }
      />

      {showForm && (
        <div className="bg-white rounded-2xl border border-slate-200/70 p-5 sm:p-6 lg:p-7 shadow-sm animate-scaleIn">
          <h3 className="text-base sm:text-lg font-semibold text-slate-900 mb-5 sm:mb-6">
            {editingRoom ? 'Modifier la chambre' : 'Nouvelle chambre'}
          </h3>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
            <div>
              <label htmlFor="room-name" className="admin-label">Nom</label>
              <input id="room-name" type="text" required value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex: Chambre Océan" className="admin-input" />
            </div>
            <div>
              <label htmlFor="room-price" className="admin-label">Prix / nuit (&euro;)</label>
              <input id="room-price" type="number" required min="0" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="150" className="admin-input" />
            </div>
            <div className="md:col-span-2">
              <label htmlFor="room-desc" className="admin-label">Description</label>
              <textarea id="room-desc" required rows={3} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Décrivez la chambre..." className="admin-input resize-none" />
            </div>
            <div>
              <label htmlFor="room-capacity" className="admin-label">Capacité (personnes)</label>
              <input id="room-capacity" type="number" required min="1" value={capacity} onChange={(e) => setCapacity(e.target.value)} placeholder="2" className="admin-input" />
            </div>
            <div>
              <label htmlFor="room-amenities" className="admin-label">Équipements (séparés par virgule)</label>
              <input id="room-amenities" type="text" value={amenities} onChange={(e) => setAmenities(e.target.value)} placeholder="WiFi, Climatisation, Minibar" className="admin-input" />
            </div>
            <div className="flex items-center gap-3">
              <input id="room-available" type="checkbox" checked={isAvailable} onChange={(e) => setIsAvailable(e.target.checked)} className="w-4 h-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500/20" />
              <label htmlFor="room-available" className="text-sm font-medium text-slate-700">Disponible</label>
            </div>
            <div className="md:col-span-2">
              <label className="admin-label">Image</label>
              <ImageUpload bucket="gallery" folder="rooms/" onUpload={(url) => setImageUrl(url)} currentImage={imageUrl} />
            </div>
            <div className="md:col-span-2 flex gap-3 justify-end">
              <button type="button" onClick={resetForm} className="px-5 py-2.5 text-sm font-medium text-slate-500 bg-slate-100 hover:bg-slate-200/70 rounded-xl transition-colors">Annuler</button>
              <button type="submit" className="admin-btn-primary">
                {editingRoom ? 'Enregistrer' : 'Ajouter'}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {rooms.map((room) => (
          <div key={room.id} className="bg-white rounded-2xl border border-slate-200/70 shadow-sm overflow-hidden hover:shadow-md hover:border-slate-300/60 transition-all duration-200 group">
            {room.image_url ? (
              <div className="h-40 overflow-hidden">
                <img src={room.image_url} alt={room.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
              </div>
            ) : (
              <div className="h-40 bg-gradient-to-br from-slate-100 to-slate-200/50 flex items-center justify-center">
                <svg className="w-16 h-16 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
              </div>
            )}
            <div className="p-5">
              <div className="flex items-start justify-between mb-2">
                <h3 className="text-sm font-semibold text-slate-900">{room.name}</h3>
                <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${room.is_available ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-600'}`}>
                  {room.is_available ? 'Disponible' : 'Indisponible'}
                </span>
              </div>
              <p className="text-xs text-slate-500 line-clamp-2 mb-3">{room.description}</p>
              <div className="flex items-center gap-4 text-xs text-slate-500 mb-3">
                <span className="flex items-center gap-1">{room.price_per_night}€/nuit</span>
                <span className="flex items-center gap-1">{room.capacity} pers.</span>
              </div>
              {room.amenities.length > 0 && (
                <div className="flex flex-wrap gap-1 mb-4">
                  {room.amenities.slice(0, 3).map((a) => (
                    <span key={a} className="text-[10px] px-2 py-0.5 bg-slate-100 text-slate-500 rounded-full font-medium">{a}</span>
                  ))}
                  {room.amenities.length > 3 && (
                    <span className="text-[10px] px-2 py-0.5 bg-slate-100 text-slate-400 rounded-full font-medium">+{room.amenities.length - 3}</span>
                  )}
                </div>
              )}
              <div className="flex items-center gap-2 pt-3 border-t border-slate-100">
                <button onClick={() => openEditForm(room)} className="flex-1 text-xs font-medium text-slate-500 hover:text-slate-800 bg-slate-100 hover:bg-slate-200/70 py-2 rounded-lg transition-colors text-center">Modifier</button>
                <button onClick={() => toggleAvailability(room.id)} className="flex-1 text-xs font-medium text-slate-500 hover:text-emerald-600 bg-slate-100 hover:bg-slate-200/70 py-2 rounded-lg transition-colors text-center">
                  {room.is_available ? 'Désactiver' : 'Activer'}
                </button>
                <button onClick={() => handleDelete(room.id)} className="text-xs font-medium text-red-500 hover:text-red-600 bg-red-50 hover:bg-red-100/70 py-2 px-3 rounded-lg transition-colors">
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {rooms.length === 0 && <EmptyState title="Aucune chambre" description="Commencez par ajouter une chambre." />}
    </div>
  )
}
