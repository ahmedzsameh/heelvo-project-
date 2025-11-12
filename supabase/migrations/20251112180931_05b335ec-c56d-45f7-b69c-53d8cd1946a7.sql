-- Create offers table
CREATE TABLE public.offers (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  vendor_id UUID NOT NULL REFERENCES vendor_profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  title_arabic TEXT,
  description TEXT,
  description_arabic TEXT,
  offer_type TEXT NOT NULL CHECK (offer_type IN ('percentage_discount', 'fixed_amount', 'buy_one_get_one', 'free_service')),
  discount_percentage INTEGER,
  discount_amount DECIMAL(10,2),
  applicable_service TEXT,
  image_url TEXT,
  brochure_url TEXT,
  valid_from TIMESTAMP WITH TIME ZONE NOT NULL,
  valid_until TIMESTAMP WITH TIME ZONE NOT NULL,
  is_active BOOLEAN DEFAULT true,
  is_premium BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Create coupons table
CREATE TABLE public.coupons (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  vendor_id UUID NOT NULL REFERENCES vendor_profiles(id) ON DELETE CASCADE,
  code TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  title_arabic TEXT,
  description TEXT,
  description_arabic TEXT,
  discount_type TEXT NOT NULL CHECK (discount_type IN ('percentage', 'fixed_amount')),
  discount_value DECIMAL(10,2) NOT NULL,
  minimum_purchase DECIMAL(10,2),
  quantity INTEGER NOT NULL,
  used_count INTEGER DEFAULT 0,
  cover_image_url TEXT,
  valid_from TIMESTAMP WITH TIME ZONE NOT NULL,
  valid_until TIMESTAMP WITH TIME ZONE NOT NULL,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Create coupon_redemptions table
CREATE TABLE public.coupon_redemptions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  coupon_id UUID NOT NULL REFERENCES coupons(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  redeemed_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  client_email TEXT
);

-- Create vendor_events table
CREATE TABLE public.vendor_events (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  vendor_id UUID NOT NULL REFERENCES vendor_profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  category TEXT NOT NULL,
  event_date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME,
  location_name TEXT NOT NULL,
  location_arabic TEXT,
  location_address TEXT,
  location_lat DECIMAL(10,8),
  location_lng DECIMAL(11,8),
  image_url TEXT,
  additional_images TEXT[],
  brochure_url TEXT,
  price DECIMAL(10,2),
  max_attendees INTEGER,
  booking_url TEXT,
  requirements TEXT,
  is_recurring BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Create blog_posts table
CREATE TABLE public.blog_posts (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  author_id UUID NOT NULL,
  author_type TEXT NOT NULL CHECK (author_type IN ('vendor', 'writer')),
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  content TEXT NOT NULL,
  excerpt TEXT,
  featured_image_url TEXT,
  category TEXT NOT NULL,
  tags TEXT[],
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  published_at TIMESTAMP WITH TIME ZONE,
  view_count INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.offers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.coupons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.coupon_redemptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vendor_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blog_posts ENABLE ROW LEVEL SECURITY;

-- RLS Policies for offers
CREATE POLICY "Vendors can view their own offers"
  ON public.offers FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM vendor_profiles 
      WHERE vendor_profiles.id = offers.vendor_id 
      AND vendor_profiles.user_id = auth.uid()
    )
  );

CREATE POLICY "Vendors can insert their own offers"
  ON public.offers FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM vendor_profiles 
      WHERE vendor_profiles.id = offers.vendor_id 
      AND vendor_profiles.user_id = auth.uid()
    )
  );

CREATE POLICY "Vendors can update their own offers"
  ON public.offers FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM vendor_profiles 
      WHERE vendor_profiles.id = offers.vendor_id 
      AND vendor_profiles.user_id = auth.uid()
    )
  );

CREATE POLICY "Vendors can delete their own offers"
  ON public.offers FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM vendor_profiles 
      WHERE vendor_profiles.id = offers.vendor_id 
      AND vendor_profiles.user_id = auth.uid()
    )
  );

CREATE POLICY "Public can view active offers"
  ON public.offers FOR SELECT
  USING (is_active = true AND valid_until > now());

-- RLS Policies for coupons
CREATE POLICY "Vendors can manage their own coupons"
  ON public.coupons FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM vendor_profiles 
      WHERE vendor_profiles.id = coupons.vendor_id 
      AND vendor_profiles.user_id = auth.uid()
    )
  );

CREATE POLICY "Public can view active coupons"
  ON public.coupons FOR SELECT
  USING (is_active = true AND valid_until > now());

-- RLS Policies for coupon_redemptions
CREATE POLICY "Vendors can view their coupon redemptions"
  ON public.coupon_redemptions FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM coupons 
      JOIN vendor_profiles ON vendor_profiles.id = coupons.vendor_id
      WHERE coupons.id = coupon_redemptions.coupon_id 
      AND vendor_profiles.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can create redemptions"
  ON public.coupon_redemptions FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- RLS Policies for vendor_events
CREATE POLICY "Vendors can manage their own events"
  ON public.vendor_events FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM vendor_profiles 
      WHERE vendor_profiles.id = vendor_events.vendor_id 
      AND vendor_profiles.user_id = auth.uid()
    )
  );

CREATE POLICY "Public can view events"
  ON public.vendor_events FOR SELECT
  USING (event_date >= CURRENT_DATE);

-- RLS Policies for blog_posts
CREATE POLICY "Authors can manage their own posts"
  ON public.blog_posts FOR ALL
  USING (
    (author_type = 'vendor' AND EXISTS (
      SELECT 1 FROM vendor_profiles 
      WHERE vendor_profiles.id = blog_posts.author_id 
      AND vendor_profiles.user_id = auth.uid()
    ))
    OR
    (author_type = 'writer' AND EXISTS (
      SELECT 1 FROM writer_profiles 
      WHERE writer_profiles.id = blog_posts.author_id 
      AND writer_profiles.user_id = auth.uid()
    ))
  );

CREATE POLICY "Public can view published posts"
  ON public.blog_posts FOR SELECT
  USING (status = 'published');

-- Create indexes
CREATE INDEX idx_offers_vendor_id ON public.offers(vendor_id);
CREATE INDEX idx_offers_valid_dates ON public.offers(valid_from, valid_until);
CREATE INDEX idx_coupons_vendor_id ON public.coupons(vendor_id);
CREATE INDEX idx_coupons_code ON public.coupons(code);
CREATE INDEX idx_vendor_events_vendor_id ON public.vendor_events(vendor_id);
CREATE INDEX idx_vendor_events_date ON public.vendor_events(event_date);
CREATE INDEX idx_blog_posts_author ON public.blog_posts(author_id, author_type);
CREATE INDEX idx_blog_posts_status ON public.blog_posts(status);

-- Create update triggers
CREATE TRIGGER update_offers_updated_at
  BEFORE UPDATE ON public.offers
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at();

CREATE TRIGGER update_coupons_updated_at
  BEFORE UPDATE ON public.coupons
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at();

CREATE TRIGGER update_vendor_events_updated_at
  BEFORE UPDATE ON public.vendor_events
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at();

CREATE TRIGGER update_blog_posts_updated_at
  BEFORE UPDATE ON public.blog_posts
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at();