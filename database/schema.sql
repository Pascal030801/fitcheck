-- =========================================================
-- FITCHECK — SKEMA DATABASE POSTGRESQL (SUPABASE READY)
-- Jalankan seluruh isi file ini di Supabase Dashboard -> SQL Editor
-- =========================================================

-- Aktifkan ekstensi UUID
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Fungsi otomatis untuk memperbarui kolom updated_at
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$;

-- =========================================================
-- 1. TABEL USERS (Akun + Profil Fisik untuk AI Styling)
-- =========================================================
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    full_name VARCHAR(120) NOT NULL,

    -- Profil Personalisasi Styling (default: sawo matang, 168 cm, 63 kg)
    skin_tone VARCHAR(50) NOT NULL DEFAULT 'sawo_matang',      -- sawo_matang, kuning_langsat, fair, deep
    skin_undertone VARCHAR(30) NOT NULL DEFAULT 'warm',        -- warm, neutral, cool
    height_cm SMALLINT NOT NULL DEFAULT 168 CHECK (height_cm BETWEEN 100 AND 250),
    weight_kg NUMERIC(5,2) NOT NULL DEFAULT 63.0 CHECK (weight_kg BETWEEN 30 AND 250),
    preferred_fits TEXT[] NOT NULL DEFAULT ARRAY['regular', 'relaxed_tapered'],
    style_notes TEXT,

    theme_preference VARCHAR(10) NOT NULL DEFAULT 'system' CHECK (theme_preference IN ('light', 'dark', 'system')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- =========================================================
-- 2. TABEL PINTEREST CONNECTIONS (OAuth 2.0 Token Storage)
-- =========================================================
CREATE TABLE IF NOT EXISTS pinterest_connections (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    pinterest_user_id VARCHAR(100),
    pinterest_username VARCHAR(120),
    access_token_encrypted TEXT,                               -- Terenkripsi AES-256-GCM di backend
    refresh_token_encrypted TEXT,
    token_expires_at TIMESTAMPTZ,
    scopes TEXT[] NOT NULL DEFAULT ARRAY['boards:read', 'pins:read', 'user_accounts:read'],
    is_mock_mode BOOLEAN NOT NULL DEFAULT FALSE,
    last_synced_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- =========================================================
-- 3. TABEL WARDROBE ITEMS (Lemari Pakaian Digital)
-- =========================================================
CREATE TABLE IF NOT EXISTS wardrobe_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(150) NOT NULL,                                -- Misal: "Kemeja Linen Olive"
    category VARCHAR(30) NOT NULL CHECK (
        category IN ('top', 'bottom', 'outer', 'shoes', 'accessory')
    ),
    sub_category VARCHAR(80),                                  -- Misal: "overshirt", "chinos", "sneakers"
    image_url TEXT NOT NULL,
    thumbnail_url TEXT,

    -- Metadata Ekstraksi AI Vision (bisa diedit manual oleh user)
    dominant_colors TEXT[] NOT NULL DEFAULT '{}',              -- Misal: ARRAY['olive green', 'cream']
    color_hex_palette TEXT[] NOT NULL DEFAULT '{}',            -- Misal: ARRAY['#556B2F', '#F5F5DC']
    pattern VARCHAR(50) NOT NULL DEFAULT 'solid',              -- solid, striped, plaid, graphic, textured
    fit_type VARCHAR(40) NOT NULL DEFAULT 'regular',           -- slim, regular, relaxed, boxy, oversized
    style_tags TEXT[] NOT NULL DEFAULT '{}',                   -- Misal: ARRAY['smart casual', 'earth tone', 'minimalist']
    occasions TEXT[] NOT NULL DEFAULT '{}',                    -- Misal: ARRAY['casual', 'kerja', 'hangout']
    weather_suitability TEXT[] NOT NULL DEFAULT '{}',          -- Misal: ARRAY['panas', 'mendung', 'hujan', 'indoor_ac']
    ai_raw_analysis JSONB NOT NULL DEFAULT '{}'::jsonb,

    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    wear_count INT NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- =========================================================
-- 4. TABEL PINTEREST BOARDS (Referensi Gaya per Board)
-- =========================================================
CREATE TABLE IF NOT EXISTS pinterest_boards (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    pinterest_board_id VARCHAR(120),                           -- NULL jika board manual/fallback
    name VARCHAR(150) NOT NULL,
    description TEXT,
    cover_image_url TEXT,
    source_type VARCHAR(30) NOT NULL DEFAULT 'pinterest_api' CHECK (
        source_type IN ('pinterest_api', 'manual_url', 'manual_upload', 'mock')
    ),
    is_selected_for_styling BOOLEAN NOT NULL DEFAULT TRUE,
    aggregated_style_profile JSONB NOT NULL DEFAULT '{}'::jsonb,
    pin_count INT NOT NULL DEFAULT 0,
    last_synced_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (user_id, pinterest_board_id)
);

-- =========================================================
-- 5. TABEL PINTEREST PINS (Foto Referensi Outfit)
-- =========================================================
CREATE TABLE IF NOT EXISTS pinterest_pins (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    board_id UUID NOT NULL REFERENCES pinterest_boards(id) ON DELETE CASCADE,
    pinterest_pin_id VARCHAR(120),
    title VARCHAR(255),
    description TEXT,
    image_url TEXT NOT NULL,
    source_url TEXT,
    source_type VARCHAR(30) NOT NULL DEFAULT 'pinterest_api' CHECK (
        source_type IN ('pinterest_api', 'manual_url', 'manual_upload', 'mock')
    ),

    -- Ekstraksi Gaya dari Pin oleh AI Vision
    extracted_color_hex TEXT[] NOT NULL DEFAULT '{}',
    extracted_vibe_tags TEXT[] NOT NULL DEFAULT '{}',
    silhouette_summary TEXT,
    ai_analysis JSONB NOT NULL DEFAULT '{}'::jsonb,

    is_included BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (board_id, pinterest_pin_id)
);

-- =========================================================
-- 6. TABEL OUTFIT RECOMMENDATIONS (Hasil Mix & Match)
-- =========================================================
CREATE TABLE IF NOT EXISTS outfit_recommendations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    board_id UUID REFERENCES pinterest_boards(id) ON DELETE SET NULL,
    inspired_by_pin_id UUID REFERENCES pinterest_pins(id) ON DELETE SET NULL,

    title VARCHAR(180) NOT NULL,
    occasion VARCHAR(40) NOT NULL CHECK (
        occasion IN ('casual', 'kerja', 'hangout', 'formal')
    ),
    weather VARCHAR(40) NOT NULL DEFAULT 'panas' CHECK (
        weather IN ('panas', 'mendung', 'hujan', 'indoor_ac')
    ),

    reasoning TEXT NOT NULL,
    skin_tone_note TEXT,
    proportion_tip TEXT,
    color_harmony_score SMALLINT CHECK (color_harmony_score BETWEEN 1 AND 100),
    style_match_score SMALLINT CHECK (style_match_score BETWEEN 1 AND 100),

    is_favorite BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- =========================================================
-- 7. TABEL OUTFIT RECOMMENDATION ITEMS (Slot Item per Outfit)
-- =========================================================
CREATE TABLE IF NOT EXISTS outfit_recommendation_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    recommendation_id UUID NOT NULL REFERENCES outfit_recommendations(id) ON DELETE CASCADE,
    wardrobe_item_id UUID NOT NULL REFERENCES wardrobe_items(id) ON DELETE CASCADE,
    slot VARCHAR(30) NOT NULL CHECK (
        slot IN ('top', 'bottom', 'outer', 'shoes', 'accessory')
    ),
    styling_note VARCHAR(200),
    UNIQUE (recommendation_id, wardrobe_item_id)
);

-- =========================================================
-- INDEKS PERFORMA
-- =========================================================
CREATE INDEX IF NOT EXISTS idx_wardrobe_user_category ON wardrobe_items(user_id, category) WHERE is_active = TRUE;
CREATE INDEX IF NOT EXISTS idx_wardrobe_occasions_gin ON wardrobe_items USING GIN (occasions);
CREATE INDEX IF NOT EXISTS idx_wardrobe_colors_gin ON wardrobe_items USING GIN (dominant_colors);
CREATE INDEX IF NOT EXISTS idx_pins_board_included ON pinterest_pins(board_id) WHERE is_included = TRUE;
CREATE INDEX IF NOT EXISTS idx_pins_user_id ON pinterest_pins(user_id);
CREATE INDEX IF NOT EXISTS idx_outfits_user_favorite ON outfit_recommendations(user_id, is_favorite, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_outfits_board_id ON outfit_recommendations(board_id);
CREATE INDEX IF NOT EXISTS idx_outfits_inspired_pin_id ON outfit_recommendations(inspired_by_pin_id);
CREATE INDEX IF NOT EXISTS idx_outfit_items_wardrobe_item ON outfit_recommendation_items(wardrobe_item_id);

-- =========================================================
-- TRIGGERS UPDATED_AT
-- =========================================================
DROP TRIGGER IF EXISTS trg_users_updated_at ON users;
CREATE TRIGGER trg_users_updated_at
    BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS trg_pinterest_connections_updated_at ON pinterest_connections;
CREATE TRIGGER trg_pinterest_connections_updated_at
    BEFORE UPDATE ON pinterest_connections
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS trg_wardrobe_items_updated_at ON wardrobe_items;
CREATE TRIGGER trg_wardrobe_items_updated_at
    BEFORE UPDATE ON wardrobe_items
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS trg_pinterest_boards_updated_at ON pinterest_boards;
CREATE TRIGGER trg_pinterest_boards_updated_at
    BEFORE UPDATE ON pinterest_boards
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS trg_outfit_recommendations_updated_at ON outfit_recommendations;
CREATE TRIGGER trg_outfit_recommendations_updated_at
    BEFORE UPDATE ON outfit_recommendations
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- =========================================================
-- OPSIONAL: SETUP SUPABASE STORAGE BUCKET (Uncomment jika ingin pakai)
-- =========================================================
-- INSERT INTO storage.buckets (id, name, public)
-- VALUES ('fitcheck-media', 'fitcheck-media', true)
-- ON CONFLICT (id) DO NOTHING;
--
-- CREATE POLICY "Public read fitcheck-media"
-- ON storage.objects FOR SELECT
-- USING (bucket_id = 'fitcheck-media');
--
-- CREATE POLICY "Service role write fitcheck-media"
-- ON storage.objects FOR INSERT
-- WITH CHECK (bucket_id = 'fitcheck-media');
