-- 1. DELETE Orphaned Vehicles (Vehicles without a valid Profile/Store)
-- This is necessary because some vehicles were created before the Profile existed, causing the Foreign Key error.
DELETE FROM veiculos
WHERE user_id NOT IN (SELECT id FROM perfis);

-- 2. Add the Foreign Key Constraint
-- Now that the data is clean, we can enforce the relationship.
ALTER TABLE veiculos
ADD CONSTRAINT fk_veiculos_perfis
FOREIGN KEY (user_id)
REFERENCES perfis(id);
