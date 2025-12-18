-- 1. Add 'username' column if it doesn't exist (needed for Public Store URL)
ALTER TABLE public.perfis 
ADD COLUMN IF NOT EXISTS username TEXT;

-- 2. Backfill missing profiles
-- We use the email from auth.users to generate a default store name and username
-- We DO NOT insert 'email' into perfis because it doesn't exist there (and isn't needed).
INSERT INTO public.perfis (id, nome_loja, username)
SELECT 
    id, 
    -- Default Store Name: "Loja [EmailPrefix]"
    COALESCE(raw_user_meta_data->>'nome_loja', 'Loja ' || split_part(email, '@', 1)) as nome_loja,
    -- Default Username: EmailPrefix + random number to ensure uniqueness roughly
    split_part(email, '@', 1) || '-' || floor(random() * 1000)::text as username
FROM auth.users
ON CONFLICT (id) DO NOTHING;

-- 3. Update existing profiles that might have nulls
UPDATE public.perfis
SET username = 'loja-' || substr(id::text, 1, 6)
WHERE username IS NULL;

UPDATE public.perfis
SET nome_loja = 'Loja Sem Nome'
WHERE nome_loja IS NULL OR nome_loja = '';
