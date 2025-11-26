-- Create vendors table for demo/seed data
CREATE TABLE IF NOT EXISTS public.vendors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  category TEXT NOT NULL CHECK (category IN ('Fitness', 'Healthy Food', 'Spa and Recovery', 'Healthcare')),
  city TEXT NOT NULL,
  area TEXT NOT NULL,
  address TEXT NOT NULL,
  phone TEXT,
  website TEXT,
  image_url TEXT,
  description TEXT,
  latitude NUMERIC,
  longitude NUMERIC,
  map_x NUMERIC,
  map_y NUMERIC,
  is_premium BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.vendors ENABLE ROW LEVEL SECURITY;

-- Allow public read access to vendors
CREATE POLICY "Public can view vendors"
  ON public.vendors
  FOR SELECT
  USING (true);

-- Insert real Egyptian vendor seed data
INSERT INTO public.vendors (name, slug, category, city, area, address, phone, website, image_url, description, map_x, map_y, is_premium) VALUES
('Gold''s Gym - Concord Plaza New Cairo', 'golds-gym-concord-plaza-new-cairo', 'Fitness', 'Cairo', 'New Cairo', 'Concord Plaza Mall, 90th Street, Fifth Settlement, New Cairo', '+20 1099199029', 'https://goldsgymegypt.com/', 'https://goldsgymegypt.com/wp-content/uploads/2022/03/golds-gym-egypt.jpg', 'International Gold''s Gym branch in Concord Plaza, New Cairo, offering full gym facilities, classes, pool, and wellness programs.', 75, 45, true),

('Gold''s Gym - Mohandiseen', 'golds-gym-mohandiseen', 'Fitness', 'Giza', 'Mohandiseen', '18 Damascus Street, Mohandiseen', '01140100999', 'https://goldsgymegypt.com/', 'https://goldsgymegypt.com/wp-content/uploads/2022/03/golds-gym-egypt.jpg', 'Well-known Gold''s Gym branch in Mohandiseen with strength, cardio, and group classes.', 35, 50, true),

('UFC Gym - New Cairo', 'ufc-gym-new-cairo', 'Fitness', 'Cairo', 'New Cairo', 'New Cairo', NULL, 'https://www.ufcgym.com/', 'https://www.ufcgym.com/wp-content/uploads/2021/06/ufc-gym.jpg', 'Mixed martial arts and functional training gym offering group classes, PT and fitness programs.', 78, 52, false),

('Lyfe Eatery & Juice Bar - Maadi', 'lyfe-eatery-juice-bar-maadi', 'Healthy Food', 'Cairo', 'Maadi', 'Street 253, Degla, Maadi, Cairo', '01029852712', 'https://www.instagram.com/lyfe.egy/', 'https://scontent.cdninstagram.com/v/t51.2885-15/lyfe-cover.jpg', 'Healthy eatery and juice bar in Maadi serving bowls, wraps, smoothies and specialty coffee focused on clean ingredients.', 50, 65, true),

('Lyfe Eatery & Juice Bar - New Cairo', 'lyfe-eatery-juice-bar-new-cairo', 'Healthy Food', 'Cairo', 'New Cairo', 'New Cairo branch of Lyfe Eatery', NULL, 'https://www.instagram.com/lyfe.egy/', 'https://scontent.cdninstagram.com/v/t51.2885-15/lyfe-interior.jpg', 'New Cairo branch of Lyfe bringing healthy bowls, sandwiches and smoothies to Fifth Settlement.', 76, 50, false),

('In Season', 'in-season', 'Healthy Food', 'Cairo', 'New Cairo', 'New Cairo', NULL, NULL, 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=800&auto=format&fit=crop', 'Healthy café and dessert place built around seasonal ingredients and lighter options.', 80, 48, false),

('NEV Spa & Wellness - Cairo Festival City', 'nev-spa-wellness-cairo-festival-city', 'Spa and Recovery', 'Cairo', 'New Cairo', 'Cairo Festival City Mall, New Cairo', '+20 106385628', 'https://nevspawellness.com/', 'https://nevspawellness.com/wp-content/uploads/2020/11/nev-spa-lobby.jpg', 'Holistic spa and wellness center in Cairo Festival City offering massages, facials, yoga and floating therapy.', 72, 48, true),

('NEV Spa & Wellness - Park St Sheikh Zayed', 'nev-spa-wellness-park-st-sheikh-zayed', 'Spa and Recovery', 'Giza', 'Sheikh Zayed', 'Park Street Mall, Sheikh Zayed', '+20 106385628', 'https://nevspawellness.com/', 'https://nevspawellness.com/wp-content/uploads/2020/11/nev-spa-room.jpg', 'NEV Spa branch in Park St, Sheikh Zayed, offering premium spa and wellness experiences.', 30, 45, true),

('Harmony Bliss Spa', 'harmony-bliss-spa', 'Spa and Recovery', 'Cairo', 'Nasr City', 'Nasr City, Cairo', NULL, 'https://harmonyblissspa.com/', 'https://harmonyblissspa.com/wp-content/uploads/2020/01/harmony-bliss-spa.jpg', 'Luxury spa in Cairo offering Moroccan and Turkish hammam, massage, facial and body treatments.', 65, 38, true),

('Physio Egypt', 'physio-egypt', 'Healthcare', 'Cairo', 'Multiple branches', 'Multiple clinics across Cairo', NULL, 'https://www.facebook.com/physioegypt/', 'https://scontent.cdninstagram.com/v/t51.2885-15/physio-egypt.jpg', 'Network of full-fledged physiotherapy and rehabilitation clinics across Cairo helping patients recover and move better.', 55, 45, false),

('Center Physio Clinic - Heliopolis', 'center-physio-clinic-heliopolis', 'Healthcare', 'Cairo', 'Heliopolis', 'Abu Bakr El Seddik Street, Safir Square, Heliopolis', NULL, 'https://www.vezeeta.com/en/dr/Center-physio-clinic-Physiotherapy-and-Sport-Injuries', 'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=800&auto=format&fit=crop', 'Physiotherapy and sports injuries clinic located near Safir Square in Heliopolis.', 60, 30, false),

('EG Physio', 'eg-physio', 'Healthcare', 'Cairo', 'New Cairo', 'New Cairo', NULL, 'https://eg-physio.com/', 'https://eg-physio.com/wp-content/uploads/2020/10/eg-physio-clinic.jpg', 'Specialized physical therapy organization focused on rehabilitation and sports injury recovery.', 82, 55, false),

('Nūn Center', 'nun-center', 'Healthcare', 'Cairo', 'Zamalek', '4 Shafik Mansour Street, 2nd Floor, Zamalek, Cairo', '01223980898', 'https://nuncenter.com/', 'https://nuncenter.com/wp-content/uploads/2020/03/nun-center-front.jpg', 'Holistic health and wellness center in Zamalek offering classes, workshops and therapeutic treatments.', 42, 48, true);

-- Create index for faster lookups
CREATE INDEX idx_vendors_category ON public.vendors(category);
CREATE INDEX idx_vendors_city ON public.vendors(city);