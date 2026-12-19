export type WardrobeCategory = 'top' | 'bottom' | 'outer' | 'shoes' | 'accessory';
export type Occasion = 'casual' | 'kerja' | 'hangout' | 'formal';
export type Weather = 'panas' | 'mendung' | 'hujan' | 'indoor_ac';
export type SourceType = 'pinterest_api' | 'manual_url' | 'manual_upload' | 'mock';
export type ThemePreference = 'light' | 'dark' | 'system';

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
  theme_preference: ThemePreference;
  created_at: string;
  updated_at: string;
}

export interface PinterestConnection {
  id: string;
  user_id: string;
  pinterest_user_id: string | null;
  pinterest_username: string | null;
  access_token_encrypted: string | null;
  refresh_token_encrypted: string | null;
  token_expires_at: string | null;
  scopes: string[];
  is_mock_mode: boolean;
  last_synced_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface PinterestConnectionStatus {
  connected: boolean;
  is_mock_mode: boolean;
  oauth_configured: boolean;
  pinterest_username: string | null;
  last_synced_at: string | null;
  scopes: string[];
}

export interface WardrobeItem {
  id: string;
  user_id: string;
  name: string;
  category: WardrobeCategory;
  sub_category: string | null;
  image_url: string;
  thumbnail_url: string | null;
  dominant_colors: string[];
  color_hex_palette: string[];
  pattern: string;
  fit_type: string;
  style_tags: string[];
  occasions: Occasion[];
  weather_suitability: Weather[];
  ai_raw_analysis: Record<string, unknown>;
  is_active: boolean;
  wear_count: number;
  created_at: string;
  updated_at: string;
}

export interface PinterestBoard {
  id: string;
  user_id: string;
  pinterest_board_id: string | null;
  name: string;
  description: string | null;
  cover_image_url: string | null;
  source_type: SourceType;
  is_selected_for_styling: boolean;
  aggregated_style_profile: Record<string, unknown>;
  pin_count: number;
  last_synced_at: string | null;
  created_at: string;
  updated_at: string;
  pins?: PinterestPin[];
}

export interface PinterestPin {
  id: string;
  user_id: string;
  board_id: string;
  pinterest_pin_id: string | null;
  title: string | null;
  description: string | null;
  image_url: string;
  source_url: string | null;
  source_type: SourceType;
  extracted_color_hex: string[];
  extracted_vibe_tags: string[];
  silhouette_summary: string | null;
  ai_analysis: Record<string, unknown>;
  is_included: boolean;
  created_at: string;
}

export interface OutfitRecommendationItem {
  id: string;
  recommendation_id: string;
  wardrobe_item_id: string;
  slot: WardrobeCategory;
  styling_note: string | null;
  wardrobe_item?: WardrobeItem;
}

export interface OutfitRecommendation {
  id: string;
  user_id: string;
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
  updated_at: string;
  items: OutfitRecommendationItem[];
  inspired_by_pin?: PinterestPin | null;
  board_name?: string | null;
}

export interface GenerateOutfitInput {
  occasion: Occasion;
  weather: Weather;
  count?: number;
  shuffleSeed?: number;
  boardIds?: string[];
}
