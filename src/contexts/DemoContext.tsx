'use client'

import { createContext, useContext, useState, useCallback } from 'react'
import type { Room, Bungalow, MenuItem, GalleryPhoto, NewsItem, ContactInfo } from '@/lib/types'
import {
  demoRooms,
  demoBungalows,
  demoMenuItems,
  demoGalleryPhotos,
  demoNews,
  demoContactInfo,
  demoSiteMedia,
} from '@/data/demo-data'

interface SiteMediaItem {
  section: string
  image_url: string
}

interface DemoContextValue {
  isDemoMode: boolean
  demoRooms: Room[]
  demoBungalows: Bungalow[]
  demoMenuItems: MenuItem[]
  demoGalleryPhotos: GalleryPhoto[]
  demoNews: NewsItem[]
  demoContactInfo: ContactInfo
  demoSiteMedia: SiteMediaItem[]
  showDemoToast: (action?: string) => void
  toastState: { message: string; type: 'success' | 'info' } | null
  clearToast: () => void
}

const DemoContext = createContext<DemoContextValue | null>(null)

export function DemoProvider({ children }: { children: React.ReactNode }) {
  const [toastState, setToastState] = useState<{ message: string; type: 'success' | 'info' } | null>(null)

  const clearToast = useCallback(() => setToastState(null), [])

  const showDemoToast = useCallback((action?: string) => {
    const message = action
      ? `${action} — Cette fonctionnalité est disponible dans la version complète.`
      : 'Action simulée avec succès. Aucune donnée réelle n\'a été modifiée.'
    setToastState({ message, type: 'info' })
  }, [])

  return (
    <DemoContext.Provider
      value={{
        isDemoMode: true,
        demoRooms,
        demoBungalows,
        demoMenuItems,
        demoGalleryPhotos,
        demoNews,
        demoContactInfo,
        demoSiteMedia,
        showDemoToast,
        toastState,
        clearToast,
      }}
    >
      {children}
    </DemoContext.Provider>
  )
}

export function useDemoMode(): DemoContextValue {
  const ctx = useContext(DemoContext)
  if (ctx) return ctx
  return {
    isDemoMode: false,
    demoRooms: [],
    demoBungalows: [],
    demoMenuItems: [],
    demoGalleryPhotos: [],
    demoNews: [],
    demoContactInfo: null as unknown as ContactInfo,
    demoSiteMedia: [],
    showDemoToast: () => {},
    toastState: null,
    clearToast: () => {},
  }
}
