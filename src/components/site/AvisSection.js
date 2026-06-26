'use client'

const avisData = [
  { name: 'Sophie L.', note: 5, date: 'Mars 2026', comment: "Un paradis terrestre. Le lodge est magnifique, la nature environnante à couper le souffle. Le personnel est d'une gentillesse inouïe." },
  { name: 'Marc D.', note: 5, date: 'Février 2026', comment: 'Le restaurant est une vraie découverte ! Une cuisine raffinée qui sublime les produits locaux. Le cadre est idyllique.' },
  { name: 'Claire & Antoine', note: 4, date: 'Janvier 2026', comment: 'Séjour extraordinaire. La lodge Palissandre est une merveille, avec son jacuzzi face à la forêt. Petit-déjeuner servi sur la terrasse, magique.' },
  { name: 'Julien R.', note: 5, date: 'Décembre 2025', comment: 'Le calme absolu. Pas de télé, pas de Wi-Fi envahissant (mais disponible). Juste la nature et le bruit de la cascade. Ressourçant.' },
  { name: 'Émilie T.', note: 5, date: 'Novembre 2025', comment: "Nous reviendrons ! L'accueil est chaleureux, les lodges sont parfaitement aménagés. Mention spéciale pour la douche extérieure du Lodge Vanille." },
  { name: 'Pierre M.', note: 4, date: 'Octobre 2025', comment: 'Excellent rapport qualité-prix. Le cadre est somptueux, la cascade à quelques minutes à pied. Le dîner aux chandelles sur la terrasse reste inoubliable.' },
]

export default function AvisSection() {
  const total = avisData.reduce((s, a) => s + a.note, 0)
  const avg = (total / avisData.length).toFixed(1)
  const fullStars = Math.round(parseFloat(avg))

  return (
    <section id="avis" className="section avis" aria-labelledby="avis-title">
      <div className="container">
        <div className="section-header reveal">
          <p className="section-suptitle">Ils nous ont aimés</p>
          <h2 id="avis-title" className="section-title">Avis</h2>
          <div className="avis-rating" id="avisRating" aria-label={`Note moyenne ${avg} sur 5`}>
            <div className="avis-rating-stars" aria-hidden="true">
              {[1, 2, 3, 4, 5].map(i => (
                <svg key={i} className={`avis-rating-star${i > fullStars ? ' empty' : ''}`} viewBox="0 0 24 24" fill="currentColor">
                  <polygon points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26" />
                </svg>
              ))}
            </div>
            <span className="avis-rating-number">{avg}</span>
            <span className="avis-rating-count">({avisData.length} avis)</span>
          </div>
        </div>
        <div className="avis-grid" id="avisGrid" role="list">
          {avisData.map((a, i) => (
            <article key={i} className={`avis-card reveal reveal-delay-${(i % 3) + 1}`} role="listitem">
              <div className="avis-card-header">
                <div className="avis-card-avatar" aria-hidden="true">{a.name.charAt(0)}</div>
                <div className="avis-card-info">
                  <p className="avis-card-name">{a.name}</p>
                  <p className="avis-card-date">{a.date}</p>
                </div>
                <div className="avis-card-stars" aria-label={`${a.note} sur 5`}>
                  {[1, 2, 3, 4, 5].map(i => (
                    <svg key={i} className={`avis-card-star${i > a.note ? ' empty' : ''}`} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <polygon points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26" />
                    </svg>
                  ))}
                </div>
              </div>
              <p className="avis-card-text">« {a.comment} »</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
