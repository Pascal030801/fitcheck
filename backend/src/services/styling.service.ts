import { capabilities, env } from '../config/env';
import { buildOutfitMatchingPrompt } from '../prompts/outfitMatching.prompt';
import { store } from '../repositories/store';
import {
  GenerateOutfitInput,
  Occasion,
  OutfitRecommendation,
  PinterestPin,
  UserProfile,
  WardrobeCategory,
  WardrobeItem,
  Weather,
} from '../types/models';

const SAWO_MATANG_FRIENDLY_COLORS = new Set([
  'olive green',
  'cream',
  'off-white',
  'khaki',
  'sand',
  'terracotta',
  'navy',
  'charcoal',
  'indigo',
  'dark denim',
  'espresso brown',
  'cognac brown',
  'gold',
  'burgundy',
  'forest green',
  'mustard',
]);

const LIGHT_COLORS = new Set(['cream', 'off-white', 'khaki', 'sand']);
const DARK_COLORS = new Set(['navy', 'charcoal', 'indigo', 'dark denim', 'espresso brown', 'black']);

function seededRandom(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function shuffle<T>(arr: T[], rand: () => number): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function computeColorHarmonyScore(
  items: WardrobeItem[],
  user: UserProfile
): number {
  let score = 74;
  const allColors = items.flatMap((i) => i.dominant_colors.map((c) => c.toLowerCase()));

  // Bonus warna ramah kulit sawo matang
  if (user.skin_tone.toLowerCase().includes('sawo')) {
    const friendlyHits = allColors.filter((c) => SAWO_MATANG_FRIENDLY_COLORS.has(c)).length;
    score += Math.min(14, friendlyHits * 3);
  } else {
    score += 8;
  }

  // Bonus kontras antara top & bottom (menghindari tampilan flat/kusam)
  const top = items.find((i) => i.category === 'top');
  const bottom = items.find((i) => i.category === 'bottom');
  if (top && bottom) {
    const topLight = top.dominant_colors.some((c) => LIGHT_COLORS.has(c.toLowerCase()));
    const botLight = bottom.dominant_colors.some((c) => LIGHT_COLORS.has(c.toLowerCase()));
    const topDark = top.dominant_colors.some((c) => DARK_COLORS.has(c.toLowerCase()));
    const botDark = bottom.dominant_colors.some((c) => DARK_COLORS.has(c.toLowerCase()));

    if ((topLight && botDark) || (topDark && botLight)) {
      score += 8; // Kontras bersih
    } else if (topDark && botDark) {
      score += 6; // Tonal / monokrom vertikal
    } else {
      score += 4;
    }
  }

  return Math.max(70, Math.min(98, score));
}

function computeStyleMatchScore(
  items: WardrobeItem[],
  pin: PinterestPin | null,
  occasion: Occasion,
  weather: Weather
): number {
  let score = 72;
  const itemTags = new Set(items.flatMap((i) => i.style_tags.map((t) => t.toLowerCase())));
  const occasionHits = items.filter((i) => i.occasions.includes(occasion)).length;
  const weatherHits = items.filter((i) => i.weather_suitability.includes(weather)).length;

  score += Math.min(12, occasionHits * 3);
  score += Math.min(6, weatherHits * 2);

  if (pin) {
    const vibeOverlap = pin.extracted_vibe_tags.filter((v) =>
      itemTags.has(v.toLowerCase())
    ).length;
    score += Math.min(8, vibeOverlap * 3);
  }
  return Math.max(70, Math.min(97, score));
}

function buildStylingNote(item: WardrobeItem, occasion: Occasion, user: UserProfile): string {
  if (item.category === 'top') {
    if (item.fit_type === 'boxy') {
      return `Biarkan jatuh natural sepinggul agar proporsi ${user.height_cm} cm tetap jenjang.`;
    }
    if (occasion === 'kerja' || occasion === 'formal') {
      return 'Masukkan penuh ke celana (clean tuck) untuk rasio 1/3 atas : 2/3 bawah.';
    }
    return 'Lakukan French tuck di depan untuk menonjolkan garis pinggang.';
  }
  if (item.category === 'bottom') {
    return 'Pastikan ujung celana tepat di atas mata kaki (no break / slight break).';
  }
  if (item.category === 'outer') {
    return 'Biarkan terbuka untuk menciptakan garis vertikal yang memberi ilusi lebih tinggi.';
  }
  if (item.category === 'shoes') {
    return 'Padukan dengan kaos kaki senada warna celana atau invisible sock.';
  }
  return 'Aksen minimalis hangat yang menyatukan keseluruhan palet outfit.';
}

function buildOutfitTitle(
  top: WardrobeItem,
  bottom: WardrobeItem,
  outer: WardrobeItem | undefined,
  occasion: Occasion
): string {
  const occasionLabel: Record<Occasion, string> = {
    casual: 'Casual',
    kerja: 'Smart Office',
    hangout: 'Weekend Hangout',
    formal: 'Modern Formal',
  };
  const topColor = top.dominant_colors[0] || '';
  if (outer) {
    const oName = outer.sub_category?.toLowerCase().includes('blazer') ? 'Blazer' : 'Layered';
    return `${oName} ${occasionLabel[occasion]}`;
  }
  if (topColor.includes('olive') || topColor.includes('terracotta') || topColor.includes('khaki')) {
    return `Earth-Tone ${occasionLabel[occasion]}`;
  }
  if (topColor.includes('charcoal') && bottom.dominant_colors.some((c) => c.includes('charcoal'))) {
    return `Monochrome Vertical ${occasionLabel[occasion]}`;
  }
  return `Clean ${occasionLabel[occasion]}`;
}

async function generateViaGemini(
  user: UserProfile,
  wardrobe: WardrobeItem[],
  pins: PinterestPin[],
  input: GenerateOutfitInput,
  count: number,
  seed: number
): Promise<
  Array<{
    user_id: string;
    board_id: string | null;
    inspired_by_pin_id: string | null;
    title: string;
    occasion: Occasion;
    weather: Weather;
    reasoning: string;
    skin_tone_note: string | null;
    proportion_tip: string | null;
    color_harmony_score: number;
    style_match_score: number;
    items: Array<{ wardrobe_item_id: string; slot: WardrobeCategory; styling_note: string | null }>;
  }> | null
> {
  if (!capabilities.hasGeminiKey) return null;

  try {
    const prompt = buildOutfitMatchingPrompt({
      user,
      wardrobe,
      pins,
      occasion: input.occasion,
      weather: input.weather,
      count,
      shuffleSeed: seed,
    });

    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${env.geminiModel}:generateContent?key=${env.geminiApiKey}`;
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.75,
          responseMimeType: 'application/json',
        },
      }),
    });

    if (!res.ok) return null;
    const payload = (await res.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const raw = payload.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!raw) return null;
    const parsed = JSON.parse(raw) as {
      outfits?: Array<{
        title: string;
        board_id?: string | null;
        inspired_by_pin_id?: string | null;
        reasoning: string;
        skin_tone_note?: string;
        proportion_tip?: string;
        color_harmony_score?: number;
        style_match_score?: number;
        items: Array<{ wardrobe_item_id: string; slot: WardrobeCategory; styling_note?: string }>;
      }>;
    };

    const validWardrobeIds = new Set(wardrobe.map((w) => w.id));
    const validPinIds = new Set(pins.map((p) => p.id));
    const validBoardIds = new Set(pins.map((p) => p.board_id));

    const results = (parsed.outfits || [])
      .map((o) => {
        const items = (o.items || [])
          .filter((it) => validWardrobeIds.has(it.wardrobe_item_id))
          .map((it) => ({
            wardrobe_item_id: it.wardrobe_item_id,
            slot: it.slot,
            styling_note: it.styling_note || null,
          }));
        if (items.length < 3) return null;
        return {
          user_id: user.id,
          board_id: o.board_id && validBoardIds.has(o.board_id) ? o.board_id : null,
          inspired_by_pin_id:
            o.inspired_by_pin_id && validPinIds.has(o.inspired_by_pin_id)
              ? o.inspired_by_pin_id
              : null,
          title: String(o.title || 'Rekomendasi Outfit'),
          occasion: input.occasion,
          weather: input.weather,
          reasoning: String(o.reasoning || 'Kombinasi warna dan siluet selaras dengan referensi board.'),
          skin_tone_note: o.skin_tone_note || null,
          proportion_tip: o.proportion_tip || null,
          color_harmony_score: Math.max(70, Math.min(99, Number(o.color_harmony_score || 88))),
          style_match_score: Math.max(70, Math.min(99, Number(o.style_match_score || 90))),
          items,
        };
      })
      .filter((x): x is NonNullable<typeof x> => Boolean(x));

    return results.length >= 2 ? results : null;
  } catch (err) {
    console.warn('[Styling] Gemini matching gagal, gunakan Heuristic Engine:', err);
    return null;
  }
}

export async function generateOutfitRecommendations(
  userId: string,
  input: GenerateOutfitInput
): Promise<{ engine: 'gemini' | 'heuristic'; recommendations: OutfitRecommendation[] }> {
  const user = await store.getUser(userId);
  const allWardrobe = await store.listWardrobeItems(user.id);
  const allBoards = await store.listBoardsWithPins(user.id);

  const selectedBoards = allBoards.filter((b) =>
    input.boardIds && input.boardIds.length > 0
      ? input.boardIds.includes(b.id)
      : b.is_selected_for_styling
  );
  const activePins = selectedBoards
    .flatMap((b) => b.pins || [])
    .filter((p) => p.is_included);

  const count = Math.max(3, Math.min(5, Number(input.count || 4)));
  const seed = Number(input.shuffleSeed || Date.now());

  const tops = allWardrobe.filter((w) => w.category === 'top');
  const bottoms = allWardrobe.filter((w) => w.category === 'bottom');
  const outers = allWardrobe.filter((w) => w.category === 'outer');
  const shoes = allWardrobe.filter((w) => w.category === 'shoes');
  const accessories = allWardrobe.filter((w) => w.category === 'accessory');

  if (!tops.length || !bottoms.length || !shoes.length) {
    throw new Error(
      'Digital Wardrobe minimal harus memiliki 1 Atasan (Top), 1 Bawahan (Bottom), dan 1 Sepatu (Shoes).'
    );
  }

  // 1. Coba Gemini AI Styling Engine jika GEMINI_API_KEY aktif
  const geminiOutfits = await generateViaGemini(
    user,
    allWardrobe,
    activePins,
    input,
    count,
    seed
  );
  if (geminiOutfits) {
    const saved = await store.saveOutfitRecommendations(geminiOutfits);
    return { engine: 'gemini', recommendations: saved };
  }

  // 2. Heuristic Personal Colorimetry & Proportion Styling Engine
  const rand = seededRandom(seed);
  const scoreItemForContext = (item: WardrobeItem) => {
    let s = rand() * 3; // Variasi shuffle agar setiap klik Shuffle memberi kombinasi baru
    if (item.occasions.includes(input.occasion)) s += 5;
    if (item.weather_suitability.includes(input.weather)) s += 3;
    return s;
  };

  const rankedTops = [...tops].sort((a, b) => scoreItemForContext(b) - scoreItemForContext(a));
  const rankedBottoms = [...bottoms].sort((a, b) => scoreItemForContext(b) - scoreItemForContext(a));
  const rankedOuters = [...outers].sort((a, b) => scoreItemForContext(b) - scoreItemForContext(a));
  const rankedShoes = [...shoes].sort((a, b) => scoreItemForContext(b) - scoreItemForContext(a));
  const shuffledPins = shuffle(activePins, rand);

  const shouldConsiderOuter =
    input.weather === 'mendung' ||
    input.weather === 'hujan' ||
    input.weather === 'indoor_ac' ||
    input.occasion === 'formal' ||
    input.occasion === 'kerja';

  const generated: Array<{
    user_id: string;
    board_id: string | null;
    inspired_by_pin_id: string | null;
    title: string;
    occasion: Occasion;
    weather: Weather;
    reasoning: string;
    skin_tone_note: string | null;
    proportion_tip: string | null;
    color_harmony_score: number;
    style_match_score: number;
    items: Array<{ wardrobe_item_id: string; slot: WardrobeCategory; styling_note: string | null }>;
  }> = [];

  const usedCombos = new Set<string>();

  for (let i = 0; i < count; i++) {
    let top = rankedTops[i % rankedTops.length];
    let bottom = rankedBottoms[(i + Math.floor(rand() * rankedBottoms.length)) % rankedBottoms.length];
    const shoe = rankedShoes[(i + (input.occasion === 'formal' ? 0 : Math.floor(rand() * rankedShoes.length))) % rankedShoes.length];

    // Cari kombinasi unik bila memungkinkan
    let comboKey = `${top.id}-${bottom.id}-${shoe.id}`;
    if (usedCombos.has(comboKey) && rankedBottoms.length > 1) {
      bottom = rankedBottoms[(i + 1) % rankedBottoms.length];
      comboKey = `${top.id}-${bottom.id}-${shoe.id}`;
    }
    usedCombos.add(comboKey);

    const includeOuter =
      rankedOuters.length > 0 && (shouldConsiderOuter ? i % 2 === 0 || input.occasion === 'formal' : i === 0 && input.weather !== 'panas');
    const outer = includeOuter ? rankedOuters[i % rankedOuters.length] : undefined;
    const accessory = accessories.length > 0 && i % 2 === 0 ? accessories[i % accessories.length] : undefined;

    const chosenItems = [top, ...(outer ? [outer] : []), bottom, shoe, ...(accessory ? [accessory] : [])];
    const pin = shuffledPins.length > 0 ? shuffledPins[i % shuffledPins.length] : null;
    const board = pin ? selectedBoards.find((b) => b.id === pin.board_id) || null : null;

    const colorScore = computeColorHarmonyScore(chosenItems, user);
    const styleScore = computeStyleMatchScore(chosenItems, pin, input.occasion, input.weather);

    const topColors = top.dominant_colors.join('/');
    const botColors = bottom.dominant_colors.join('/');

    const reasoning = pin
      ? `Paduan ${top.name} (${topColors}) dan ${bottom.name} (${botColors}) selaras dengan nuansa "${pin.title}" di board ${board?.name || 'Pinterest'}. Kombinasi ini pas untuk acara ${input.occasion} saat cuaca ${input.weather.replace('_', ' ')}.`
      : `Kombinasi ${top.name} dan ${bottom.name} menciptakan kontras bersih dan tekstur seimbang yang cocok untuk kebutuhan ${input.occasion} pada cuaca ${input.weather.replace('_', ' ')}.`;

    const skinToneNote =
      user.skin_tone.toLowerCase().includes('sawo')
        ? `Palet ${topColors} dipadu ${botColors}${outer ? ` dan ${outer.dominant_colors[0]}` : ''} mendukung warm undertone kulit sawo matang sehingga wajah terlihat lebih cerah, segar, dan tidak kusam.`
        : `Palet ${topColors} dan ${botColors} memberi kontras seimbang dengan warna kulit ${user.skin_tone.replace('_', ' ')} (${user.skin_undertone} undertone).`;

    const isMonochrome = top.dominant_colors.some((c) => bottom.dominant_colors.includes(c));
    const proportionTip = outer
      ? `Untuk tinggi ${user.height_cm} cm / ${user.weight_kg} kg: kenakan ${outer.name} terbuka agar garis vertikal tetap terlihat, lalu masukkan sebagian ${top.name} untuk rasio 1/3 atas : 2/3 bawah.`
      : isMonochrome
      ? `Untuk tinggi ${user.height_cm} cm / ${user.weight_kg} kg: skema tonal/monokrom senada antara atasan dan bawahan menghilangkan patahan visual di pinggang sehingga tubuh tampak lebih jenjang.`
      : `Untuk tinggi ${user.height_cm} cm / ${user.weight_kg} kg: terapkan French tuck atau pilih jatuhan atasan pas sepinggul dengan celana se-mata kaki agar kaki tampak proporsional.`;

    generated.push({
      user_id: user.id,
      board_id: board?.id || null,
      inspired_by_pin_id: pin?.id || null,
      title: buildOutfitTitle(top, bottom, outer, input.occasion),
      occasion: input.occasion,
      weather: input.weather,
      reasoning,
      skin_tone_note: skinToneNote,
      proportion_tip: proportionTip,
      color_harmony_score: colorScore,
      style_match_score: styleScore,
      items: chosenItems.map((it) => ({
        wardrobe_item_id: it.id,
        slot: it.category,
        styling_note: buildStylingNote(it, input.occasion, user),
      })),
    });
  }

  const saved = await store.saveOutfitRecommendations(generated);
  return { engine: 'heuristic', recommendations: saved };
}
