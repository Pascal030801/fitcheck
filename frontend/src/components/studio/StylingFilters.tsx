'use client';

import { Loader2, Shuffle, Sparkles } from 'lucide-react';
import { OCCASION_LABELS, WEATHER_LABELS } from '@/lib/api';
import { Occasion, Weather } from '@/lib/types';

interface StylingFiltersProps {
  occasion: Occasion;
  weather: Weather;
  activeBoardCount: number;
  loading: boolean;
  onChangeOccasion: (occ: Occasion) => void;
  onChangeWeather: (w: Weather) => void;
  onGenerate: () => void;
  onShuffle: () => void;
}

export function StylingFilters({
  occasion,
  weather,
  activeBoardCount,
  loading,
  onChangeOccasion,
  onChangeWeather,
  onGenerate,
  onShuffle,
}: StylingFiltersProps) {
  return (
    <div className="card-surface space-y-5 p-5 sm:p-6">
      <div className="grid gap-5 md:grid-cols-2">
        <div>
          <p className="mb-2.5 text-xs font-semibold uppercase tracking-wide text-stone-500 dark:text-zinc-400">
            Acara / Kesempatan
          </p>
          <div className="flex flex-wrap gap-2">
            {(Object.keys(OCCASION_LABELS) as Occasion[]).map((occ) => (
              <button
                key={occ}
                type="button"
                onClick={() => onChangeOccasion(occ)}
                className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                  occasion === occ
                    ? 'bg-brand text-white shadow-sm shadow-brand/25'
                    : 'bg-stone-100 text-stone-700 hover:bg-stone-200 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700'
                }`}
              >
                {OCCASION_LABELS[occ]}
              </button>
            ))}
          </div>
        </div>

        <div>
          <p className="mb-2.5 text-xs font-semibold uppercase tracking-wide text-stone-500 dark:text-zinc-400">
            Cuaca / Suhu
          </p>
          <div className="flex flex-wrap gap-2">
            {(Object.keys(WEATHER_LABELS) as Weather[]).map((w) => (
              <button
                key={w}
                type="button"
                onClick={() => onChangeWeather(w)}
                className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                  weather === w
                    ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900'
                    : 'bg-stone-100 text-stone-700 hover:bg-stone-200 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700'
                }`}
              >
                {WEATHER_LABELS[w]}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-3 border-t border-stone-200/80 pt-4 dark:border-zinc-800 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-stone-500 dark:text-zinc-400">
          Mengacu pada{' '}
          <span className="font-semibold text-stone-800 dark:text-zinc-200">
            {activeBoardCount} board Pinterest aktif
          </span>{' '}
          + profil <span className="font-semibold text-brand">Sawo Matang · 168cm · 63kg</span>
        </p>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={loading}
            onClick={onShuffle}
            className="inline-flex items-center gap-2 rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-xs font-semibold text-stone-800 transition hover:border-brand/50 hover:text-brand disabled:opacity-60 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
          >
            <Shuffle className="h-4 w-4" />
            Acak / Shuffle
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={onGenerate}
            className="inline-flex items-center gap-2 rounded-xl bg-brand px-5 py-2.5 text-xs font-semibold text-white shadow-sm shadow-brand/25 transition hover:bg-brand-hover disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Meracik Outfit...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                Generate Rekomendasi
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
