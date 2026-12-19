import {
  HealthInfo,
  Occasion,
  OutfitRecommendation,
  PinterestBoard,
  PinterestConnectionStatus,
  PinterestPin,
  UserProfile,
  WardrobeCategory,
  WardrobeItem,
  Weather,
} from './types';

export const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000'
).replace(/\/$/, '');

export function resolveMediaUrl(url: string | null | undefined): string {
  if (!url) return '';
  if (/^https?:\/\//i.test(url) || url.startsWith('data:') || url.startsWith('blob:')) {
    return url;
  }
  return `${API_BASE_URL}${url.startsWith('/') ? '' : '/'}${url}`;
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    cache: 'no-store',
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request gagal (${res.status})`);
  }
  return data as T;
}

export const api = {
  health: () => request<HealthInfo>('/api/health'),

  getProfile: () => request<{ profile: UserProfile }>('/api/profile'),
  updateProfile: (patch: Partial<UserProfile>) =>
    request<{ profile: UserProfile }>('/api/profile', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patch),
    }),

  listWardrobe: (params?: { category?: WardrobeCategory | ''; search?: string }) => {
    const q = new URLSearchParams();
    if (params?.category) q.set('category', params.category);
    if (params?.search) q.set('search', params.search);
    const qs = q.toString();
    return request<{ items: WardrobeItem[] }>(`/api/wardrobe${qs ? `?${qs}` : ''}`);
  },

  uploadWardrobe: (files: File[], category?: WardrobeCategory | '') => {
    const form = new FormData();
    files.forEach((f) => form.append('images', f));
    if (category) form.append('category', category);
    return request<{ items: WardrobeItem[]; count: number }>('/api/wardrobe/upload', {
      method: 'POST',
      body: form,
    });
  },

  updateWardrobeItem: (id: string, patch: Partial<WardrobeItem>) =>
    request<{ item: WardrobeItem }>(`/api/wardrobe/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patch),
    }),

  deleteWardrobeItem: (id: string) =>
    request<{ deleted: boolean }>(`/api/wardrobe/${id}`, { method: 'DELETE' }),

  getPinterestStatus: () =>
    request<{ status: PinterestConnectionStatus }>('/api/pinterest/status'),

  getPinterestAuthUrl: () =>
    request<{ oauth_configured: boolean; url: string | null; message?: string }>(
      '/api/pinterest/auth-url'
    ),

  syncPinterest: (forceMock = false) =>
    request<{ mode: string; status: PinterestConnectionStatus; boards: PinterestBoard[] }>(
      '/api/pinterest/sync',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ forceMock }),
      }
    ),

  listBoards: () => request<{ boards: PinterestBoard[] }>('/api/pinterest/boards'),

  toggleBoardSelected: (id: string, is_selected_for_styling: boolean) =>
    request<{ board: PinterestBoard }>(`/api/pinterest/boards/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ is_selected_for_styling }),
    }),

  togglePinIncluded: (id: string, is_included: boolean) =>
    request<{ pin: PinterestPin }>(`/api/pinterest/pins/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ is_included }),
    }),

  importPinUrl: (payload: { url: string; title?: string; board_name?: string }) =>
    request<{ pin: PinterestPin }>('/api/pinterest/fallback/url', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }),

  importPinUpload: (file: File, title?: string, boardName?: string) => {
    const form = new FormData();
    form.append('image', file);
    if (title) form.append('title', title);
    if (boardName) form.append('board_name', boardName);
    return request<{ pin: PinterestPin }>('/api/pinterest/fallback/upload', {
      method: 'POST',
      body: form,
    });
  },

  generateOutfits: (payload: {
    occasion: Occasion;
    weather: Weather;
    count?: number;
    shuffleSeed?: number;
    boardIds?: string[];
  }) =>
    request<{ engine: 'gemini' | 'heuristic'; recommendations: OutfitRecommendation[] }>(
      '/api/outfits/generate',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      }
    ),

  listOutfits: (params?: { favorite?: boolean; occasion?: Occasion | '' }) => {
    const q = new URLSearchParams();
    if (params?.favorite) q.set('favorite', 'true');
    if (params?.occasion) q.set('occasion', params.occasion);
    const qs = q.toString();
    return request<{ outfits: OutfitRecommendation[] }>(`/api/outfits${qs ? `?${qs}` : ''}`);
  },

  toggleFavorite: (id: string, is_favorite?: boolean) =>
    request<{ outfit: OutfitRecommendation }>(`/api/outfits/${id}/favorite`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ is_favorite }),
    }),

  deleteOutfit: (id: string) =>
    request<{ deleted: boolean }>(`/api/outfits/${id}`, { method: 'DELETE' }),
};

export const CATEGORY_LABELS: Record<WardrobeCategory, string> = {
  top: 'Atasan',
  bottom: 'Bawahan',
  outer: 'Luaran',
  shoes: 'Sepatu',
  accessory: 'Aksesori',
};

export const OCCASION_LABELS: Record<Occasion, string> = {
  casual: 'Casual',
  kerja: 'Kerja',
  hangout: 'Hangout',
  formal: 'Formal',
};

export const WEATHER_LABELS: Record<Weather, string> = {
  panas: 'Panas / Tropis',
  mendung: 'Mendung / Sejuk',
  hujan: 'Hujan',
  indoor_ac: 'Indoor AC',
};
