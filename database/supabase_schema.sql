-- Create profiles table
CREATE TABLE public.perfis (
  id UUID REFERENCES auth.users(id) PRIMARY KEY,
  nome_loja TEXT,
  whatsapp TEXT,
  logo_url TEXT,
  bio TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Search functionality for profiles (public read)
ALTER TABLE public.perfis ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public profiles are viewable by everyone"
  ON public.perfis FOR SELECT
  USING (true);

CREATE POLICY "Users can insert their own profile"
  ON public.perfis FOR INSERT
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update their own profile"
  ON public.perfis FOR UPDATE
  USING (auth.uid() = id);

-- Create vehicles table
CREATE TABLE public.veiculos (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) NOT NULL,
  modelo TEXT NOT NULL,
  marca TEXT NOT NULL,
  ano INTEGER NOT NULL,
  preco DECIMAL(10,2) NOT NULL,
  quilometragem INTEGER NOT NULL,
  foto_url TEXT,
  status TEXT CHECK (status IN ('disponível', 'reservado', 'vendido')) DEFAULT 'disponível',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- RLS for vehicles
ALTER TABLE public.veiculos ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Vehicles are viewable by everyone"
  ON public.veiculos FOR SELECT
  USING (true);

CREATE POLICY "Users can insert their own vehicles"
  ON public.veiculos FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own vehicles"
  ON public.veiculos FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own vehicles"
  ON public.veiculos FOR DELETE
  USING (auth.uid() = user_id);

-- Storage Bucket setup
-- NOTE: You must create a bucket named 'vehicles' and 'logos' in the Supabase Dashboard > Storage
-- This SQL cannot automatically create storage buckets in all environments due to permissions,
-- but standard policies are:

-- Policy for 'vehicles' bucket (public read, authenticated insert/update/delete)
-- CREATE POLICY "Public Access" ON storage.objects FOR SELECT USING ( bucket_id = 'vehicles' );
-- CREATE POLICY "Auth Upload" ON storage.objects FOR INSERT WITH CHECK ( bucket_id = 'vehicles' AND auth.role() = 'authenticated' );
-- CREATE POLICY "Auth Delete" ON storage.objects FOR DELETE USING ( bucket_id = 'vehicles' AND auth.uid() = owner );
