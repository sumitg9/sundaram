-- ============================================================================
-- Sundaram ("The beauty of devotion") — Storage Buckets & Initial Seed Data
-- Version: 1.0.0
-- ============================================================================

-- 1. Storage Buckets (public read for catalog media, restricted admin writes)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('product-images', 'product-images', true, 5242880, array['image/jpeg', 'image/png', 'image/webp', 'image/avif']),
  ('category-images', 'category-images', true, 5242880, array['image/jpeg', 'image/png', 'image/webp', 'image/avif']),
  ('brand-assets', 'brand-assets', true, 10485760, array['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml', 'application/pdf'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

create policy "Public read catalog media"
  on storage.objects for select to anon, authenticated
  using (bucket_id in ('product-images', 'category-images', 'brand-assets'));

create policy "Content editors upload catalog media"
  on storage.objects for insert to authenticated
  with check (
    bucket_id in ('product-images', 'category-images', 'brand-assets')
    and (select private.has_any_role(array['super_admin', 'content_manager']::public.app_role[]))
  );

create policy "Content editors update catalog media"
  on storage.objects for update to authenticated
  using (
    bucket_id in ('product-images', 'category-images', 'brand-assets')
    and (select private.has_any_role(array['super_admin', 'content_manager']::public.app_role[]))
  )
  with check (
    bucket_id in ('product-images', 'category-images', 'brand-assets')
    and (select private.has_any_role(array['super_admin', 'content_manager']::public.app_role[]))
  );

create policy "Content editors delete catalog media"
  on storage.objects for delete to authenticated
  using (
    bucket_id in ('product-images', 'category-images', 'brand-assets')
    and (select private.has_any_role(array['super_admin', 'content_manager']::public.app_role[]))
  );

-- 2. Seed Fragrance Categories & Subcategories
insert into public.categories (id, name, slug, tagline, description, image_url, accent_color, display_order, is_published, seo_title, seo_description)
values
  (
    '10000000-0000-4000-8000-000000000001',
    'Meditative & Sacred',
    'meditative-sacred',
    'Sacred resins & temple classics',
    'Devotional temple blends crafted with sandalwood, loban, camphor, and traditional havan botanicals for daily prayer and contemplation.',
    '/images/cat-meditative.jpg',
    '#43213F',
    1,
    true,
    'Meditative & Sacred Agarbatti Collection | Sundaram',
    'Explore Sundaram Meditative & Sacred incense sticks in Sandalwood, Loban, Camphor, and Havan fragrances for retail and wholesale supply.'
  ),
  (
    '10000000-0000-4000-8000-000000000002',
    'Floral Essence',
    'floral-essence',
    'Fresh Indian blossoms in gentle smoke',
    'Uplifting floral incense crafted around rose, night-blooming jasmine, mogra, and delicate white lily.',
    '/images/cat-floral.jpg',
    '#D9623F',
    2,
    true,
    'Floral Essence Incense Sticks | Sundaram',
    'Discover Sundaram Floral Essence agarbatti featuring Rose, Jasmine, Mogra, and Lily fragrances.'
  ),
  (
    '10000000-0000-4000-8000-000000000003',
    'Calming & Wellness',
    'calming-wellness',
    'Botanical herbs for mindful living',
    'Clean, soothing herbal fragrances featuring lavender, lemongrass, and sage designed for serene interiors and wellness rituals.',
    '/images/cat-calming.jpg',
    '#477C70',
    3,
    true,
    'Calming & Wellness Herbal Incense | Sundaram',
    'Shop wholesale and retail Calming & Wellness incense sticks in Lavender, Lemongrass, and Sage.'
  ),
  (
    '10000000-0000-4000-8000-000000000004',
    'Exotic Woody',
    'exotic-woody',
    'Deep resinous woods & warm spices',
    'Rich, lingering woody aromas built on oudh, cedarwood, and earthy patchouli for enduring atmosphere.',
    '/images/cat-woody.jpg',
    '#C8A45D',
    4,
    true,
    'Exotic Woody Oudh & Cedar Incense | Sundaram',
    'Explore Sundaram Exotic Woody agarbatti including Oudh, Cedarwood, and Patchouli blends.'
  )
on conflict (slug) do nothing;

insert into public.subcategories (category_id, name, slug, description, display_order, is_published)
values
  ('10000000-0000-4000-8000-000000000001', 'Sandalwood', 'sandalwood', 'Warm, creamy sacred wood aroma.', 1, true),
  ('10000000-0000-4000-8000-000000000001', 'Loban', 'loban', 'Classic balsamic resin smoke for purification.', 2, true),
  ('10000000-0000-4000-8000-000000000001', 'Camphor', 'camphor', 'Crisp, clarifying aromatic uplift.', 3, true),
  ('10000000-0000-4000-8000-000000000001', 'Havan', 'havan', 'Traditional sacred herbal samagri blend.', 4, true),
  ('10000000-0000-4000-8000-000000000002', 'Rose', 'rose', 'Velvety Indian damask rose fragrance.', 1, true),
  ('10000000-0000-4000-8000-000000000002', 'Jasmine', 'jasmine', 'Sweet, lush night-blooming jasmine.', 2, true),
  ('10000000-0000-4000-8000-000000000002', 'Mogra', 'mogra', 'Intoxicating traditional Indian garland mogra.', 3, true),
  ('10000000-0000-4000-8000-000000000002', 'Lily', 'lily', 'Soft, dewy white floral delicacy.', 4, true),
  ('10000000-0000-4000-8000-000000000003', 'Lavender', 'lavender', 'Restful herbaceous floral calm.', 1, true),
  ('10000000-0000-4000-8000-000000000003', 'Lemongrass', 'lemongrass', 'Crisp citrus-green botanical freshness.', 2, true),
  ('10000000-0000-4000-8000-000000000003', 'Sage', 'sage', 'Grounding, clean purifying herbal note.', 3, true),
  ('10000000-0000-4000-8000-000000000004', 'Oudh', 'oudh', 'Deep, opulent resinous agarwood character.', 1, true),
  ('10000000-0000-4000-8000-000000000004', 'Cedarwood', 'cedarwood', 'Dry, comforting Himalayan timber warmth.', 2, true),
  ('10000000-0000-4000-8000-000000000004', 'Patchouli', 'patchouli', 'Earthy, spiced botanical depth.', 3, true)
on conflict (slug) do nothing;

-- 3. Seed Products (12 representative SKU items across all 4 categories)
with sub as (select id, slug from public.subcategories)
insert into public.products (
  id, category_id, subcategory_id, name, slug, sku,
  short_description, description, fragrance_family, fragrance_notes,
  burn_time, stick_count, stick_length, packaging_details,
  badges, status, is_featured, is_bestseller, is_new_arrival, is_published,
  show_wholesale_info, wholesale_packaging, moq, bulk_supply_available, custom_packaging_available,
  manufacturing_lead_time, supply_status, display_order
)
values
  (
    '20000000-0000-4000-8000-000000000001',
    '10000000-0000-4000-8000-000000000001',
    (select id from sub where slug = 'sandalwood'),
    'Sundaram Royal Chandan',
    'sundaram-royal-chandan',
    'SND-MED-001',
    'Creamy, grounding sandalwood masala sticks crafted for daily devotion and temple sanctums.',
    'Sundaram Royal Chandan brings forward the timeless tranquility of classic sandalwood in an even-burning stick. Carefully balanced for low smoke and lingering warmth, it serves both household pooja rooms and high-turnover retail shelves.',
    'Meditative & Sacred',
    array['Sandalwood Heart', 'Warm Milkwood', 'Subtle Vetiver'],
    '45–50 mins (approx.)',
    'Configurable per pack',
    '9 inches (standard)',
    'Protective inner pouch inside signature moisture-sealed retail carton',
    array['Bestseller', 'Signature Blend'],
    'active', true, true, false, true,
    true, 'Master Carton (Dozen & Bulk Case Packs — configurable)', 'Upon Wholesale Enquiry', true, true,
    'Scheduled per order volume', 'in_stock', 1
  ),
  (
    '20000000-0000-4000-8000-000000000002',
    '10000000-0000-4000-8000-000000000001',
    (select id from sub where slug = 'loban'),
    'Sundaram Sacred Loban',
    'sundaram-sacred-loban',
    'SND-MED-002',
    'Rich balsamic resin incense designed to evoke traditional evening dhuna rituals.',
    'Crafted around aromatic benzoin resin notes, Sundaram Sacred Loban delivers a resonant, purifying warmth ideal for sanctuaries, spiritual retailers, and festival gifting.',
    'Meditative & Sacred',
    array['Amber Loban Resin', 'Warm Benzoin', 'Gentle Spice'],
    '45–50 mins (approx.)',
    'Configurable per pack',
    '9 inches (standard)',
    'Aroma-lock foil sleeve in embossed carton',
    array['Heritage Classic'],
    'active', true, true, false, true,
    true, 'Master Carton & Wholesale Case Packs', 'Upon Wholesale Enquiry', true, true,
    'Scheduled per order volume', 'bulk_ready', 2
  ),
  (
    '20000000-0000-4000-8000-000000000003',
    '10000000-0000-4000-8000-000000000001',
    (select id from sub where slug = 'camphor'),
    'Sundaram Karpooram Mist',
    'sundaram-karpooram-mist',
    'SND-MED-003',
    'Crisp, uplifting camphor fragrance that refreshes prayer spaces and quiet rooms.',
    'Sundaram Karpooram Mist pairs bright camphor clarity with a smooth herbal base, offering an invigorating clean burn favoured during morning aarti and meditation.',
    'Meditative & Sacred',
    array['Pure Camphor Accord', 'Cooling Mint Leaf', 'White Wood'],
    '40–45 mins (approx.)',
    'Configurable per pack',
    '8–9 inches',
    'Sealed moisture-barrier retail box',
    array['Daily Puja'],
    'active', false, false, true, true,
    true, 'Wholesale Case & Retailer Counter Packs', 'Upon Wholesale Enquiry', true, false,
    'Scheduled per order volume', 'in_stock', 3
  ),
  (
    '20000000-0000-4000-8000-000000000004',
    '10000000-0000-4000-8000-000000000001',
    (select id from sub where slug = 'havan'),
    'Sundaram Samagri Havan',
    'sundaram-samagri-havan',
    'SND-MED-004',
    'Traditional havan-inspired herbal and resinous blend for auspicious occasions.',
    'Formulated to echo ceremonial havan offerings, Sundaram Samagri Havan layers sacred herbs, warm resins, and wood notes into an approachable everyday stick.',
    'Meditative & Sacred',
    array['Sacred Herbs', 'Guggul Accord', 'Warm Ashwood'],
    '45–50 mins (approx.)',
    'Configurable per pack',
    '9 inches (standard)',
    'Gold-accented heritage retail box',
    array['Festive Favourite'],
    'active', true, false, false, true,
    true, 'Festival Bulk Cases & Retail Cartons', 'Upon Wholesale Enquiry', true, true,
    'Scheduled per order volume', 'bulk_ready', 4
  ),
  (
    '20000000-0000-4000-8000-000000000005',
    '10000000-0000-4000-8000-000000000002',
    (select id from sub where slug = 'rose'),
    'Sundaram Gulab Velvet',
    'sundaram-gulab-velvet',
    'SND-FLR-001',
    'Luminous damask rose petals balanced with soft honeyed warmth.',
    'Sundaram Gulab Velvet captures the full bloom of Indian rose gardens—soft, romantic, and long-lasting without sharpness, making it a staple across supermarkets and gift hampers.',
    'Floral Essence',
    array['Damask Rose', 'Honeyed Petal', 'Soft Musk'],
    '40–45 mins (approx.)',
    'Configurable per pack',
    '9 inches (standard)',
    'Protective inner sleeve in retail display box',
    array['Bestseller'],
    'active', true, true, false, true,
    true, 'Retail Counter Display & Master Cartons', 'Upon Wholesale Enquiry', true, true,
    'Scheduled per order volume', 'in_stock', 5
  ),
  (
    '20000000-0000-4000-8000-000000000006',
    '10000000-0000-4000-8000-000000000002',
    (select id from sub where slug = 'mogra'),
    'Sundaram Temple Mogra',
    'sundaram-temple-mogra',
    'SND-FLR-002',
    'Sweet, authentic Indian mogra garland fragrance for serene evenings.',
    'Inspired by freshly woven temple mogra strands, this luminous white-floral blend fills living rooms and prayer alcoves with unmistakable natural sweetness.',
    'Floral Essence',
    array['Fresh Mogra', 'Dewy Stem', 'Creamy White Floral'],
    '40–45 mins (approx.)',
    'Configurable per pack',
    '9 inches (standard)',
    'Aroma-sealed inner pouch and rigid box',
    array['Signature Blend', 'Bestseller'],
    'active', true, true, false, true,
    true, 'Distributor Master Cases', 'Upon Wholesale Enquiry', true, true,
    'Scheduled per order volume', 'bulk_ready', 6
  ),
  (
    '20000000-0000-4000-8000-000000000007',
    '10000000-0000-4000-8000-000000000002',
    (select id from sub where slug = 'jasmine'),
    'Sundaram Night Jasmine',
    'sundaram-night-jasmine',
    'SND-FLR-003',
    'Fragrant evening jasmine crafted for graceful home and hospitality ambiance.',
    'Sundaram Night Jasmine offers an enveloping white floral trail suited to both devotional use and contemporary boutique hospitality spaces.',
    'Floral Essence',
    array['Night-Blooming Jasmine', 'Warm Nectar', 'Soft Sandal'],
    '40–45 mins (approx.)',
    'Configurable per pack',
    '9 inches (standard)',
    'Moisture-resistant printed box',
    array['New Arrival'],
    'active', false, false, true, true,
    true, 'Standard Wholesale Carton', 'Upon Wholesale Enquiry', true, false,
    'Scheduled per order volume', 'in_stock', 7
  ),
  (
    '20000000-0000-4000-8000-000000000008',
    '10000000-0000-4000-8000-000000000003',
    (select id from sub where slug = 'lavender'),
    'Sundaram Calm Lavender',
    'sundaram-calm-lavender',
    'SND-CAL-001',
    'Gentle lavender fields blended for evening wind-down and restful studios.',
    'Designed for contemporary mindfulness, yoga studios, and lifestyle retail, Sundaram Calm Lavender softens herbal lavender with a clean wood finish.',
    'Calming & Wellness',
    array['French Lavender', 'Herbal Leaf', 'Soft Cedar'],
    '40–45 mins (approx.)',
    'Configurable per pack',
    '8–9 inches',
    'Minimal botanical retail box',
    array['Wellness Edit', 'New Arrival'],
    'active', true, false, true, true,
    true, 'Wholesale & Boutique Carton Packs', 'Upon Wholesale Enquiry', true, true,
    'Scheduled per order volume', 'in_stock', 8
  ),
  (
    '20000000-0000-4000-8000-000000000009',
    '10000000-0000-4000-8000-000000000003',
    (select id from sub where slug = 'lemongrass'),
    'Sundaram Citrus Lemongrass',
    'sundaram-citrus-lemongrass',
    'SND-CAL-002',
    'Bright, refreshing lemongrass sticks for sunlit living spaces.',
    'Crisp citrus-green lemongrass brings airy clarity to interiors, offices, and wellness lounges with an uplifting, clean burn.',
    'Calming & Wellness',
    array['Fresh Lemongrass', 'Zesty Verbena', 'Clean Bamboo'],
    '40 mins (approx.)',
    'Configurable per pack',
    '8–9 inches',
    'Aroma-lock retail pack',
    array['Botanical Fresh'],
    'active', false, false, false, true,
    true, 'Standard Wholesale Case', 'Upon Wholesale Enquiry', true, false,
    'Scheduled per order volume', 'in_stock', 9
  ),
  (
    '20000000-0000-4000-8000-000000000010',
    '10000000-0000-4000-8000-000000000003',
    (select id from sub where slug = 'sage'),
    'Sundaram Herbal Sage',
    'sundaram-herbal-sage',
    'SND-CAL-003',
    'Earthy, purifying sage leaves blended for quiet focus and renewal.',
    'Sundaram Herbal Sage pairs silvery garden sage with subtle resinous undertones to bring grounded stillness to meditation and reading corners.',
    'Calming & Wellness',
    array['Garden Sage', 'Dried Rosemary', 'Light Resin'],
    '40–45 mins (approx.)',
    'Configurable per pack',
    '8–9 inches',
    'Botanical ivory & jade carton',
    array['New Arrival'],
    'active', false, false, true, true,
    true, 'Wholesale & Specialty Retail Packs', 'Upon Wholesale Enquiry', true, true,
    'Scheduled per order volume', 'made_to_order', 10
  ),
  (
    '20000000-0000-4000-8000-000000000011',
    '10000000-0000-4000-8000-000000000004',
    (select id from sub where slug = 'oudh'),
    'Sundaram Imperial Oudh',
    'sundaram-imperial-oudh',
    'SND-WDY-001',
    'Opulent agarwood and warm amber resonance for signature gifting and luxury retail.',
    'Sundaram Imperial Oudh is our flagship woody composition—layered, dignified, and deeply aromatic, engineered for discerning retail customers and corporate gifting assortments.',
    'Exotic Woody',
    array['Aged Agarwood', 'Warm Amber', 'Spiced Saffron'],
    '50–55 mins (approx.)',
    'Configurable per pack',
    '9 inches (premium masala)',
    'Gold-foiled royal plum presentation box',
    array['Premium Collection', 'Bestseller'],
    'active', true, true, false, true,
    true, 'Premium Display Box & Export Cartons', 'Upon Wholesale Enquiry', true, true,
    'Scheduled per order volume', 'bulk_ready', 11
  ),
  (
    '20000000-0000-4000-8000-000000000012',
    '10000000-0000-4000-8000-000000000004',
    (select id from sub where slug = 'patchouli'),
    'Sundaram Earthy Patchouli',
    'sundaram-earthy-patchouli',
    'SND-WDY-002',
    'Warm cedar and dark patchouli leaf crafted for lingering evening depth.',
    'Blending rich patchouli foliage with warm cedarwood, this artisanal stick offers complex warmth suited for boutique retailers and specialty distributors.',
    'Exotic Woody',
    array['Dark Patchouli', 'Cedarwood Bark', 'Warm Vetiver'],
    '45–50 mins (approx.)',
    'Configurable per pack',
    '9 inches (standard)',
    'Moisture-locked craft sleeve inside rigid carton',
    array['Artisan Reserve'],
    'active', false, false, false, true,
    true, 'Wholesale Master Carton', 'Upon Wholesale Enquiry', true, false,
    'Scheduled per order volume', 'in_stock', 12
  )
on conflict (slug) do nothing;

-- Attach primary images to seeded products
insert into public.product_images (product_id, image_url, alt_text, is_primary, sort_order)
select
  p.id,
  case
    when p.category_id = '10000000-0000-4000-8000-000000000001' then '/images/cat-meditative.jpg'
    when p.category_id = '10000000-0000-4000-8000-000000000002' then '/images/cat-floral.jpg'
    when p.category_id = '10000000-0000-4000-8000-000000000003' then '/images/cat-calming.jpg'
    else '/images/cat-woody.jpg'
  end,
  p.name || ' — Sundaram incense stick presentation',
  true,
  0
from public.products p
where not exists (
  select 1 from public.product_images pi where pi.product_id = p.id
);

-- Seed Pack Sizes & Features for every seeded product
insert into public.product_pack_sizes (product_id, label, stick_count, net_weight, packaging_type, sort_order)
select id, 'Retail Standard Box', 'Standard Retail Pack', 'Configurable', 'Moisture-sealed carton', 0 from public.products
where not exists (select 1 from public.product_pack_sizes ps where ps.product_id = products.id);

insert into public.product_pack_sizes (product_id, label, stick_count, net_weight, packaging_type, sort_order)
select id, 'Economy Family Pack', 'Value Multi-Pack', 'Configurable', 'Aroma-lock pouch & carton', 1 from public.products
where not exists (select 1 from public.product_pack_sizes ps where ps.product_id = products.id and ps.sort_order = 1);

insert into public.product_features (product_id, feature_text, sort_order)
select id, 'Consistent, steady burn profile formulated in-house', 0 from public.products
where not exists (select 1 from public.product_features pf where pf.product_id = products.id);

insert into public.product_features (product_id, feature_text, sort_order)
select id, 'Protective aroma-lock packaging to preserve fragrance shelf life', 1 from public.products
where not exists (select 1 from public.product_features pf where pf.product_id = products.id and pf.sort_order = 1);

insert into public.product_features (product_id, feature_text, sort_order)
select id, 'Available for retail display, wholesale distribution, and bulk orders', 2 from public.products
where not exists (select 1 from public.product_features pf where pf.product_id = products.id and pf.sort_order = 2);

-- 4. Seed Editable CMS Sections & Manufacturing Capabilities
insert into public.homepage_sections (section_key, eyebrow, title, subtitle, body, cta_primary_label, cta_primary_href, cta_secondary_label, cta_secondary_href, image_url, display_order)
values
  (
    'hero',
    'Sundaram • The Beauty of Devotion',
    'Where Fragrance Meets Tradition.',
    'Discover thoughtfully crafted incense fragrances inspired by nature, heritage and the art of mindful living.',
    'Manufactured in-house under the Sundaram name for discerning households, temple suppliers, retailers, and regional distributors.',
    'Explore Collections',
    '/products',
    'Become a Business Partner',
    '/wholesale',
    '/images/hero-incense.jpg',
    1
  ),
  (
    'manufacturing_intro',
    'In-House Manufacturing',
    'Crafted with Discipline, Rolled with Care.',
    'From raw botanical selection to moisture-locked retail cartons, every Sundaram stick is produced under direct quality supervision.',
    'As both brand owner and manufacturer, Sundaram oversees fragrance blending, stick uniformity, curing, and protective packaging—ensuring reliable supply and consistent aroma for every wholesale and retail partner.',
    'Explore Our Manufacturing',
    '/manufacturing',
    'Download Product Catalogue',
    '/api/catalogue/pdf',
    '/images/manufacturing-craft.jpg',
    2
  ),
  (
    'partnership_cta',
    'Wholesale & Distribution',
    'Let''s Build a Fragrant Partnership.',
    'Partner directly with the manufacturer for dependable stock availability, attractive retail presentation, and dedicated trade support.',
    'We welcome enquiries from retail shop owners, supermarkets, regional distributors, religious product stores, bulk buyers, and corporate gifting partners.',
    'Explore Business Opportunities',
    '/wholesale',
    'Request Wholesale Quote',
    '/wholesale#wholesale-form',
    '/images/packaging-wholesale.jpg',
    3
  ),
  (
    'about_story',
    'Our Brand Identity',
    'Sundaram — The Beauty of Devotion.',
    'Rooted in Indian devotional warmth and botanical refinement.',
    'Sundaram exists to honour everyday sacred and mindful moments with fragrances that feel composed, authentic, and enduring. [Admin CMS: Update this section in /admin/content with your verified founding year, location, and family heritage story.]',
    'View Collections',
    '/products',
    'Contact Our Team',
    '/contact',
    '/images/hero-incense.jpg',
    4
  )
on conflict (section_key) do nothing;

insert into public.manufacturing_capabilities (section_key, title, subtitle, description, metric_value, metric_label, image_url, step_number, display_order)
values
  ('stage_raw_materials', 'Botanical & Fragrance Selection', 'Stage 01', 'Careful selection of aromatic wood powders, resins, essential fragrance oils, and natural bamboo splints prior to blending.', 'In-House', 'Sourcing & Screening', '/images/cat-meditative.jpg', 1, 1),
  ('stage_blending', 'Precision Aroma Blending', 'Stage 02', 'Measured formulation to maintain consistent fragrance throw, balanced burn profile, and batch-to-batch repeatability.', 'Batch QA', 'Formulation Control', '/images/manufacturing-craft.jpg', 2, 2),
  ('stage_curing', 'Controlled Drying & Curing', 'Stage 03', 'Proper conditioning and moisture balance so sticks ignite cleanly and retain fragrance integrity on retail shelves.', 'Verified', 'Moisture Check', '/images/cat-woody.jpg', 3, 3),
  ('stage_packaging', 'Protective Packaging & Dispatch', 'Stage 04', 'Sealed inner sleeves, shelf-ready retail boxes, and sturdy master cartons prepared for wholesale and distributor transit.', 'B2B Ready', 'Retail & Bulk Packs', '/images/packaging-wholesale.jpg', 4, 4)
on conflict (section_key) do nothing;

-- 5. Seed Approved Sample Testimonials (editable/replaceable in Admin)
insert into public.testimonials (author_name, business_name, role_title, location, quote, partner_type, is_approved, display_order)
values
  ('Sample Trade Partner A', '[Configure Verified Partner Name in Admin]', 'Regional Distributor', 'India', 'Consistent fragrance throw across repeat cartons and packaging that stands out cleanly on retail temple and supermarket shelves.', 'Distributor', true, 1),
  ('Sample Trade Partner B', '[Configure Verified Retailer Name in Admin]', 'Retail Store Owner', 'India', 'Customers specifically return for the Sandalwood and Mogra blends because the aroma lingers gently without harsh smoke.', 'Retailer', true, 2),
  ('Sample Trade Partner C', '[Configure Verified Bulk Buyer in Admin]', 'Gifting & Institutional Buyer', 'India', 'Responsive trade coordination and dependable wholesale dispatch timelines for our seasonal gifting assortments.', 'Corporate Buyer', true, 3);

-- 6. Seed Site Settings (clearly marked placeholders ready for Admin configuration)
insert into public.site_settings (setting_key, setting_value, description, is_public)
values
  (
    'business_contact',
    '{
      "brand_name": "Sundaram",
      "tagline": "The beauty of devotion",
      "phone": "+91 00000 00000 [Update in Admin Settings]",
      "whatsapp": "+910000000000",
      "email": "trade@sundaram-example.com [Update in Admin Settings]",
      "address": "Manufacturing & Trade Office Address — Configure in Admin > Content & Settings",
      "city_state": "India",
      "business_hours": "Mon–Sat, 9:30 AM – 6:30 PM IST",
      "map_embed_url": ""
    }'::jsonb,
    'Primary public business contact details and WhatsApp configuration',
    true
  ),
  (
    'social_links',
    '{
      "instagram": "",
      "facebook": "",
      "linkedin": "",
      "youtube": ""
    }'::jsonb,
    'Official brand social media URLs',
    true
  ),
  (
    'seo_defaults',
    '{
      "site_title": "Sundaram — The Beauty of Devotion | Premium Incense Stick Manufacturer & Wholesale Supplier",
      "site_description": "Sundaram manufactures premium incense sticks (agarbatti) across Meditative & Sacred, Floral Essence, Calming & Wellness, and Exotic Woody collections for retail and wholesale partners.",
      "keywords": ["Sundaram incense", "premium agarbatti manufacturer", "wholesale incense sticks India", "sandalwood agarbatti", "masala incense supplier"]
    }'::jsonb,
    'Default SEO metadata and keywords',
    true
  )
on conflict (setting_key) do nothing;
