-- Backfill missing profiles for existing users
-- This ensures every registered user has a corresponding Profile in the public schema
-- enabling them to add vehicles without FK violation errors.

INSERT INTO public.perfis (id, nome_loja, email)
SELECT 
    id, 
    COALESCE(raw_user_meta_data->>'nome_loja', 'Loja ' || substr(id::text, 1, 8)) as nome_loja,
    email
FROM auth.users
ON CONFLICT (id) DO NOTHING;

-- Also update existing profiles to ensure they have at least a default name if null
UPDATE public.perfis
SET nome_loja = 'Loja Sem Nome'
WHERE nome_loja IS NULL OR nome_loja = '';
