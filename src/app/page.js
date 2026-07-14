'use client'

import { useEffect, useState } from 'react'
import './globals.css'
import AccommodationSection from '@/components/site/AccommodationSection'
import LodgesSection from '@/components/site/LodgesSection'
import NewsSection from '@/components/site/NewsSection'
import MenuSection from '@/components/site/MenuSection'
import GallerySection from '@/components/site/GallerySection'
import AvisSection from '@/components/site/AvisSection'
import ContactSection from '@/components/site/ContactSection'
import { supabase } from '@/lib/supabaseClient'

export default function Home() {
  const [restaurantImg, setRestaurantImg] = useState('/images/1000430805.jpg')
  const [wellnessImg, setWellnessImg] = useState('/images/1000430801.jpg')

  useEffect(() => {
    async function loadSiteMedia() {
      const { data: restaurant } = await supabase
        .from('site_media')
        .select('image_url')
        .eq('section', 'Restaurant')
        .order('created_at', { ascending: false })
        .limit(1)

      if (restaurant?.[0]?.image_url) setRestaurantImg(restaurant[0].image_url)

      const { data: wellness } = await supabase
        .from('site_media')
        .select('image_url')
        .eq('section', 'Bien-être')
        .order('created_at', { ascending: false })
        .limit(1)

      if (wellness?.[0]?.image_url) setWellnessImg(wellness[0].image_url)
    }

    loadSiteMedia()
  }, [])

  useEffect(() => {
    const $ = (sel, ctx = document) => ctx.querySelector(sel)
    const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)]
    const prefersReducedMotion = () =>
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    /* ----- SCROLL REVEAL ----- */
    let revealObserver

    function setupScrollReveal() {
      if (revealObserver) revealObserver.disconnect()
      const useMotion = !prefersReducedMotion()
      const elements = $$('.reveal')
      if (!useMotion) {
        elements.forEach(el => el.classList.add('visible'))
        return
      }
      revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible')
            revealObserver.unobserve(entry.target)
          }
        })
      }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' })
      elements.forEach(el => revealObserver.observe(el))
    }

    /* ----- NAVBAR ----- */
    function setupNavbar() {
      const header = $('#header')
      const burger = $('#burger')
      const navLinks = $('#navLinks')
      const overlay = $('#navOverlay')

      function updateNavbar() {
        if (window.scrollY > 50) header?.classList.add('scrolled')
        else header?.classList.remove('scrolled')
      }

      function toggleMenu(force) {
        const isOpen = force !== undefined ? force : !navLinks.classList.contains('open')
        navLinks?.classList.toggle('open', isOpen)
        overlay?.classList.toggle('open', isOpen)
        burger?.classList.toggle('active', isOpen)
        burger?.setAttribute('aria-expanded', isOpen)
        document.body.style.overflow = isOpen ? 'hidden' : ''
      }

      burger?.addEventListener('click', () => toggleMenu())
      overlay?.addEventListener('click', () => toggleMenu(false))
      $$('.nav-link').forEach(link =>
        link.addEventListener('click', () => toggleMenu(false))
      )
      window.addEventListener('scroll', updateNavbar, { passive: true })
      updateNavbar()
    }

    /* ----- PARALLAX ----- */
    function setupParallax() {
      const heroBg = $('.hero-bg')
      if (!heroBg || prefersReducedMotion()) return
      window.addEventListener('scroll', () => {
        heroBg.style.transform = `scale(1.05) translateY(${window.scrollY * 0.15}px)`
      }, { passive: true })
    }

    /* ----- SMOOTH SCROLL ----- */
    function setupSmoothScroll() {
      document.addEventListener('click', (e) => {
        const link = e.target.closest('a[href^="#"]')
        if (!link) return
        const targetId = link.getAttribute('href')
        if (targetId === '#') return
        const target = document.querySelector(targetId)
        if (!target) return
        e.preventDefault()
        const headerHeight =
          parseInt(getComputedStyle(document.documentElement)
            .getPropertyValue('--nav-height')) || 80
        const targetPos =
          target.getBoundingClientRect().top + window.scrollY - headerHeight
        window.scrollTo({
          top: targetPos,
          behavior: prefersReducedMotion() ? 'auto' : 'smooth',
        })
      })
    }

    /* ----- FORM VALIDATION ----- */
    function setupForm() {
      const form = $('#contactForm')
      if (!form) return

      form.addEventListener('submit', (e) => {
        e.preventDefault()
        let isValid = true
        const fields = [
          { el: $('#formName'), msg: 'Veuillez entrer votre nom' },
          { el: $('#formEmail'), msg: 'Veuillez entrer un email valide' },
          { el: $('#formMessage'), msg: 'Veuillez entrer un message' },
        ]
        fields.forEach(({ el, msg }) => {
          const error = el?.parentElement?.querySelector('.form-error')
          const val = el?.value?.trim()
          if (!val) {
            el?.classList.add('error')
            if (error) { error.textContent = msg; error.classList.add('visible') }
            isValid = false
          } else if (el?.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
            el.classList.add('error')
            if (error) { error.textContent = "Format d'email invalide"; error.classList.add('visible') }
            isValid = false
          } else {
            el?.classList.remove('error')
            if (error) { error.textContent = ''; error.classList.remove('visible') }
          }
        })
        if (isValid) {
          const btn = form.querySelector('.btn')
          const original = btn.textContent
          btn.textContent = 'Message envoyé ✓'
          btn.disabled = true
          btn.style.opacity = '0.7'
          setTimeout(() => {
            btn.textContent = original
            btn.disabled = false
            btn.style.opacity = '1'
            form.reset()
          }, 3000)
        }
      })
      $$('#contactForm input, #contactForm textarea').forEach(field => {
        field.addEventListener('input', () => {
          field.classList.remove('error')
          const error = field.parentElement?.querySelector('.form-error')
          if (error) { error.textContent = ''; error.classList.remove('visible') }
        })
      })
    }

    /* ----- CONTACT SUBJECT PRE-FILL ----- */
    function setupContactSubject() {
      document.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-subject]')
        if (!btn) return
        const input = $('#formSubject')
        if (input) input.value = btn.dataset.subject
      })
    }

    /* ----- INIT ----- */
    setupNavbar()
    setupParallax()
    setupSmoothScroll()
    setupForm()
    setupContactSubject()
    setupScrollReveal()
    setTimeout(setupScrollReveal, 1000)

    const mutationObserver = new MutationObserver(() => {
      if ($$('.reveal:not(.visible)').length > 0) setupScrollReveal()
    })
    mutationObserver.observe(document.body, { childList: true, subtree: true })

    return () => {
      mutationObserver.disconnect()
      if (revealObserver) revealObserver.disconnect()
    }
  }, [])

  return (
    <>
      {/* ===== HEADER / NAVBAR ===== */}
      <header id="header" role="banner">
        <nav className="navbar" aria-label="Navigation principale">
          <a href="#hero" className="logo" aria-label="Mahé Lodge — Accueil">Mahé Lodge</a>
          <ul className="nav-links" id="navLinks" role="list">
            <li><a href="#hero" className="nav-link">Accueil</a></li>
            <li><a href="#lodges" className="nav-link">Lodges</a></li>
            <li><a href="#annonces" className="nav-link">Actualités</a></li>
            <li><a href="#restaurant" className="nav-link">Restaurant</a></li>
            <li><a href="#gallery" className="nav-link">Galerie</a></li>
            <li><a href="#avis" className="nav-link">Avis</a></li>
            <li><a href="#contact" className="nav-link">Contact</a></li>
          </ul>
          <button className="burger" id="burger" aria-label="Menu de navigation" aria-expanded="false">
            <span className="burger-line"></span>
            <span className="burger-line"></span>
            <span className="burger-line"></span>
          </button>
        </nav>
      </header>

      {/* ===== MOBILE OVERLAY ===== */}
      <div className="nav-overlay" id="navOverlay" aria-hidden="true"></div>

      <main id="main">
        {/* ===== HERO ===== */}
        <section id="hero" className="hero" aria-label="Accueil">
          <div className="hero-bg" style={{ backgroundImage: 'url(/images/1000430801.jpg)' }}></div>
          <div className="hero-overlay"></div>
          <div className="hero-content">
            <h1 className="hero-title reveal"><span className="hero-title-accent">Mahé</span> Lodge</h1>
            <p className="hero-suptitle reveal">Lodge &amp; Restaurant</p>
            <p className="hero-subtitle reveal">Nature, calme et élégance</p>
            <div className="hero-cta reveal">
              <a href="#contact" className="btn btn-primary">Réserver</a>
              <a href="#lodges" className="btn btn-outline">Découvrir</a>
              <a href="/demo" target="_blank" className="btn btn-outline">Voir la démo</a>
            </div>
          </div>
          <div className="hero-scroll" aria-hidden="true"><span></span></div>
        </section>

        {/* ===== USP BAND ===== */}
        <section id="usp" className="usp" aria-label="Nos atouts">
          <div className="container">
            <div className="usp-grid">
              {[
                { icon: 'M12 3c-1.5 0-3 .9-3 2.5C9 7 10.5 8 12 8s3-1 3-2.5C15 3.9 13.5 3 12 3zM12 8v13M8 21h8', title: 'Nature préservée', text: 'Immergé au cœur d\'une végétation luxuriante, à deux pas de la cascade.' },
                { icon: 'M12 12c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm0 0v5M12 7V5M8 12H6M18 12h-2', title: 'Calme absolu', text: 'Un havre de paix où le temps s\'arrête, loin du tumulte du quotidien.' },
                { icon: 'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 7a4 4 0 1 0 0-8 4 4 0 0 0 0 8z', title: 'Expérience unique', text: 'Des services sur-mesure pour un séjour inoubliable en terre malgache.' },
                { icon: 'M18 8h1a4 4 0 0 1 0 8h-1M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8zM6 1v3M10 1v3M14 1v3', title: 'Restaurant gastronomique', text: 'Une cuisine d\'exception mêlant saveurs locales et influences internationales.' },
              ].map((u, i) => (
                <article key={i} className={`usp-item reveal`}>
                  <div className="usp-icon" aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}>
                      <path d={u.icon} />
                    </svg>
                  </div>
                  <h3 className="usp-title">{u.title}</h3>
                  <p className="usp-text">{u.text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <AccommodationSection />
        <LodgesSection />
        <NewsSection />

        {/* ===== RESTAURANT ===== */}
        <section id="restaurant" className="section restaurant" aria-labelledby="restaurant-title">
          <div className="container">
            <div className="section-header reveal">
              <p className="section-suptitle">Gastronomie</p>
              <h2 id="restaurant-title" className="section-title">Le Restaurant</h2>
              <p className="section-desc">Une expérience culinaire raffinée au cœur de la nature.</p>
            </div>
            <div className="restaurant-showcase reveal">
              <div className="restaurant-image">
                <img src={restaurantImg} alt="Vue du restaurant Mahé Lodge" loading="lazy" />
              </div>
              <div className="restaurant-info">
                <h3>Une cuisine d'exception</h3>
                <p>Notre chef vous propose une carte inspirée des saveurs malgaches, créoles et européennes. Chaque plat est une invitation au voyage.</p>
                <p>Cuisine malgache • Cuisine créole • Cuisine européenne</p>
                <div className="restaurant-hours">
                  <h4>Horaires d'ouverture</h4>
                  <ul>
                    <li><span>Petit-déjeuner</span><span>7h – 10h</span></li>
                    <li><span>Déjeuner</span><span>12h – 14h30</span></li>
                    <li><span>Dîner</span><span>19h – 22h</span></li>
                  </ul>
                </div>
                <a href="#contact" className="btn btn-primary">Réserver une table</a>
              </div>
            </div>
            <MenuSection />
          </div>
        </section>

        {/* ===== WELLNESS ===== */}
        <section id="bien-etre" className="section bien-etre" aria-labelledby="bien-etre-title">
          <div className="container">
            <div className="section-header reveal">
              <p className="section-suptitle">Relaxation</p>
              <h2 id="bien-etre-title" className="section-title">Bien-être</h2>
              <p className="section-desc">Une salle de massage pour votre détente, confort et bien-être.</p>
            </div>
            <div className="bien-etre-showcase reveal">
              <div className="bien-etre-image">
                <img src={wellnessImg} alt="Salle de massage" loading="lazy" />
              </div>
              <div className="bien-etre-info">
                <p>Profitez d'un moment de relaxation dans notre espace dédié, avec des soins personnalisés pour revitaliser corps et esprit.</p>
              </div>
            </div>
          </div>
        </section>

        {/* ===== LOISIRS & ACTIVITÉS ===== */}
        <section id="loisirs" className="section loisirs" aria-labelledby="loisirs-title">
          <div className="container">
            <div className="section-header reveal">
              <p className="section-suptitle">Divertissement</p>
              <h2 id="loisirs-title" className="section-title">Loisirs &amp; Activités</h2>
              <p className="section-desc">Des installations ludiques pour un séjour mémorable.</p>
            </div>
            <ul className="loisirs-list" style={{ listStyle: 'disc', paddingLeft: '20px' }}>
              <li>Salle de jeux avec Air Hockey</li>
              <li>Billard gratuit</li>
              <li>6 flippers accessibles aux clients (attraction rare à Madagascar)</li>
              <li>2 terrains de pétanque</li>
            </ul>
          </div>
        </section>

        <GallerySection />
        <AvisSection />

        {/* ===== CONTACT ===== */}
        <section id="contact" className="section contact" aria-labelledby="contact-title">
          <div className="container">
            <div className="section-header reveal">
              <p className="section-suptitle">Nous trouver</p>
              <h2 id="contact-title" className="section-title">Contact &amp; Localisation</h2>
            </div>
            <div className="contact-grid">
              <ContactSection />
              <form className="contact-form reveal" id="contactForm" noValidate aria-label="Formulaire de contact">
                <div className="form-group">
                  <label htmlFor="formName">Nom</label>
                  <input type="text" id="formName" name="name" required autoComplete="name" placeholder="Votre nom" />
                  <span className="form-error" role="alert"></span>
                </div>
                <div className="form-group">
                  <label htmlFor="formEmail">Email</label>
                  <input type="email" id="formEmail" name="email" required autoComplete="email" placeholder="votre@email.com" />
                  <span className="form-error" role="alert"></span>
                </div>
                <div className="form-group">
                  <label htmlFor="formSubject">Sujet</label>
                  <input type="text" id="formSubject" name="subject" placeholder="Ex: Réservation lodge" />
                </div>
                <div className="form-group">
                  <label htmlFor="formMessage">Message</label>
                  <textarea id="formMessage" name="message" rows="4" required placeholder="Votre message..."></textarea>
                  <span className="form-error" role="alert"></span>
                </div>
                <p className="form-demo">Démo — Aucun envoi réel</p>
                <button type="submit" className="btn btn-primary">Envoyer</button>
              </form>
            </div>
          </div>
        </section>
      </main>

      {/* ===== FOOTER ===== */}
      <footer className="footer" role="contentinfo">
        <div className="container">
          <div className="footer-grid">
            <div className="footer-brand">
              <h3 className="footer-logo">Mahé Lodge</h3>
              <p className="footer-tagline">Lodge &amp; Restaurant — Nature, calme et élégance</p>
              <p className="footer-address">Anosy Be, route de la cascade</p>
            </div>
            <div className="footer-links">
              <h4>Navigation</h4>
              <ul>
                <li><a href="#hero">Accueil</a></li>
                <li><a href="#lodges">Lodges</a></li>
                <li><a href="#annonces">Actualités</a></li>
                <li><a href="#restaurant">Restaurant</a></li>
                <li><a href="#gallery">Galerie</a></li>
                <li><a href="#avis">Avis</a></li>
                <li><a href="#contact">Contact</a></li>
              </ul>
            </div>
            <div className="footer-contact">
              <h4>Contact</h4>
              <ul>
                <li><a href="tel:+261329581891">+261 32 95 818 91</a></li>
                <li><a href="mailto:contact@mahelodge.mg">contact@mahelodge.mg</a></li>
              </ul>
            </div>
          </div>
          <div className="footer-bottom">
            <p>&copy; 2026 Mahé Lodge. Tous droits réservés.</p>
            <p className="footer-legal">Site réalisé à titre démonstratif.</p>
          </div>
        </div>
      </footer>
    </>
  )
}
