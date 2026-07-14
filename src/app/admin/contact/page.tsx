'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { ContactInfo } from '@/lib/types'
import Spinner from '@/components/ui/Spinner'
import Toast from '@/components/ui/Toast'
import { useDemoMode } from '@/contexts/DemoContext'

export default function ContactPage() {
  const { isDemoMode, demoContactInfo, showDemoToast } = useDemoMode()
  const supabase = createClient()
  const [contact, setContact] = useState<ContactInfo | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null)

  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [address, setAddress] = useState('')
  const [facebook, setFacebook] = useState('')
  const [instagram, setInstagram] = useState('')
  const [whatsapp, setWhatsapp] = useState('')
  const [openingHours, setOpeningHours] = useState('')
  const [mapUrl, setMapUrl] = useState('')

  useEffect(() => {
    if (isDemoMode) {
      setContact(demoContactInfo)
      setPhone(demoContactInfo.phone)
      setEmail(demoContactInfo.email)
      setAddress(demoContactInfo.address)
      setFacebook(demoContactInfo.facebook_url || '')
      setInstagram(demoContactInfo.instagram_url || '')
      setWhatsapp(demoContactInfo.whatsapp || '')
      setOpeningHours(demoContactInfo.opening_hours)
      setMapUrl(demoContactInfo.map_embed_url || '')
      setIsLoading(false)
      return
    }
    loadContact()
  }, [isDemoMode, demoContactInfo])

  async function loadContact() {
    const { data } = await supabase.from('contact_info').select('*').limit(1).single()
    if (data) {
      setContact(data as ContactInfo)
      setPhone(data.phone); setEmail(data.email); setAddress(data.address)
      setFacebook(data.facebook_url || ''); setInstagram(data.instagram_url || '')
      setWhatsapp(data.whatsapp || ''); setOpeningHours(data.opening_hours)
      setMapUrl(data.map_embed_url || '')
    }
    setIsLoading(false)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (isDemoMode) {
      showDemoToast()
      return
    }
    if (!contact) return
    setIsSaving(true)

    const payload = {
      phone, email, address, facebook_url: facebook, instagram_url: instagram,
      whatsapp, opening_hours: openingHours, map_embed_url: mapUrl, updated_at: new Date().toISOString(),
    }

    const { data, error } = await supabase
      .from('contact_info')
      .update(payload)
      .eq('id', contact.id)
      .select()
      .single()

    if (error) {
      setToast({ message: "Erreur lors de l'enregistrement.", type: 'error' })
    } else if (data) {
      setContact(data as ContactInfo)
      setToast({ message: 'Informations enregistrées avec succès !', type: 'success' })
    }
    setIsSaving(false)
  }

  if (isLoading) return <Spinner text="Chargement des informations..." />

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fadeIn">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      <div>
        <h2 className="text-xl sm:text-2xl font-semibold text-slate-900 tracking-tight">Contact & Infos Établissement</h2>
        <p className="text-sm text-slate-500 mt-1">
          Gérez les coordonnées publiques, horaires et liens sociaux de Mahé Lodge
        </p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white border border-slate-200/70 rounded-2xl shadow-sm overflow-hidden">
        <div className="p-5 sm:p-6 lg:p-7 space-y-6 sm:space-y-7">
          <div>
            <h3 className="text-sm font-semibold text-slate-900 border-b border-slate-100 pb-2 mb-4">Informations Principales</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
              <div>
                <label htmlFor="contact-phone" className="admin-label">Téléphone</label>
                <input id="contact-phone" type="text" required value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+261 32 95 818 91" className="admin-input" />
              </div>
              <div>
                <label htmlFor="contact-email" className="admin-label">Email public</label>
                <input id="contact-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="contact@mahelodge.mg" className="admin-input" />
              </div>
              <div className="md:col-span-2">
                <label htmlFor="contact-address" className="admin-label">Adresse physique</label>
                <input id="contact-address" type="text" required value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Anosy Be, route de la cascade" className="admin-input" />
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-900 border-b border-slate-100 pb-2 mb-4">Fonctionnement</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
              <div>
                <label htmlFor="contact-hours" className="admin-label">Horaires d'ouverture</label>
                <input id="contact-hours" type="text" required value={openingHours} onChange={(e) => setOpeningHours(e.target.value)} placeholder="Lundi - Dimanche : 7h00 - 23h00" className="admin-input" />
              </div>
              <div>
                <label htmlFor="contact-map" className="admin-label">Lien Google Maps Embed</label>
                <input id="contact-map" type="text" value={mapUrl} onChange={(e) => setMapUrl(e.target.value)} placeholder="https://google.com/maps/embed/..." className="admin-input" />
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-900 border-b border-slate-100 pb-2 mb-4">Réseaux Sociaux & Messageries</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
              <div>
                <label htmlFor="contact-whatsapp" className="admin-label">WhatsApp</label>
                <input id="contact-whatsapp" type="text" value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} placeholder="261329581891" className="admin-input" />
              </div>
              <div>
                <label htmlFor="contact-facebook" className="admin-label">Lien Facebook</label>
                <input id="contact-facebook" type="text" value={facebook} onChange={(e) => setFacebook(e.target.value)} placeholder="https://facebook.com/page" className="admin-input" />
              </div>
              <div>
                <label htmlFor="contact-instagram" className="admin-label">Lien Instagram</label>
                <input id="contact-instagram" type="text" value={instagram} onChange={(e) => setInstagram(e.target.value)} placeholder="https://instagram.com/compte" className="admin-input" />
              </div>
            </div>
          </div>
        </div>

        <div className="bg-slate-50/50 border-t border-slate-200/50 px-5 sm:px-6 lg:px-7 py-4 flex justify-end">
          <button type="submit" disabled={isSaving}
            className={`admin-btn-primary ${
              isSaving ? 'opacity-50 cursor-not-allowed shadow-none hover:translate-y-0' : ''
            }`}
          >
            {isSaving ? (
              <>
                <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                Enregistrement...
              </>
            ) : (
              <>
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                Enregistrer les modifications
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  )
}
