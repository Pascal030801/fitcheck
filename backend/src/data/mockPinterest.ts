import { PinterestBoard, PinterestPin } from '../types/models';

export const DEFAULT_USER_ID = '00000000-0000-4000-8000-000000000001';

export interface MockBoardSeed {
  id: string;
  pinterest_board_id: string;
  name: string;
  description: string;
  cover_image_url: string;
  aggregated_style_profile: { vibes: string[]; palette: string[] };
  pins: Array<{
    id: string;
    pinterest_pin_id: string;
    title: string;
    description: string;
    image_url: string;
    source_url: string;
    extracted_color_hex: string[];
    extracted_vibe_tags: string[];
    silhouette_summary: string;
  }>;
}

export const MOCK_PINTEREST_BOARDS: MockBoardSeed[] = [
  {
    id: '20000000-0000-4000-8000-000000000001',
    pinterest_board_id: 'mock-board-earth',
    name: 'Earth Tone Minimalist',
    description: 'Inspirasi gaya olive, cream, khaki, dan terracotta yang hangat untuk kulit sawo matang.',
    cover_image_url: '/sample-assets/pin-earth-minimal.svg',
    aggregated_style_profile: {
      vibes: ['earth tone', 'clean minimal', 'japanese casual'],
      palette: ['#5F6B3E', '#F3ECE0', '#C2AC88', '#B85D3B'],
    },
    pins: [
      {
        id: '30000000-0000-4000-8000-000000000001',
        pinterest_pin_id: 'mock-pin-01',
        title: 'Olive Linen & Khaki Clean Fit',
        description: 'Atasan linen olive dimasukkan sebagian ke chino khaki dengan sneakers off-white.',
        image_url: '/sample-assets/pin-earth-minimal.svg',
        source_url: 'https://www.pinterest.com/search/pins/?q=olive%20linen%20khaki%20outfit%20men',
        extracted_color_hex: ['#5F6B3E', '#C2AC88', '#EFEAE0'],
        extracted_vibe_tags: ['earth tone', 'clean minimal', 'smart casual'],
        silhouette_summary: 'Rasio 1/3 atas : 2/3 bawah dengan relaxed tapered chino se-mata kaki.',
      },
      {
        id: '30000000-0000-4000-8000-000000000002',
        pinterest_pin_id: 'mock-pin-02',
        title: 'Terracotta Boxy Hangout',
        description: 'Kaos boxy terracotta dipadukan denim indigo gelap dan sneakers putih tulang.',
        image_url: '/sample-assets/pin-hangout-terracotta.svg',
        source_url: 'https://www.pinterest.com/search/pins/?q=terracotta%20boxy%20tee%20denim%20men',
        extracted_color_hex: ['#B85D3B', '#243652', '#EFEAE0'],
        extracted_vibe_tags: ['earth tone', 'street casual', 'relaxed'],
        silhouette_summary: 'Atasan boxy sepinggul memberi ruang gerak tanpa menenggelamkan tinggi badan.',
      },
    ],
  },
  {
    id: '20000000-0000-4000-8000-000000000002',
    pinterest_board_id: 'mock-board-smart',
    name: 'Smart Casual Kantor',
    description: 'Paduan rapi navy, charcoal, off-white, dan loafer untuk kerja & meeting santai.',
    cover_image_url: '/sample-assets/pin-smart-office.svg',
    aggregated_style_profile: {
      vibes: ['smart casual', 'old money', 'formal'],
      palette: ['#1F2E47', '#F3ECE0', '#2F3338', '#4A2E1F'],
    },
    pins: [
      {
        id: '30000000-0000-4000-8000-000000000003',
        pinterest_pin_id: 'mock-pin-03',
        title: 'Navy Knit Polo Office Look',
        description: 'Knit polo navy rapi dipadu trouser charcoal dan penny loafer cokelat espresso.',
        image_url: '/sample-assets/pin-smart-office.svg',
        source_url: 'https://www.pinterest.com/search/pins/?q=navy%20knit%20polo%20charcoal%20trousers',
        extracted_color_hex: ['#1F2E47', '#2F3338', '#4A2E1F'],
        extracted_vibe_tags: ['smart casual', 'old money', 'elevated basic'],
        silhouette_summary: 'Garis vertikal tonal gelap menciptakan ilusi siluet lebih tinggi dan ramping.',
      },
      {
        id: '30000000-0000-4000-8000-000000000004',
        pinterest_pin_id: 'mock-pin-04',
        title: 'Unstructured Blazer & Oxford Cream',
        description: 'Blazer navy terbuka di atas kemeja oxford cream untuk acara formal modern.',
        image_url: '/sample-assets/pin-formal-navy.svg',
        source_url: 'https://www.pinterest.com/search/pins/?q=navy%20blazer%20cream%20oxford%20men',
        extracted_color_hex: ['#1C2A44', '#F3ECE0', '#4A2E1F'],
        extracted_vibe_tags: ['formal', 'old money', 'timeless'],
        silhouette_summary: 'Lapisan luar terbuka membingkai tubuh secara vertikal dan menonjolkan kontras cream.',
      },
    ],
  },
  {
    id: '20000000-0000-4000-8000-000000000003',
    pinterest_board_id: 'mock-board-tall',
    name: 'Proporsi Rapi & Layering',
    description: 'Teknik French tuck, potongan boxy sepinggul, dan tonal layering untuk efek tubuh jenjang.',
    cover_image_url: '/sample-assets/pin-monochrome-tall.svg',
    aggregated_style_profile: {
      vibes: ['monochrome', 'layered minimal', 'street casual'],
      palette: ['#36393F', '#D4C2A3', '#243652', '#EFEAE0'],
    },
    pins: [
      {
        id: '30000000-0000-4000-8000-000000000005',
        pinterest_pin_id: 'mock-pin-05',
        title: 'Monochrome Charcoal Vertical',
        description: 'Atasan dan celana charcoal senada dengan aksen jam kulit cognac hangat.',
        image_url: '/sample-assets/pin-monochrome-tall.svg',
        source_url: 'https://www.pinterest.com/search/pins/?q=charcoal%20monochrome%20outfit%20men',
        extracted_color_hex: ['#36393F', '#2F3338', '#8C5230'],
        extracted_vibe_tags: ['monochrome', 'minimalist', 'modern sharp'],
        silhouette_summary: 'Warna monokrom tanpa patahan warna di pinggang memaksimalkan kesan tinggi.',
      },
      {
        id: '30000000-0000-4000-8000-000000000006',
        pinterest_pin_id: 'mock-pin-06',
        title: 'Sand Overshirt Layered Casual',
        description: 'Overshirt warna sand di atas polo navy dan denim indigo untuk cuaca sejuk/mendung.',
        image_url: '/sample-assets/pin-layered-sand.svg',
        source_url: 'https://www.pinterest.com/search/pins/?q=sand%20overshirt%20navy%20layering%20men',
        extracted_color_hex: ['#D4C2A3', '#1F2E47', '#243652'],
        extracted_vibe_tags: ['layered minimal', 'japanese casual', 'smart casual'],
        silhouette_summary: 'Kontras inner gelap di balik outer terang membuat bahu terlihat tegas.',
      },
    ],
  },
];

export function buildMockBoardsAndPins(userId: string): {
  boards: PinterestBoard[];
  pins: PinterestPin[];
} {
  const now = new Date().toISOString();
  const boards: PinterestBoard[] = [];
  const pins: PinterestPin[] = [];

  for (const seed of MOCK_PINTEREST_BOARDS) {
    boards.push({
      id: seed.id,
      user_id: userId,
      pinterest_board_id: seed.pinterest_board_id,
      name: seed.name,
      description: seed.description,
      cover_image_url: seed.cover_image_url,
      source_type: 'mock',
      is_selected_for_styling: true,
      aggregated_style_profile: seed.aggregated_style_profile,
      pin_count: seed.pins.length,
      last_synced_at: now,
      created_at: now,
      updated_at: now,
    });
    for (const p of seed.pins) {
      pins.push({
        id: p.id,
        user_id: userId,
        board_id: seed.id,
        pinterest_pin_id: p.pinterest_pin_id,
        title: p.title,
        description: p.description,
        image_url: p.image_url,
        source_url: p.source_url,
        source_type: 'mock',
        extracted_color_hex: p.extracted_color_hex,
        extracted_vibe_tags: p.extracted_vibe_tags,
        silhouette_summary: p.silhouette_summary,
        ai_analysis: { source: 'mock' },
        is_included: true,
        created_at: now,
      });
    }
  }
  return { boards, pins };
}
