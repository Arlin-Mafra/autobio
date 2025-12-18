-- Enable Public Read Access for Vehicles
CREATE POLICY "Public Read Vehicles"
ON veiculos FOR SELECT
USING ( true );

-- Enable Public Read Access for Profiles (Stores)
CREATE POLICY "Public Read Profiles"
ON perfis FOR SELECT
USING ( true );

-- Note: This ensures that anyone can SEE the data, but only authenticated owners can EDIT/DELETE (which is covered by previous policies).
