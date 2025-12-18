-- Enable RLS on storage.objects if not already enabled
-- alter table storage.objects enable row level security;

-- Vehicles Bucket Policies
CREATE POLICY "Public Access Vehicles"
ON storage.objects FOR SELECT
USING ( bucket_id = 'vehicles' );

CREATE POLICY "Authenticated Upload Vehicles"
ON storage.objects FOR INSERT
WITH CHECK ( bucket_id = 'vehicles' AND auth.role() = 'authenticated' );

CREATE POLICY "Owner Delete Vehicles"
ON storage.objects FOR DELETE
USING ( bucket_id = 'vehicles' AND auth.uid() = owner );

-- Logos Bucket Policies
CREATE POLICY "Public Access Logos"
ON storage.objects FOR SELECT
USING ( bucket_id = 'logos' );

CREATE POLICY "Authenticated Upload Logos"
ON storage.objects FOR INSERT
WITH CHECK ( bucket_id = 'logos' AND auth.role() = 'authenticated' );

CREATE POLICY "Owner Delete Logos"
ON storage.objects FOR DELETE
USING ( bucket_id = 'logos' AND auth.uid() = owner );
