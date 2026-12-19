import { Occasion, PinterestPin, UserProfile, WardrobeItem, Weather } from '../types/models';

export function buildOutfitMatchingPrompt(params: {
  user: UserProfile;
  wardrobe: WardrobeItem[];
  pins: PinterestPin[];
  occasion: Occasion;
  weather: Weather;
  count: number;
  shuffleSeed: number;
}): string {
  const { user, wardrobe, pins, occasion, weather, count, shuffleSeed } = params;

  const compactWardrobe = wardrobe.map((w) => ({
    id: w.id,
    name: w.name,
    category: w.category,
    sub_category: w.sub_category,
    colors: w.dominant_colors,
    hex: w.color_hex_palette,
    fit: w.fit_type,
    styles: w.style_tags,
    occasions: w.occasions,
    weather: w.weather_suitability,
  }));

  const compactPins = pins.map((p) => ({
    id: p.id,
    board_id: p.board_id,
    title: p.title,
    colors_hex: p.extracted_color_hex,
    vibes: p.extracted_vibe_tags,
    silhouette: p.silhouette_summary,
  }));

  return `
Anda adalah personal stylist profesional untuk aplikasi "FitCheck".
Tugas Anda: susun tepat ${count} rekomendasi outfit LENGKAP yang berbeda-beda (variasi seed: ${shuffleSeed}) dari katalog wardrobe milik pengguna, mengacu pada referensi gaya Pinterest mereka.

=== PROFIL FISIK PENGGUNA (WAJIB DIPERHATIKAN) ===
- Warna Kulit: ${user.skin_tone.replace('_', ' ')} (Undertone: ${user.skin_undertone})
  * Panduan Sawo Matang / Warm-Neutral Undertone: Prioritaskan earth tones (olive, terracotta, cream/off-white, khaki, sand, cognac, espresso brown), navy, charcoal, forest green, atau burgundy hangat. Hindari putih silau atau cokelat pucat yang terlalu mirip warna kulit tanpa layer kontras (off-white / navy / charcoal).
- Tinggi / Berat Badan: ${user.height_cm} cm / ${user.weight_kg} kg
  * Panduan Proporsi (${user.height_cm} cm / ${user.weight_kg} kg): Terapkan rasio visual 1/3 atas : 2/3 bawah agar kaki tampak lebih jenjang. Rekomendasikan French tuck / tucked-in untuk kemeja, atasan boxy/regular pas sepinggul (bukan oversized panjang), celana relaxed-tapered/straight se-mata kaki tanpa tumpukan kain, atau layering terbuka / monokrom vertikal.
- Preferensi Fit: ${user.preferred_fits.join(', ')}
- Catatan Gaya: ${user.style_notes || '-'}

=== FILTER KONTEKS ===
- Acara/Kesempatan: ${occasion}
- Cuaca: ${weather}

=== REFERENSI PIN PINTEREST AKTIF ===
${JSON.stringify(compactPins, null, 2)}

=== KATALOG DIGITAL WARDROBE ===
${JSON.stringify(compactWardrobe, null, 2)}

=== ATURAN OUTPUT ===
1. Hanya gunakan ID dari katalog wardrobe di atas. Jangan mengarang item baru!
2. Setiap outfit WAJIB memiliki minimal 1 "top", 1 "bottom", dan 1 "shoes". Tambahkan "outer" bila sesuai cuaca/acara (terutama mendung/hujan/indoor_ac/formal/kerja) dan "accessory" bila relevan.
3. Hubungkan setiap outfit ke "inspired_by_pin_id" dan "board_id" dari referensi Pinterest yang paling relevan.
4. Seluruh teks dalam Bahasa Indonesia yang ringkas, stylish, dan aplikatif.
5. Kembalikan JSON murni (tanpa markdown) dengan struktur:
{
  "outfits": [
    {
      "title": "Nama singkat outfit (maks 5 kata)",
      "board_id": "UUID board atau null",
      "inspired_by_pin_id": "UUID pin atau null",
      "reasoning": "Alasan singkat 2 kalimat mengenai keselarasan warna & kecocokan dengan referensi Pinterest",
      "skin_tone_note": "Penjelasan spesifik kenapa palet ini membuat kulit sawo matang tampak cerah & tidak kusam",
      "proportion_tip": "Tips spesifik proporsi untuk tinggi ${user.height_cm} cm / ${user.weight_kg} kg",
      "color_harmony_score": 88,
      "style_match_score": 92,
      "items": [
        { "wardrobe_item_id": "UUID", "slot": "top", "styling_note": "Mis. French tuck rapi / gulung lengan 2 lipatan" }
      ]
    }
  ]
}
`.trim();
}
