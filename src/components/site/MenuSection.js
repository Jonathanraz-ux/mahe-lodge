'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabaseClient'

const CATEGORY_LABELS = {
  entree: 'Entrées',
  plat: 'Plats',
  dessert: 'Desserts',
  boisson: 'Boissons',
  cocktail: 'Cocktails',
}

export default function MenuSection() {
  const [menuItems, setMenuItems] = useState([])
  const [openCategories, setOpenCategories] = useState({})
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      const { data } = await supabase
        .from('menu_items')
        .select('*')
        .order('category')
        .order('name')
      if (data) setMenuItems(data)
      setLoading(false)
    }
    load()

    const channel = supabase
      .channel('menu-items-realtime')
      .on('postgres_changes',
        { event: '*', schema: 'public', table: 'menu_items' },
        () => load()
      )
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [])

  const grouped = menuItems.reduce((acc, item) => {
    const cat = item.category || 'autres'
    if (!acc[cat]) acc[cat] = []
    acc[cat].push(item)
    return acc
  }, {})

  const categoryOrder = ['entree', 'plat', 'dessert', 'boisson', 'cocktail']

  function toggleCategory(cat) {
    setOpenCategories(prev => ({ ...prev, [cat]: !prev[cat] }))
  }

  if (loading) return null

  if (!menuItems.length) return null

  return (
    <div className="menu-section reveal">
      <h3 className="menu-title">Notre Carte</h3>
      <div className="menu-accordions" id="menuAccordions">
        {categoryOrder.map(catKey => {
          const items = grouped[catKey]
          if (!items?.length) return null
          const isOpen = openCategories[catKey]
          return (
            <div key={catKey} className={`menu-category ${isOpen ? 'open' : ''}`}>
              <button
                className="menu-category-header"
                aria-expanded={isOpen}
                onClick={() => toggleCategory(catKey)}
              >
                <span>{CATEGORY_LABELS[catKey] || catKey}</span>
                <svg className="menu-category-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
                </svg>
              </button>
              <div className="menu-category-body">
                {items.map(item => (
                  <div key={item.id} className="menu-item">
                    <div className="menu-item-header">
                      <span className="menu-item-name">{item.name}</span>
                      <span className="menu-item-price">{item.price ? `${item.price} €` : ''}</span>
                    </div>
                    {item.description && <p className="menu-item-desc">{item.description}</p>}
                  </div>
                ))}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
