-- Add Foreign Key to allow Supabase to join Vehicles with Profiles
-- This tells Supabase that veiculos.user_id is related to perfis.id
ALTER TABLE veiculos
ADD CONSTRAINT fk_veiculos_perfis
FOREIGN KEY (user_id)
REFERENCES perfis(id);
