-- =========================================================
-- FITCHECK — SEED DATA DEMO (IDEMPOTENT)
-- Jalankan di Supabase SQL Editor setelah schema.sql
-- =========================================================

-- 1. Default Demo User (Profil: Sawo Matang, Warm Undertone, 168 cm, 63 kg)
INSERT INTO users (
    id, email, password_hash, full_name,
    skin_tone, skin_undertone, height_cm, weight_kg,
    preferred_fits, style_notes, theme_preference
) VALUES (
    '00000000-0000-4000-8000-000000000001',
    'demo@fitcheck.local',
    'demo-local-only-not-for-prod',
    'Raka Pratama',
    'sawo_matang',
    'warm',
    168,
    63.0,
    ARRAY['regular', 'relaxed_tapered'],
    'Utamakan earth tone, kontras bersih untuk kulit sawo matang, dan proporsi 1/3 : 2/3 agar terlihat lebih jenjang.',
    'system'
)
ON CONFLICT (email) DO NOTHING;

-- 2. Koneksi Pinterest Mock Mode
INSERT INTO pinterest_connections (
    id, user_id, pinterest_user_id, pinterest_username,
    is_mock_mode, last_synced_at
) VALUES (
    '00000000-0000-4000-8000-000000000010',
    '00000000-0000-4000-8000-000000000001',
    'mock-user-01',
    'fitcheck_demo_style',
    TRUE,
    NOW()
)
ON CONFLICT (user_id) DO NOTHING;

-- 3. Digital Wardrobe Items (13 item lengkap untuk 4 kategori acara & berbagai cuaca)
INSERT INTO wardrobe_items (
    id, user_id, name, category, sub_category, image_url,
    dominant_colors, color_hex_palette, pattern, fit_type,
    style_tags, occasions, weather_suitability, ai_raw_analysis
) VALUES
(
    '10000000-0000-4000-8000-000000000001',
    '00000000-0000-4000-8000-000000000001',
    'Kemeja Linen Olive', 'top', 'linen shirt', '/sample-assets/top-linen-olive.svg',
    ARRAY['olive green'], ARRAY['#5F6B3E', '#4A542F'], 'textured', 'regular',
    ARRAY['earth tone', 'smart casual', 'breathable', 'minimalist'],
    ARRAY['casual', 'hangout', 'kerja'], ARRAY['panas', 'mendung', 'indoor_ac'],
    '{"source":"seed","note":"Sangat flattering untuk undertone hangat kulit sawo matang."}'::jsonb
),
(
    '10000000-0000-4000-8000-000000000002',
    '00000000-0000-4000-8000-000000000001',
    'Kemeja Oxford Cream', 'top', 'oxford shirt', '/sample-assets/top-oxford-cream.svg',
    ARRAY['cream', 'off-white'], ARRAY['#F3ECE0', '#DFD3BF'], 'solid', 'regular',
    ARRAY['clean minimal', 'smart casual', 'old money', 'timeless'],
    ARRAY['kerja', 'formal', 'hangout', 'casual'], ARRAY['panas', 'mendung', 'indoor_ac', 'hujan'],
    '{"source":"seed","note":"Warna off-white hangat lebih natural di kulit sawo matang daripada putih silau."}'::jsonb
),
(
    '10000000-0000-4000-8000-000000000003',
    '00000000-0000-4000-8000-000000000001',
    'Knit Polo Navy', 'top', 'knit polo', '/sample-assets/top-polo-navy.svg',
    ARRAY['navy'], ARRAY['#1F2E47', '#162235'], 'textured', 'regular',
    ARRAY['smart casual', 'clean minimal', 'elevated basic'],
    ARRAY['kerja', 'hangout', 'casual'], ARRAY['indoor_ac', 'mendung', 'panas'],
    '{"source":"seed","note":"Navy gelap memberi kontras tegas dan kesan rapi."}'::jsonb
),
(
    '10000000-0000-4000-8000-000000000004',
    '00000000-0000-4000-8000-000000000001',
    'Kaos Boxy Terracotta', 'top', 'boxy tee', '/sample-assets/top-tee-terracotta.svg',
    ARRAY['terracotta'], ARRAY['#B85D3B', '#96472B'], 'solid', 'boxy',
    ARRAY['earth tone', 'street casual', 'relaxed'],
    ARRAY['casual', 'hangout'], ARRAY['panas', 'mendung'],
    '{"source":"seed","note":"Potongan boxy sepinggul ideal untuk proporsi 168 cm / 63 kg."}'::jsonb
),
(
    '10000000-0000-4000-8000-000000000005',
    '00000000-0000-4000-8000-000000000001',
    'Kemeja Poplin Charcoal', 'top', 'dress shirt', '/sample-assets/top-shirt-charcoal.svg',
    ARRAY['charcoal'], ARRAY['#36393F', '#23252A'], 'solid', 'slim',
    ARRAY['monochrome', 'formal', 'modern sharp'],
    ARRAY['kerja', 'formal', 'hangout'], ARRAY['indoor_ac', 'hujan', 'mendung'],
    '{"source":"seed","note":"Mudah dipadukan secara tonal untuk ilusi siluet lebih tinggi."}'::jsonb
),
(
    '10000000-0000-4000-8000-000000000006',
    '00000000-0000-4000-8000-000000000001',
    'Chino Tapered Khaki', 'bottom', 'chinos', '/sample-assets/bottom-chino-khaki.svg',
    ARRAY['khaki', 'sand'], ARRAY['#C2AC88', '#A68F6B'], 'solid', 'relaxed_tapered',
    ARRAY['earth tone', 'smart casual', 'clean minimal'],
    ARRAY['casual', 'kerja', 'hangout'], ARRAY['panas', 'mendung', 'indoor_ac'],
    '{"source":"seed","note":"Potongan relaxed tapered tanpa tumpukan kain di mata kaki."}'::jsonb
),
(
    '10000000-0000-4000-8000-000000000007',
    '00000000-0000-4000-8000-000000000001',
    'Ankle Trouser Charcoal', 'bottom', 'pleated trouser', '/sample-assets/bottom-trouser-charcoal.svg',
    ARRAY['charcoal'], ARRAY['#2F3338', '#1F2226'], 'solid', 'regular',
    ARRAY['monochrome', 'smart casual', 'formal', 'minimalist'],
    ARRAY['kerja', 'formal', 'hangout'], ARRAY['indoor_ac', 'mendung', 'hujan', 'panas'],
    '{"source":"seed","note":"Panjang se-mata kaki menciptakan efek kaki lebih jenjang."}'::jsonb
),
(
    '10000000-0000-4000-8000-000000000008',
    '00000000-0000-4000-8000-000000000001',
    'Selvedge Denim Indigo', 'bottom', 'straight jeans', '/sample-assets/bottom-denim-indigo.svg',
    ARRAY['indigo', 'dark denim'], ARRAY['#243652', '#1A273D'], 'solid', 'regular',
    ARRAY['japanese casual', 'street casual', 'timeless'],
    ARRAY['casual', 'hangout'], ARRAY['mendung', 'hujan', 'indoor_ac', 'panas'],
    '{"source":"seed","note":"Denim gelap rapi tanpa whisker berlebihan cocok untuk badan proporsional."}'::jsonb
),
(
    '10000000-0000-4000-8000-000000000009',
    '00000000-0000-4000-8000-000000000001',
    'Overshirt Twill Sand', 'outer', 'overshirt', '/sample-assets/outer-overshirt-sand.svg',
    ARRAY['sand', 'cream'], ARRAY['#D4C2A3', '#B8A27F'], 'textured', 'boxy',
    ARRAY['earth tone', 'layered minimal', 'japanese casual'],
    ARRAY['casual', 'hangout', 'kerja'], ARRAY['mendung', 'hujan', 'indoor_ac'],
    '{"source":"seed","note":"Layering ringan sepinggul tanpa memotong proporsi kaki."}'::jsonb
),
(
    '10000000-0000-4000-8000-000000000010',
    '00000000-0000-4000-8000-000000000001',
    'Blazer Unstructured Navy', 'outer', 'blazer', '/sample-assets/outer-blazer-navy.svg',
    ARRAY['navy'], ARRAY['#1C2A44', '#131D30'], 'solid', 'regular',
    ARRAY['formal', 'smart casual', 'old money'],
    ARRAY['kerja', 'formal'], ARRAY['indoor_ac', 'hujan', 'mendung'],
    '{"source":"seed","note":"Bahu natural yang tegas dan panjang pas di bawah pinggul."}'::jsonb
),
(
    '10000000-0000-4000-8000-000000000011',
    '00000000-0000-4000-8000-000000000001',
    'Sneakers Kulit Off-White', 'shoes', 'minimal sneakers', '/sample-assets/shoes-sneaker-offwhite.svg',
    ARRAY['off-white', 'cream'], ARRAY['#EFEAE0', '#CFC5B4'], 'solid', 'regular',
    ARRAY['clean minimal', 'smart casual', 'street casual'],
    ARRAY['casual', 'hangout', 'kerja'], ARRAY['panas', 'mendung', 'indoor_ac'],
    '{"source":"seed","note":"Sol tipis rapi memberi kesan clean & ringan."}'::jsonb
),
(
    '10000000-0000-4000-8000-000000000012',
    '00000000-0000-4000-8000-000000000001',
    'Penny Loafer Espresso', 'shoes', 'loafers', '/sample-assets/shoes-loafer-brown.svg',
    ARRAY['espresso brown'], ARRAY['#4A2E1F', '#321E14'], 'solid', 'regular',
    ARRAY['old money', 'formal', 'smart casual', 'earth tone'],
    ARRAY['kerja', 'formal', 'hangout'], ARRAY['panas', 'mendung', 'hujan', 'indoor_ac'],
    '{"source":"seed","note":"Cokelat tua espresso menyatu hangat dengan kulit sawo matang."}'::jsonb
),
(
    '10000000-0000-4000-8000-000000000013',
    '00000000-0000-4000-8000-000000000001',
    'Jam Kulit Cognac', 'accessory', 'watch', '/sample-assets/acc-watch-leather.svg',
    ARRAY['cognac brown', 'gold'], ARRAY['#8C5230', '#C9A96E'], 'solid', 'regular',
    ARRAY['timeless', 'smart casual', 'formal', 'earth tone'],
    ARRAY['casual', 'kerja', 'hangout', 'formal'], ARRAY['panas', 'mendung', 'hujan', 'indoor_ac'],
    '{"source":"seed","note":"Aksen logam emas hangat sangat cocok dengan warm undertone."}'::jsonb
)
ON CONFLICT (id) DO NOTHING;

-- 4. Pinterest Boards (3 Board Referensi Mock)
INSERT INTO pinterest_boards (
    id, user_id, pinterest_board_id, name, description, cover_image_url,
    source_type, is_selected_for_styling, aggregated_style_profile, pin_count, last_synced_at
) VALUES
(
    '20000000-0000-4000-8000-000000000001',
    '00000000-0000-4000-8000-000000000001',
    'mock-board-earth',
    'Earth Tone Minimalist',
    'Inspirasi gaya olive, cream, khaki, dan terracotta yang hangat untuk kulit sawo matang.',
    '/sample-assets/pin-earth-minimal.svg',
    'mock', TRUE,
    '{"vibes":["earth tone","clean minimal","japanese casual"],"palette":["#5F6B3E","#F3ECE0","#C2AC88","#B85D3B"]}'::jsonb,
    2, NOW()
),
(
    '20000000-0000-4000-8000-000000000002',
    '00000000-0000-4000-8000-000000000001',
    'mock-board-smart',
    'Smart Casual Kantor',
    'Paduan rapi navy, charcoal, off-white, dan loafer untuk kerja & meeting santai.',
    '/sample-assets/pin-smart-office.svg',
    'mock', TRUE,
    '{"vibes":["smart casual","old money","formal"],"palette":["#1F2E47","#F3ECE0","#2F3338","#4A2E1F"]}'::jsonb,
    2, NOW()
),
(
    '20000000-0000-4000-8000-000000000003',
    '00000000-0000-4000-8000-000000000001',
    'mock-board-tall',
    'Proporsi Rapi & Layering',
    'Teknik French tuck, potongan boxy sepinggul, dan tonal layering untuk efek tubuh jenjang.',
    '/sample-assets/pin-monochrome-tall.svg',
    'mock', TRUE,
    '{"vibes":["monochrome","layered minimal","street casual"],"palette":["#36393F","#D4C2A3","#243652","#EFEAE0"]}'::jsonb,
    2, NOW()
)
ON CONFLICT (user_id, pinterest_board_id) DO NOTHING;

-- 5. Pinterest Pins (6 Pin Referensi Outfit)
INSERT INTO pinterest_pins (
    id, user_id, board_id, pinterest_pin_id, title, description,
    image_url, source_url, source_type,
    extracted_color_hex, extracted_vibe_tags, silhouette_summary, is_included
) VALUES
(
    '30000000-0000-4000-8000-000000000001',
    '00000000-0000-4000-8000-000000000001',
    '20000000-0000-4000-8000-000000000001',
    'mock-pin-01',
    'Olive Linen & Khaki Clean Fit',
    'Atasan linen olive dimasukkan sebagian ke chino khaki dengan sneakers off-white.',
    '/sample-assets/pin-earth-minimal.svg',
    'https://www.pinterest.com/search/pins/?q=olive%20linen%20khaki%20outfit%20men',
    'mock',
    ARRAY['#5F6B3E', '#C2AC88', '#EFEAE0'],
    ARRAY['earth tone', 'clean minimal', 'smart casual'],
    'Rasio 1/3 atas : 2/3 bawah dengan relaxed tapered chino se-mata kaki.',
    TRUE
),
(
    '30000000-0000-4000-8000-000000000002',
    '00000000-0000-4000-8000-000000000001',
    '20000000-0000-4000-8000-000000000001',
    'mock-pin-02',
    'Terracotta Boxy Hangout',
    'Kaos boxy terracotta dipadukan denim indigo gelap dan sneakers putih tulang.',
    '/sample-assets/pin-hangout-terracotta.svg',
    'https://www.pinterest.com/search/pins/?q=terracotta%20boxy%20tee%20denim%20men',
    'mock',
    ARRAY['#B85D3B', '#243652', '#EFEAE0'],
    ARRAY['earth tone', 'street casual', 'relaxed'],
    'Atasan boxy sepinggul memberi ruang gerak tanpa menenggelamkan tinggi badan.',
    TRUE
),
(
    '30000000-0000-4000-8000-000000000003',
    '00000000-0000-4000-8000-000000000001',
    '20000000-0000-4000-8000-000000000002',
    'mock-pin-03',
    'Navy Knit Polo Office Look',
    'Knit polo navy rapi dipadu trouser charcoal dan penny loafer cokelat espresso.',
    '/sample-assets/pin-smart-office.svg',
    'https://www.pinterest.com/search/pins/?q=navy%20knit%20polo%20charcoal%20trousers',
    'mock',
    ARRAY['#1F2E47', '#2F3338', '#4A2E1F'],
    ARRAY['smart casual', 'old money', 'elevated basic'],
    'Garis vertikal tonal gelap menciptakan ilusi siluet lebih tinggi dan ramping.',
    TRUE
),
(
    '30000000-0000-4000-8000-000000000004',
    '00000000-0000-4000-8000-000000000001',
    '20000000-0000-4000-8000-000000000002',
    'mock-pin-04',
    'Unstructured Blazer & Oxford Cream',
    'Blazer navy terbuka di atas kemeja oxford cream untuk acara formal modern.',
    '/sample-assets/pin-formal-navy.svg',
    'https://www.pinterest.com/search/pins/?q=navy%20blazer%20cream%20oxford%20men',
    'mock',
    ARRAY['#1C2A44', '#F3ECE0', '#4A2E1F'],
    ARRAY['formal', 'old money', 'timeless'],
    'Lapisan luar terbuka membingkai tubuh secara vertikal dan menonjolkan kontras cream.',
    TRUE
),
(
    '30000000-0000-4000-8000-000000000005',
    '00000000-0000-4000-8000-000000000001',
    '20000000-0000-4000-8000-000000000003',
    'mock-pin-05',
    'Monochrome Charcoal Vertical',
    'Atasan dan celana charcoal senada dengan aksen jam kulit cognac hangat.',
    '/sample-assets/pin-monochrome-tall.svg',
    'https://www.pinterest.com/search/pins/?q=charcoal%20monochrome%20outfit%20men',
    'mock',
    ARRAY['#36393F', '#2F3338', '#8C5230'],
    ARRAY['monochrome', 'minimalist', 'modern sharp'],
    'Warna monokrom tanpa patahan warna di pinggang memaksimalkan kesan tinggi.',
    TRUE
),
(
    '30000000-0000-4000-8000-000000000006',
    '00000000-0000-4000-8000-000000000001',
    '20000000-0000-4000-8000-000000000003',
    'mock-pin-06',
    'Sand Overshirt Layered Casual',
    'Overshirt warna sand di atas polo navy dan denim indigo untuk cuaca sejuk/mendung.',
    '/sample-assets/pin-layered-sand.svg',
    'https://www.pinterest.com/search/pins/?q=sand%20overshirt%20navy%20layering%20men',
    'mock',
    ARRAY['#D4C2A3', '#1F2E47', '#bbcdeaff'],
    ARRAY['layered minimal', 'japanese casual', 'smart casual'],
    'Kontras inner gelap di balik outer terang membuat bahu terlihat tegas.',
    TRUE
)
ON CONFLICT (board_id, pinterest_pin_id) DO NOTHING;
