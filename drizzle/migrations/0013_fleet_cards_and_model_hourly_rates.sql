ALTER TABLE public.site_settings ADD COLUMN IF NOT EXISTS model_hourly_rates jsonb NOT NULL DEFAULT '{}'::jsonb;

CREATE TABLE public.fleet_cards (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  brand text NOT NULL,
  model text NOT NULL,
  type text NOT NULL DEFAULT 'Sedan',
  note text NOT NULL DEFAULT '',
  image_url text,
  asset_key text,
  passengers integer,
  luggage integer,
  visible boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0
);
GRANT SELECT ON public.fleet_cards TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.fleet_cards TO authenticated;
GRANT ALL ON public.fleet_cards TO service_role;
ALTER TABLE public.fleet_cards ENABLE ROW LEVEL SECURITY;
CREATE POLICY public_read_visible ON public.fleet_cards FOR SELECT TO anon, authenticated USING (visible);
CREATE POLICY module_access ON public.fleet_cards FOR ALL TO authenticated USING (public.has_module(auth.uid(),'fleet')) WITH CHECK (public.has_module(auth.uid(),'fleet'));

INSERT INTO public.fleet_cards (brand, model, type, note, asset_key, sort_order) VALUES
('Mercedes-Benz','S-Class','Sedan','Flagship executive comfort','sclass',1),
('Mercedes-Benz','E-Class','Sedan','Everyday business refinement','eclass',2),
('BMW','7 Series','Sedan','A contemporary executive arrival','bmw',3),
('Rolls-Royce','Ghost','Prestige','Quiet, considered luxury','ghost',4),
('Bentley','Flying Spur','Prestige','Grand touring elegance','bentley',5),
('Range Rover','Range Rover','SUV','Space and commanding presence','range',6),
('Mercedes-Benz','V-Class','People mover','Together, in exceptional comfort','vclass',7),
('Ferrari','F8 Tributo','Sports','Specialist sports-car reference, not a chauffeur sedan','ferrari',8),
('BMW','5 Series','Sedan','Executive chauffeur travel for your business day','bmw5',9),
('Mercedes-Benz','GLS','SUV','Spacious chauffeur comfort and a refined arrival','gls',10),
('BMW','X7','SUV','Luxury SUV chauffeur travel for guests and families','x7',11),
('Mercedes-Benz','Sprinter','People mover','Group chauffeur travel, seating confirmed by our team','sprinter',12);