-- ============================================================
-- SCHEMA SUPABASE POUR MAHÉ LODGE
-- Exécuter dans l'éditeur SQL de Supabase
-- ============================================================

-- 1. Table: site_content (Actualités)
CREATE TABLE IF NOT EXISTS public.site_content (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    image_url TEXT,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- 2. Table: rooms (Chambres)
CREATE TABLE IF NOT EXISTS public.rooms (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    description TEXT NOT NULL,
    price_per_night NUMERIC NOT NULL,
    capacity INTEGER NOT NULL,
    image_url TEXT,
    is_available BOOLEAN DEFAULT true,
    amenities TEXT[] DEFAULT '{}'::text[],
    created_at TIMESTAMPTZ DEFAULT now()
);

-- 3. Table: bungalows
CREATE TABLE IF NOT EXISTS public.bungalows (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    description TEXT NOT NULL,
    price_per_night NUMERIC NOT NULL,
    capacity INTEGER NOT NULL,
    image_url TEXT,
    is_available BOOLEAN DEFAULT true,
    features TEXT[] DEFAULT '{}'::text[],
    created_at TIMESTAMPTZ DEFAULT now()
);

-- 4. Table: menu_items (Restaurant & Bar)
CREATE TABLE IF NOT EXISTS public.menu_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    description TEXT NOT NULL,
    price NUMERIC NOT NULL,
    category TEXT NOT NULL CHECK (category IN ('entree', 'plat', 'dessert', 'boisson', 'cocktail')),
    image_url TEXT,
    is_available BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- 5. Table: gallery_photos (Galerie d'images)
CREATE TABLE IF NOT EXISTS public.gallery_photos (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    description TEXT,
    image_url TEXT,
    category TEXT NOT NULL CHECK (category IN ('hotel', 'restaurant', 'bungalow', 'plage', 'evenement')),
    created_at TIMESTAMPTZ DEFAULT now()
);

-- 6. Table: contact_info (Informations de contact)
CREATE TABLE IF NOT EXISTS public.contact_info (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    phone TEXT NOT NULL,
    email TEXT NOT NULL,
    address TEXT NOT NULL,
    facebook_url TEXT,
    instagram_url TEXT,
    whatsapp TEXT,
    opening_hours TEXT NOT NULL,
    map_embed_url TEXT,
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- 7. Table: site_media (Images d'illustration du site)
CREATE TABLE IF NOT EXISTS public.site_media (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    section TEXT NOT NULL UNIQUE CHECK (section IN ('restaurant', 'wellness')),
    image_url TEXT,
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- ============================================================
-- ACTIVATION RLS
-- ============================================================
ALTER TABLE public.site_content ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bungalows ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.menu_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gallery_photos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_info ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_media ENABLE ROW LEVEL SECURITY;

-- ============================================================
-- POLITIQUES RLS SÉCURISÉES
-- Lecture: publique (pour le site public)
-- Écriture: authentifié uniquement (admin via Supabase Auth)
-- ============================================================

-- site_content
CREATE POLICY "Allow public select" ON public.site_content FOR SELECT USING (true);
CREATE POLICY "Allow authenticated insert" ON public.site_content FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Allow authenticated update" ON public.site_content FOR UPDATE USING (auth.role() = 'authenticated');
CREATE POLICY "Allow authenticated delete" ON public.site_content FOR DELETE USING (auth.role() = 'authenticated');

-- rooms
CREATE POLICY "Allow public select" ON public.rooms FOR SELECT USING (true);
CREATE POLICY "Allow authenticated insert" ON public.rooms FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Allow authenticated update" ON public.rooms FOR UPDATE USING (auth.role() = 'authenticated');
CREATE POLICY "Allow authenticated delete" ON public.rooms FOR DELETE USING (auth.role() = 'authenticated');

-- bungalows
CREATE POLICY "Allow public select" ON public.bungalows FOR SELECT USING (true);
CREATE POLICY "Allow authenticated insert" ON public.bungalows FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Allow authenticated update" ON public.bungalows FOR UPDATE USING (auth.role() = 'authenticated');
CREATE POLICY "Allow authenticated delete" ON public.bungalows FOR DELETE USING (auth.role() = 'authenticated');

-- menu_items
CREATE POLICY "Allow public select" ON public.menu_items FOR SELECT USING (true);
CREATE POLICY "Allow authenticated insert" ON public.menu_items FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Allow authenticated update" ON public.menu_items FOR UPDATE USING (auth.role() = 'authenticated');
CREATE POLICY "Allow authenticated delete" ON public.menu_items FOR DELETE USING (auth.role() = 'authenticated');

-- gallery_photos
CREATE POLICY "Allow public select" ON public.gallery_photos FOR SELECT USING (true);
CREATE POLICY "Allow authenticated insert" ON public.gallery_photos FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Allow authenticated update" ON public.gallery_photos FOR UPDATE USING (auth.role() = 'authenticated');
CREATE POLICY "Allow authenticated delete" ON public.gallery_photos FOR DELETE USING (auth.role() = 'authenticated');

-- contact_info
CREATE POLICY "Allow public select" ON public.contact_info FOR SELECT USING (true);
CREATE POLICY "Allow authenticated insert" ON public.contact_info FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Allow authenticated update" ON public.contact_info FOR UPDATE USING (auth.role() = 'authenticated');
CREATE POLICY "Allow authenticated delete" ON public.contact_info FOR DELETE USING (auth.role() = 'authenticated');

-- site_media
CREATE POLICY "Allow public select" ON public.site_media FOR SELECT USING (true);
CREATE POLICY "Allow authenticated insert" ON public.site_media FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Allow authenticated update" ON public.site_media FOR UPDATE USING (auth.role() = 'authenticated');
CREATE POLICY "Allow authenticated delete" ON public.site_media FOR DELETE USING (auth.role() = 'authenticated');

-- ============================================================
-- STORAGE BUCKET pour les images
-- ============================================================
INSERT INTO storage.buckets (id, name, public) VALUES ('gallery', 'gallery', true)
ON CONFLICT (id) DO NOTHING;

INSERT INTO storage.buckets (id, name, public) VALUES ('site-media', 'site-media', true)
ON CONFLICT (id) DO NOTHING;

-- Storage RLS: les utilisateurs authentifiés peuvent uploader
CREATE POLICY "Allow authenticated upload" ON storage.objects FOR INSERT WITH CHECK (
    (bucket_id = 'gallery' OR bucket_id = 'site-media') AND auth.role() = 'authenticated'
);

CREATE POLICY "Allow authenticated delete" ON storage.objects FOR DELETE USING (
    (bucket_id = 'gallery' OR bucket_id = 'site-media') AND auth.role() = 'authenticated'
);

CREATE POLICY "Allow public select" ON storage.objects FOR SELECT USING (
    bucket_id = 'gallery' OR bucket_id = 'site-media'
);

-- ============================================================
-- DONNÉES DE DÉMARRAGE (SEED)
-- ============================================================
INSERT INTO public.contact_info (phone, email, address, facebook_url, instagram_url, whatsapp, opening_hours, map_embed_url)
VALUES (
    '+261 32 95 818 91',
    'contact@mahelodge.mg',
    'Anosy Be, route de la cascade',
    'https://facebook.com/mahelodge',
    'https://instagram.com/mahelodge',
    '+261329581891',
    'Lundi - Dimanche : 7h00 - 23h00',
    ''
) ON CONFLICT DO NOTHING;
