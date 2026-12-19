'use client';

import { Heart, Palette, Pin, Ruler, Sparkles, Trash2 } from 'lucide-react';
import {
  CATEGORY_LABELS,
  OCCASION_LABELS,
  resolveMediaUrl,
  WEATHER_LABELS,
} from '@/lib/api';
import { OutfitRecommendation, WardrobeCategory } from '@/lib/types';

interface OutfitCanvasCardProps {
  outfit: OutfitRecommendation;
  onToggleFavorite: (id: string) => void;
  onDelete?: (id: string) => void;
}

const SLOT_ORDER: WardrobeCategory[] = ['top', 'outer', 'bottom', 'shoes', 'accessory'];

export function OutfitCanvasCard({
  outfit,
  onToggleFavorite,
  onDelete,
}: OutfitCanvasCardProps) {
  const orderedItems = [...outfit.items].sort(
    (a, b) => SLOT_ORDER.indexOf(a.slot) - SLOT_ORDER.indexOf(b.slot)
  );

  return (
    <article className="card-surface overflow-hidden">
      {/* Header */}
      <div className="flex flex-col gap-3 border-b border-stone-200/80 p-5 dark:border-zinc-800 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-lg font-bold tracking-tight">{outfit.title}</h3>
            <span className="rounded-full bg-stone-100 px-2.5 py-0.5 text-[11px] font-semibold text-stone-700 dark:bg-zinc-800 dark:text-zinc-200">
              {OCCASION_LABELS[outfit.occasion]}
            </span>
            <span className="rounded-full bg-sky-50 px-2.5 py-0.5 text-[11px] font-medium text-sky-700 dark:bg-sky-950/50 dark:text-sky-300">
              {WEATHER_LABELS[outfit.weather]}
            </span>
          </div>
          {outfit.inspired_by_pin && (
            <p className="mt-1.5 flex items-center gap-1.5 text-xs text-stone-500 dark:text-zinc-400">
              <Pin className="h-3.5 w-3.5 text-brand" />
              Terinspirasi dari:{' '}
              <span className="font-medium text-stone-700 dark:text-zinc-200">
                {outfit.inspired_by_pin.title}
              </span>
              {outfit.board_name ? ` (${outfit.board_name})` : ''}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {outfit.color_harmony_score !== null && (
            <span className="rounded-xl bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800 dark:bg-amber-950/40 dark:text-amber-300">
              Warna {outfit.color_harmony_score}%
            </span>
          )}
          {outfit.style_match_score !== null && (
            <span className="rounded-xl bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300">
              Match {outfit.style_match_score}%
            </span>
          )}
          <button
            type="button"
            onClick={() => onToggleFavorite(outfit.id)}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
              outfit.is_favorite
                ? 'bg-rose-500 text-white shadow-sm shadow-rose-500/25'
                : 'border border-stone-200 bg-white text-stone-700 hover:border-rose-300 hover:text-rose-600 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200'
            }`}
          >
            <Heart className={`h-3.5 w-3.5 ${outfit.is_favorite ? 'fill-current' : ''}`} />
            {outfit.is_favorite ? 'Favorit' : 'Simpan ke Favorit'}
          </button>
          {onDelete && (
            <button
              type="button"
              onClick={() => onDelete(outfit.id)}
              aria-label="Hapus outfit"
              className="flex h-8 w-8 items-center justify-center rounded-xl border border-stone-200 text-stone-500 transition hover:border-rose-300 hover:text-rose-600 dark:border-zinc-700 dark:text-zinc-400"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Side-by-Side Outfit Canvas */}
      <div className="p-5">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {orderedItems.map((entry) => {
            const w = entry.wardrobe_item;
            if (!w) return null;
            return (
              <div
                key={entry.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-stone-200/80 bg-stone-50/70 dark:border-zinc-800 dark:bg-zinc-800/40"
              >
                <div className="relative aspect-[4/5] bg-stone-100 dark:bg-zinc-800">
                  <img
                    src={resolveMediaUrl(w.image_url)}
                    alt={w.name}
                    className="h-full w-full object-cover"
                  />
                  <span className="absolute left-2 top-2 rounded-full bg-white/90 px-2 py-0.5 text-[10px] font-semibold text-stone-800 shadow-sm dark:bg-zinc-900/90 dark:text-zinc-100">
                    {CATEGORY_LABELS[entry.slot]}
                  </span>
                </div>
                <div className="flex flex-1 flex-col gap-1 p-2.5">
                  <div className="flex items-start justify-between gap-1.5">
                    <p className="text-xs font-semibold leading-tight">{w.name}</p>
                    {w.color_hex_palette[0] && (
                      <span
                        style={{ backgroundColor: w.color_hex_palette[0] }}
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 rounded-full border border-white shadow-sm dark:border-zinc-700"
                      />
                    )}
                  </div>
                  {entry.styling_note && (
                    <p className="mt-auto pt-1 text-[10px] leading-snug text-stone-500 dark:text-zinc-400">
                      {entry.styling_note}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* AI Reasoning + Skin Tone + Proportion Tips */}
        <div className="mt-5 grid gap-3 md:grid-cols-3">
          <div className="rounded-2xl bg-stone-50 p-3.5 dark:bg-zinc-800/50">
            <p className="mb-1 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-stone-500 dark:text-zinc-400">
              <Sparkles className="h-3.5 w-3.5 text-brand" />
              Kenapa Cocok
            </p>
            <p className="text-xs leading-relaxed text-stone-700 dark:text-zinc-200">
              {outfit.reasoning}
            </p>
          </div>

          {outfit.skin_tone_note && (
            <div className="rounded-2xl bg-amber-50/70 p-3.5 dark:bg-amber-950/25">
              <p className="mb-1 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-amber-800 dark:text-amber-300">
                <Palette className="h-3.5 w-3.5" />
                Kulit Sawo Matang
              </p>
              <p className="text-xs leading-relaxed text-amber-950/85 dark:text-amber-100/90">
                {outfit.skin_tone_note}
              </p>
            </div>
          )}

          {outfit.proportion_tip && (
            <div className="rounded-2xl bg-emerald-50/70 p-3.5 dark:bg-emerald-950/25">
              <p className="mb-1 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-emerald-800 dark:text-emerald-300">
                <Ruler className="h-3.5 w-3.5" />
                Tips Proporsi 168cm / 63kg
              </p>
              <p className="text-xs leading-relaxed text-emerald-950/85 dark:text-emerald-100/90">
                {outfit.proportion_tip}
              </p>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
