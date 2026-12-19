export type WardrobeCategory = 'top' | 'bottom' | 'outer' | 'shoes' | 'accessory';
export type Occasion = 'casual' | 'kerja' | 'hangout' | 'formal';
export type Weather = 'panas' | 'mendung' | 'hujan' | 'indoor_ac';
export type SourceType = 'pinterest_api' | 'manual_url' | 'manual_upload' | 'mock';

export interface HealthInfo {
  ok: boolean;
  db_mode: 'supabase_pg' | 'local_json';
  storage_mode: 'supabase_storage' | 'local_disk';
  ai_mode: string;
  pinterest_oauth: boolean;
}

export interface UserProfile {
  id: string;
  email: string;
  full_name: string;
  skin_tone: string;
  skin_undertone: string;
  height_cm: number;
  weight_kg: number;
  preferred_fits: string[];
  style_notes: string | null;
  theme_preference: 'light' | 'dark' | 'system';
}

export interface WardrobeItem {
  id: string;
  name: string;
  category: WardrobeCategory;
  sub_category: string | null;
  image_url: string;
  dominant_colors: string[];
  color_hex_palette: string[];
  pattern: string;
  fit_type: string;
  style_tags: string[];
  occasions: Occasion[];
  weather_suitability: Weather[];
  ai_raw_analysis: Record<string, unknown>;
  created_at: string;
}

export interface PinterestConnectionStatus {
  connected: boolean;
  is_mock_mode: boolean;
  oauth_configured: boolean;
  pinterest_username: string | null;
  last_synced_at: string | null;
  scopes: string[];
}

export interface PinterestPin {
  id: string;
  board_id: string;
  title: string | null;
  description: string | null;
  image_url: string;
  source_url: string | null;
  source_type: SourceType;
  extracted_color_hex: string[];
  extracted_vibe_tags: string[];
  silhouette_summary: string | null;
  is_included: boolean;
}

export interface PinterestBoard {
  id: string;
  name: string;
  description: string | null;
  cover_image_url: string | null;
  source_type: SourceType;
  is_selected_for_styling: boolean;
  pin_count: number;
  last_synced_at: string | null;
  pins?: PinterestPin[];
}

export interface OutfitRecommendationItem {
  id: string;
  wardrobe_item_id: string;
  slot: WardrobeCategory;
  styling_note: string | null;
  wardrobe_item?: WardrobeItem;
}

export interface OutfitRecommendation {
  id: string;
  board_id: string | null;
  inspired_by_pin_id: string | null;
  title: string;
  occasion: Occasion;
  weather: Weather;
  reasoning: string;
  skin_tone_note: string | null;
  proportion_tip: string | null;
  color_harmony_score: number | null;
  style_match_score: number | null;
  is_favorite: boolean;
  created_at: string;
  items: OutfitRecommendationItem[];
  inspired_by_pin?: PinterestPin | null;
  board_name?: string | null;
}
