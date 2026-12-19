import path from 'path';
import { capabilities, env } from '../config/env';
import {
  PINTEREST_PIN_ANALYSIS_PROMPT,
  WARDROBE_ANALYSIS_PROMPT,
} from '../prompts/wardrobeAnalysis.prompt';
import { Occasion, WardrobeCategory, Weather } from '../types/models';

export interface AnalyzedWardrobeMetadata {
  name: string;
  category: WardrobeCategory;
  sub_category: string;
  dominant_colors: string[];
  color_hex_palette: string[];
  pattern: string;
  fit_type: string;
  style_tags: string[];
  occasions: Occasion[];
  weather_suitability: Weather[];
  ai_raw_analysis: Record<string, unknown>;
}

export interface AnalyzedPinMetadata {
  title: string;
  extracted_color_hex: string[];
  extracted_vibe_tags: string[];
  silhouette_summary: string;
  ai_analysis: Record<string, unknown>;
}

const VALID_CATEGORIES: WardrobeCategory[] = ['top', 'bottom', 'outer', 'shoes', 'accessory'];
const VALID_OCCASIONS: Occasion[] = ['casual', 'kerja', 'hangout', 'formal'];
const VALID_WEATHERS: Weather[] = ['panas', 'mendung', 'hujan', 'indoor_ac'];

const COLOR_MAP: Array<{ keys: string[]; name: string; hex: string[] }> = [
  { keys: ['olive', 'hijau', 'army', 'sage', 'green'], name: 'olive green', hex: ['#5F6B3E', '#4A542F'] },
  { keys: ['terracotta', 'rust', 'bata', 'orange', 'burnt'], name: 'terracotta', hex: ['#B85D3B', '#96472B'] },
  { keys: ['cream', 'krem', 'ivory', 'offwhite', 'off-white', 'putih', 'white'], name: 'cream', hex: ['#F3ECE0', '#DFD3BF'] },
  { keys: ['navy', 'biru', 'blue', 'dongker'], name: 'navy', hex: ['#1F2E47', '#162235'] },
  { keys: ['indigo', 'denim', 'jeans'], name: 'indigo', hex: ['#243652', '#1A273D'] },
  { keys: ['khaki', 'sand', 'beige', 'coklat muda', 'tan'], name: 'khaki', hex: ['#C2AC88', '#A68F6B'] },
  { keys: ['brown', 'coklat', 'cokelat', 'espresso', 'cognac', 'mocca'], name: 'espresso brown', hex: ['#4A2E1F', '#8C5230'] },
  { keys: ['charcoal', 'abu', 'grey', 'gray', 'slate'], name: 'charcoal', hex: ['#36393F', '#23252A'] },
  { keys: ['black', 'hitam', 'noir'], name: 'black', hex: ['#202124', '#383A40'] },
  { keys: ['burgundy', 'maroon', 'merah', 'red', 'wine'], name: 'burgundy', hex: ['#6E2C36', '#4E1D25'] },
];

function extractJsonObject(text: string): Record<string, unknown> | null {
  try {
    return JSON.parse(text) as Record<string, unknown>;
  } catch {
    const match = text.match(/\{[\s\S]*\}/);
    if (!match) return null;
    try {
      return JSON.parse(match[0]) as Record<string, unknown>;
    } catch {
      return null;
    }
  }
}

async function callGeminiVision(
  prompt: string,
  buffer: Buffer,
  mimeType: string
): Promise<Record<string, unknown> | null> {
  if (!capabilities.hasGeminiKey) return null;
  if (mimeType === 'image/svg+xml') return null;

  try {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${env.geminiModel}:generateContent?key=${env.geminiApiKey}`;
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              { text: prompt },
              {
                inlineData: {
                  mimeType: mimeType || 'image/jpeg',
                  data: buffer.toString('base64'),
                },
              },
            ],
          },
        ],
        generationConfig: {
          temperature: 0.2,
          responseMimeType: 'application/json',
        },
      }),
    });

    if (!res.ok) {
      console.warn('[Vision] Gemini API status:', res.status);
      return null;
    }
    const payload = (await res.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const rawText = payload.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) return null;
    return extractJsonObject(rawText);
  } catch (err) {
    console.warn('[Vision] Gagal memanggil Gemini Vision:', err);
    return null;
  }
}

function heuristicWardrobeAnalysis(
  originalName: string,
  buffer: Buffer,
  manualCategory?: WardrobeCategory
): AnalyzedWardrobeMetadata {
  const stem = path.basename(originalName, path.extname(originalName));
  const normalized = stem.toLowerCase().replace(/[-_]+/g, ' ');

  let category: WardrobeCategory = manualCategory || 'top';
  if (!manualCategory) {
    if (/(celana|chino|trouser|pant|jeans|denim|short|rok|skirt)/.test(normalized)) {
      category = 'bottom';
    } else if (/(jaket|jacket|blazer|coat|outer|overshirt|cardigan|hoodie|vest|rompi)/.test(normalized)) {
      category = 'outer';
    } else if (/(sepatu|shoe|sneaker|loafer|boot|sandal|flat)/.test(normalized)) {
      category = 'shoes';
    } else if (/(jam|watch|belt|ikat|topi|cap|hat|tas|bag|kacamata|kalung|gelang|acc)/.test(normalized)) {
      category = 'accessory';
    } else {
      category = 'top';
    }
  }

  let matchedColor = COLOR_MAP.find((c) => c.keys.some((k) => normalized.includes(k)));
  if (!matchedColor) {
    // Gunakan hash sederhana dari ukuran/isi file agar pilihan warna konsisten per gambar
    const checksum = buffer.length > 0 ? buffer[0] + buffer[buffer.length - 1] : stem.length;
    matchedColor = COLOR_MAP[checksum % COLOR_MAP.length];
  }

  const labelByCategory: Record<WardrobeCategory, string> = {
    top: 'Atasan',
    bottom: 'Bawahan',
    outer: 'Luaran',
    shoes: 'Sepatu',
    accessory: 'Aksesori',
  };

  const prettyName = stem
    .replace(/[-_]+/g, ' ')
    .replace(/\b\w/g, (m) => m.toUpperCase())
    .trim();

  const occasionsByCategory: Record<WardrobeCategory, Occasion[]> = {
    top: ['casual', 'hangout', 'kerja'],
    bottom: ['casual', 'kerja', 'hangout'],
    outer: ['kerja', 'hangout', 'casual'],
    shoes: ['casual', 'kerja', 'hangout'],
    accessory: ['casual', 'kerja', 'hangout', 'formal'],
  };

  const weatherByCategory: Record<WardrobeCategory, Weather[]> = {
    top: ['panas', 'mendung', 'indoor_ac'],
    bottom: ['panas', 'mendung', 'hujan', 'indoor_ac'],
    outer: ['mendung', 'hujan', 'indoor_ac'],
    shoes: ['panas', 'mendung', 'indoor_ac'],
    accessory: ['panas', 'mendung', 'hujan', 'indoor_ac'],
  };

  return {
    name: prettyName.length >= 3 && !/^[0-9a-f-]{12,}$/i.test(prettyName)
      ? prettyName
      : `${labelByCategory[category]} ${matchedColor.name.replace(/\b\w/g, (m) => m.toUpperCase())}`,
    category,
    sub_category: category === 'top' ? 'shirt' : category === 'bottom' ? 'trouser' : category,
    dominant_colors: [matchedColor.name],
    color_hex_palette: matchedColor.hex,
    pattern: /(stripe|garis)/.test(normalized)
      ? 'striped'
      : /(plaid|kotak)/.test(normalized)
      ? 'plaid'
      : 'solid',
    fit_type: /(boxy)/.test(normalized)
      ? 'boxy'
      : /(slim)/.test(normalized)
      ? 'slim'
      : /(oversiz)/.test(normalized)
      ? 'oversized'
      : category === 'bottom'
      ? 'relaxed_tapered'
      : 'regular',
    style_tags: ['earth tone', 'smart casual', 'clean minimal'],
    occasions: occasionsByCategory[category],
    weather_suitability: weatherByCategory[category],
    ai_raw_analysis: {
      engine: 'heuristic_fallback',
      note: 'Metadata diekstrak otomatis secara lokal. Isi GEMINI_API_KEY di .env untuk ekstraksi AI Vision langsung dari piksel foto.',
    },
  };
}

export async function analyzeWardrobeImage(
  buffer: Buffer,
  mimeType: string,
  originalName: string,
  manualCategory?: WardrobeCategory
): Promise<AnalyzedWardrobeMetadata> {
  const aiResult = await callGeminiVision(WARDROBE_ANALYSIS_PROMPT, buffer, mimeType);
  if (aiResult) {
    const rawCat = String(aiResult.category || '').toLowerCase() as WardrobeCategory;
    const category =
      manualCategory || (VALID_CATEGORIES.includes(rawCat) ? rawCat : 'top');
    const occasions = Array.isArray(aiResult.occasions)
      ? (aiResult.occasions
          .map((o) => String(o).toLowerCase())
          .filter((o): o is Occasion => VALID_OCCASIONS.includes(o as Occasion)))
      : (['casual', 'hangout'] as Occasion[]);
    const weather = Array.isArray(aiResult.weather_suitability)
      ? (aiResult.weather_suitability
          .map((w) => String(w).toLowerCase())
          .filter((w): w is Weather => VALID_WEATHERS.includes(w as Weather)))
      : (['panas', 'indoor_ac'] as Weather[]);

    return {
      name: String(aiResult.name || path.basename(originalName, path.extname(originalName))),
      category,
      sub_category: String(aiResult.sub_category || category),
      dominant_colors: Array.isArray(aiResult.dominant_colors)
        ? aiResult.dominant_colors.map(String).slice(0, 3)
        : ['neutral'],
      color_hex_palette: Array.isArray(aiResult.color_hex_palette)
        ? aiResult.color_hex_palette.map(String).filter((h) => /^#[0-9a-fA-F]{6}$/.test(h)).slice(0, 3)
        : ['#5F6B3E'],
      pattern: String(aiResult.pattern || 'solid'),
      fit_type: String(aiResult.fit_type || 'regular'),
      style_tags: Array.isArray(aiResult.style_tags)
        ? aiResult.style_tags.map(String).slice(0, 5)
        : ['smart casual'],
      occasions: occasions.length ? occasions : ['casual', 'hangout'],
      weather_suitability: weather.length ? weather : ['panas', 'indoor_ac'],
      ai_raw_analysis: { engine: env.geminiModel, ...aiResult },
    };
  }

  return heuristicWardrobeAnalysis(originalName, buffer, manualCategory);
}

export async function analyzePinterestPinImage(
  buffer: Buffer | null,
  mimeType: string,
  hintTitle?: string
): Promise<AnalyzedPinMetadata> {
  if (buffer) {
    const aiResult = await callGeminiVision(PINTEREST_PIN_ANALYSIS_PROMPT, buffer, mimeType);
    if (aiResult) {
      return {
        title: String(hintTitle || aiResult.title || 'Inspirasi Gaya Pinterest'),
        extracted_color_hex: Array.isArray(aiResult.extracted_color_hex)
          ? aiResult.extracted_color_hex
              .map(String)
              .filter((h) => /^#[0-9a-fA-F]{6}$/.test(h))
              .slice(0, 4)
          : ['#5F6B3E', '#F3ECE0', '#C2AC88'],
        extracted_vibe_tags: Array.isArray(aiResult.extracted_vibe_tags)
          ? aiResult.extracted_vibe_tags.map(String).slice(0, 4)
          : ['smart casual', 'earth tone'],
        silhouette_summary: String(
          aiResult.silhouette_summary ||
            'Proporsi bersih dengan potongan regular/tapered dan lapisan seimbang.'
        ),
        ai_analysis: { engine: env.geminiModel, ...aiResult },
      };
    }
  }

  const lower = (hintTitle || '').toLowerCase();
  const palette = /(formal|blazer|navy|kantor)/.test(lower)
    ? ['#1F2E47', '#F3ECE0', '#2F3338']
    : /(monochrome|black|charcoal|hitam)/.test(lower)
    ? ['#36393F', '#2F3338', '#EFEAE0']
    : ['#5F6B3E', '#C2AC88', '#F3ECE0'];

  const vibes = /(formal|blazer|kantor|office)/.test(lower)
    ? ['smart casual', 'old money', 'formal']
    : /(street|hangout|boxy|denim)/.test(lower)
    ? ['street casual', 'earth tone', 'relaxed']
    : ['earth tone', 'clean minimal', 'smart casual'];

  return {
    title: hintTitle?.trim() || 'Referensi Gaya Manual',
    extracted_color_hex: palette,
    extracted_vibe_tags: vibes,
    silhouette_summary:
      'Referensi siluet rapi dengan keseimbangan warna hangat cocok untuk kulit sawo matang.',
    ai_analysis: { engine: 'heuristic_fallback' },
  };
}
