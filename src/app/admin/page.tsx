'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import Spinner from '@/components/ui/Spinner'
import { useDemoMode } from '@/contexts/DemoContext'

interface StatCard {
  label: string
  value: number
  sublabel: string
  icon: React.ReactNode
  color: string
  bgColor: string
}

export default function DashboardPage() {
  const { isDemoMode, demoRooms, demoBungalows, demoMenuItems, demoGalleryPhotos } = useDemoMode()
  const [stats, setStats] = useState<StatCard[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (isDemoMode) {
      const availableRooms = demoRooms.filter((r) => r.is_available).length
      const availableBungalows = demoBungalows.filter((b) => b.is_available).length
      const availableMenu = demoMenuItems.filter((m) => m.is_available).length
      setStats([
        {
          label: 'Chambres',
          value: demoRooms.length,
          sublabel: `${availableRooms} disponible${availableRooms > 1 ? 's' : ''}`,
          icon: (
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
            </svg>
          ),
          color: 'text-blue-600',
          bgColor: 'bg-blue-50',
        },
        {
          label: 'Bungalows',
          value: demoBungalows.length,
          sublabel: `${availableBungalows} disponible${availableBungalows > 1 ? 's' : ''}`,
          icon: (
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M3 12l9-9 9 9M5 10v10a1 1 0 001 1h4a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1h4a1 1 0 001-1V10" />
            </svg>
          ),
          color: 'text-emerald-600',
          bgColor: 'bg-emerald-50',
        },
        {
          label: 'Menu Restaurant',
          value: demoMenuItems.length,
          sublabel: `${availableMenu} plat${availableMenu > 1 ? 's' : ''} disponible${availableMenu > 1 ? 's' : ''}`,
          icon: (
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25" />
            </svg>
          ),
          color: 'text-orange-600',
          bgColor: 'bg-orange-50',
        },
        {
          label: 'Photos Galerie',
          value: demoGalleryPhotos.length,
          sublabel: 'photos publiées',
          icon: (
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          ),
          color: 'text-purple-600',
          bgColor: 'bg-purple-50',
        },
      ])
      setIsLoading(false)
      return
    }

    async function loadStats() {
      const supabase = createClient()

      try {
        const [roomsRes, bungalowsRes, menuRes, photosRes] = await Promise.all([
          supabase.from('rooms').select('id, is_available'),
          supabase.from('bungalows').select('id, is_available'),
          supabase.from('menu_items').select('id, is_available'),
          supabase.from('gallery_photos').select('id'),
        ])

        const rooms = roomsRes.data || []
        const bungalows = bungalowsRes.data || []
        const menuItems = menuRes.data || []
        const photos = photosRes.data || []

        const availableRooms = rooms.filter((r) => r.is_available).length
        const availableBungalows = bungalows.filter((b) => b.is_available).length
        const availableMenu = menuItems.filter((m) => m.is_available).length

        setStats([
          {
            label: 'Chambres',
            value: rooms.length,
            sublabel: `${availableRooms} disponible${availableRooms > 1 ? 's' : ''}`,
            icon: (
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
              </svg>
            ),
            color: 'text-blue-600',
            bgColor: 'bg-blue-50',
          },
          {
            label: 'Bungalows',
            value: bungalows.length,
            sublabel: `${availableBungalows} disponible${availableBungalows > 1 ? 's' : ''}`,
            icon: (
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M3 12l9-9 9 9M5 10v10a1 1 0 001 1h4a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1h4a1 1 0 001-1V10" />
              </svg>
            ),
            color: 'text-emerald-600',
            bgColor: 'bg-emerald-50',
          },
          {
            label: 'Menu Restaurant',
            value: menuItems.length,
            sublabel: `${availableMenu} plat${availableMenu > 1 ? 's' : ''} disponible${availableMenu > 1 ? 's' : ''}`,
            icon: (
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25" />
              </svg>
            ),
            color: 'text-orange-600',
            bgColor: 'bg-orange-50',
          },
          {
            label: 'Photos Galerie',
            value: photos.length,
            sublabel: 'photos publiées',
            icon: (
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            ),
            color: 'text-purple-600',
            bgColor: 'bg-purple-50',
          },
        ])
      } catch (err) {
        console.error('Failed to load dashboard stats', err)
      } finally {
        setIsLoading(false)
      }
    }
    loadStats()
  }, [isDemoMode, demoRooms, demoBungalows, demoMenuItems, demoGalleryPhotos])

  if (isLoading) return <Spinner text="Chargement du tableau de bord..." />

  return (
    <div className="flex flex-col gap-6 animate-fadeIn">
      {/* Banner */}
      <div className="w-full bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 rounded-2xl p-7 text-white relative overflow-hidden border border-slate-700/50 shadow-sm banner-glare banner-pattern">
        <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-500/8 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-emerald-500/5 rounded-full translate-y-1/2 -translate-x-1/2 blur-3xl" />
        <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
          <div className="animate-fadeInUp" style={{ animationDelay: '0ms' }}>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-semibold tracking-wider uppercase bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 mb-3">
              Tableau de bord
            </span>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-white leading-tight drop-shadow-sm">
              Bienvenue sur votre Dashboard
            </h2>
            <p className="text-slate-400 mt-1.5 text-xs sm:text-sm leading-relaxed max-w-xl font-light">
              Gérez votre hôtel, restaurant et bungalows depuis un seul endroit.
            </p>
          </div>
          <div className="text-left sm:text-right animate-fadeInUp shrink-0" style={{ animationDelay: '100ms' }}>
            <p className="text-slate-400 text-[10px] font-semibold uppercase tracking-wider mb-1">
              Date du jour
            </p>
            <p className="text-white drop-shadow-sm text-sm font-semibold">
              {new Date().toLocaleDateString('fr-FR', {
                weekday: 'long',
                day: 'numeric',
                month: 'long',
                year: 'numeric',
              })}
            </p>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        {stats.map((stat, index) => (
          <div
            key={stat.label}
            className="bg-white rounded-2xl border border-slate-200/70 shadow-sm p-6 hover:shadow-md hover:border-slate-300/60 hover:-translate-y-0.5 transition-all duration-200 animate-fadeInUp"
            style={{ animationDelay: `${100 + index * 50}ms` }}
          >
            <div className="flex items-center justify-between mb-3">
              <span className={`w-11 h-11 rounded-xl flex items-center justify-center ${stat.bgColor}`}>
                <span className={stat.color}>{stat.icon}</span>
              </span>
              <span className="text-3xl font-semibold text-slate-900 tracking-tight tabular-nums">
                {stat.value === 0 && !isLoading ? <span className="text-slate-400">—</span> : stat.value}
              </span>
            </div>
            <p className="text-sm font-semibold text-slate-800">{stat.label}</p>
            <p className="text-xs text-slate-400 mt-0.5">{stat.sublabel}</p>
          </div>
        ))}
      </div>

      {/* Bottom sections */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Quick actions */}
        <div className="bg-white rounded-2xl border border-slate-200/70 shadow-sm p-6 animate-fadeInUp flex flex-col" style={{ animationDelay: '250ms' }}>
          <h3 className="text-sm font-semibold text-slate-900 mb-5 flex items-center gap-2.5 flex-shrink-0">
            <div className="w-8 h-8 rounded-lg bg-slate-100/70 border border-slate-200/50 flex items-center justify-center">
              <svg className="w-4 h-4 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <span>Actions rapides</span>
          </h3>
          <div className="grid grid-cols-2 gap-3 flex-1">
            {[
              { label: 'Ajouter une chambre', href: '/admin/rooms', icon: 'M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4' },
              { label: 'Ajouter un bungalow', href: '/admin/bungalows', icon: 'M3 12l9-9 9 9M5 10v10a1 1 0 001 1h4a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1h4a1 1 0 001-1V10' },
              { label: 'Ajouter un plat', href: '/admin/restaurant', icon: 'M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 006 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25' },
              { label: 'Ajouter une photo', href: '/admin/gallery', icon: 'M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z' },
              { label: 'Modifier le contact', href: '/admin/contact', icon: 'M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z' },
              { label: 'Voir les stats', href: '/admin', icon: 'M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z' },
            ].map((action, index) => (
              <a
                key={action.label}
                href={action.href}
                className="group bg-white hover:bg-slate-50 border border-slate-200/60 text-slate-700 rounded-xl py-4 px-4 text-center text-xs sm:text-sm font-medium transition-all duration-200 flex flex-col items-center gap-2.5 hover:border-slate-300/80 shadow-sm hover:shadow-md hover:-translate-y-0.5 animate-fadeInUp"
                style={{ animationDelay: `${300 + index * 40}ms` }}
              >
                <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-slate-100/70 border border-slate-200/50 text-slate-500 group-hover:bg-emerald-50 group-hover:border-emerald-200/50 group-hover:text-emerald-600 transition-all duration-200">
                  <svg className="w-4.5 h-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d={action.icon} />
                  </svg>
                </div>
                {action.label}
              </a>
            ))}
          </div>
        </div>

        {/* System info */}
        <div className="bg-white rounded-2xl border border-slate-200/70 shadow-sm p-6 animate-fadeInUp flex flex-col" style={{ animationDelay: '300ms' }}>
          <h3 className="text-sm font-semibold text-slate-900 mb-5 flex items-center gap-2.5 flex-shrink-0">
            <div className="w-8 h-8 rounded-lg bg-slate-100/70 border border-slate-200/50 flex items-center justify-center">
              <svg className="w-4 h-4 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z" />
              </svg>
            </div>
            <span>Informations Système</span>
          </h3>
          <div className="grid grid-cols-2 gap-4 flex-1">
            {[
              { label: 'Base de données', value: 'Supabase' },
              { label: 'Authentification', value: 'Supabase Auth' },
              { label: 'Stockage', value: 'Supabase Storage', span: true },
            ].map((item, i) => (
              <div key={item.label} className={`bg-slate-50/70 border border-slate-100/60 rounded-xl p-5 animate-fadeInUp ${item.span ? 'col-span-2' : ''}`} style={{ animationDelay: `${350 + i * 50}ms` }}>
                <p className="text-xs text-slate-400 font-medium mb-3.5">{item.label}</p>
                <div className="flex items-center gap-2.5">
                  <span className="relative flex w-2 h-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex rounded-full w-2 h-2 bg-emerald-500" />
                  </span>
                  <span className="text-sm font-semibold text-slate-800">{item.value}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
