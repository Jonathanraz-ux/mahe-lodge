import './globals.css';

export const metadata = {
  title: 'Mahé Lodge – Lodge & Restaurant | Nature, calme et élégance à Anosy Be',
  description: 'Mahé Lodge – Lodge & Restaurant à Anosy Be, route de la cascade. Vivez une expérience unique alliant nature, calme et élégance. Lodges premium, restaurant gastronomique.',
  robots: 'index, follow',
  other: {
    'og:title': 'Mahé Lodge – Lodge & Restaurant',
    'og:description': 'Lodge & Restaurant — Nature, calme et élégance à Anosy Be, route de la cascade.',
    'og:type': 'website',
    'og:url': 'https://mahelodge.mg',
    'og:locale': 'fr_FR',
    'twitter:card': 'summary_large_image',
    'twitter:title': 'Mahé Lodge – Lodge & Restaurant',
    'twitter:description': 'Nature, calme et élégance à Anosy Be.',
  },
};

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'LocalBusiness',
  name: 'Mahé Lodge',
  description: 'Lodge & Restaurant — Nature, calme et élégance',
  address: {
    '@type': 'PostalAddress',
    streetAddress: 'Anosy Be, route de la cascade',
    addressLocality: 'Anosy Be',
    addressCountry: 'MG',
  },
  telephone: '+261 32 95 818 91',
  email: 'contact@mahelodge.mg',
  url: 'https://mahelodge.mg',
  priceRange: '€€€',
  servesCuisine: 'Gastronomie malgache & internationale',
  image: '/images/1000430801.jpg',
};

export default function RootLayout({ children }) {
  return (
    <html lang="fr" data-scroll-behavior="smooth">
      <body>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,600;0,700;1,400&family=Inter:wght@300;400;500;600;700&display=swap"
          rel="stylesheet"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        {children}
      </body>
    </html>
  );
}
