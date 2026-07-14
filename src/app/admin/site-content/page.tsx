'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import Spinner from '@/components/ui/Spinner'
import ImageUpload from '@/components/ui/ImageUpload'
import { useDemoMode } from '@/contexts/DemoContext'

export default function SiteContentPage() {
  const { isDemoMode, demoSiteMedia, showDemoToast } = useDemoMode()
  const supabase = createClient()
  const [isLoading, setIsLoading] = useState(true)
  const [restaurantImage, setRestaurantImage] = useState('')
  const [wellnessImage, setWellnessImage] = useState('')

  useEffect(() => {
    if (isDemoMode) {
      const restaurant = demoSiteMedia.find((m) => m.section === 'Restaurant')
      const wellness = demoSiteMedia.find((m) => m.section === 'Bien-être')
      if (restaurant) setRestaurantImage(restaurant.image_url || '')
      if (wellness) setWellnessImage(wellness.image_url || '')
      setIsLoading(false)
      return
    }
    loadMedia()
  }, [isDemoMode, demoSiteMedia])

  async function loadMedia() {
    const { data } = await supabase
      .from('site_media')
      .select('section, image_url')

    if (data) {
      const restaurant = data.find((m) => m.section === 'Restaurant')
      const wellness = data.find((m) => m.section === 'Bien-être')
      if (restaurant) setRestaurantImage(restaurant.image_url || '')
      if (wellness) setWellnessImage(wellness.image_url || '')
    }
    setIsLoading(false)
  }

  async function handleAutoUpload(imageUrl: string, sectionName: string) {
    if (isDemoMode) {
      showDemoToast()
      return
    }
    const { error } = await supabase
      .from('site_media')
      .upsert({ section: sectionName, image_url: imageUrl }, { onConflict: 'section' })

    if (error) { console.error('Erreur lors de l\'enregistrement :', error); return }

    if (sectionName === 'Restaurant') setRestaurantImage(imageUrl)
    else if (sectionName === 'Bien-être') setWellnessImage(imageUrl)
  }

  if (isLoading) return <Spinner text="Chargement du contenu du site..." />

  return (
    <div className="space-y-6 animate-fadeIn">
      <p className="text-sm text-slate-500">Déposez une image pour chaque section — l'enregistrement est automatique.</p>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200/70 p-5 sm:p-6 lg:p-7 shadow-sm">
          <h3 className="text-base sm:text-lg font-semibold text-slate-900 mb-1">Restaurant</h3>
          <p className="text-sm text-slate-500 mb-5">Image d'illustration de la section Restaurant &amp; Bar</p>
          <ImageUpload
            bucket="site_media"
            folder="site/"
            onUpload={(url) => handleAutoUpload(url, 'Restaurant')}
            currentImage={restaurantImage}
          />
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/70 p-5 sm:p-6 lg:p-7 shadow-sm">
          <h3 className="text-base sm:text-lg font-semibold text-slate-900 mb-1">Bien-être</h3>
          <p className="text-sm text-slate-500 mb-5">Image d'illustration de la section Massage &amp; Bien-être</p>
          <ImageUpload
            bucket="site_media"
            folder="site/"
            onUpload={(url) => handleAutoUpload(url, 'Bien-être')}
            currentImage={wellnessImage}
          />
        </div>
      </div>
    </div>
  )
}
