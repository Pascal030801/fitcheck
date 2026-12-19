'use client';

import { Sparkles } from 'lucide-react';
import { useEffect, useState } from 'react';
import { OutfitCanvasCard } from '@/components/studio/OutfitCanvasCard';
import { StylingFilters } from '@/components/studio/StylingFilters';
import { api } from '@/lib/api';
import { Occasion, OutfitRecommendation, Weather } from '@/lib/types';

export default function StudioPage() {
  const [occasion, setOccasion] = useState<Occasion>('kerja');
  const [weather, setWeather] = useState<Weather>('indoor_ac');
  const [activeBoardCount, setActiveBoardCount] = useState(0);
  const [outfits, setOutfits] = useState<OutfitRecommendation[]>([]);
  const [engine, setEngine] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api
      .listBoards()
      .then((res) =>
        setActiveBoardCount(res.boards.filter((b) => b.is_selected_for_styling).length)
      )
      .catch(() => {});

    api
      .listOutfits()
      .then((res) => {
        if (res.outfits.length > 0) {
          setOutfits(res.outfits.slice(0, 5));
        }
      })
      .catch(() => {});
  }, []);

  const runGenerate = async (shuffleSeed: number) => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.generateOutfits({
        occasion,
        weather,
        count: 4,
        shuffleSeed,
      });
      setOutfits(res.recommendations);
      setEngine(res.engine);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menghasilkan rekomendasi.');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleFavorite = async (id: string) => {
    const res = await api.toggleFavorite(id);
    setOutfits((prev) => prev.map((o) => (o.id === id ? res.outfit : o)));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Mix &amp; Match Studio</h1>
          <p className="mt-1 text-sm text-stone-500 dark:text-zinc-400">
            Rekomendasi outfit lengkap berdampingan (side-by-side) berdasarkan isi wardrobe,
            referensi board Pinterest, kulit sawo matang, dan tinggi 168 cm / 63 kg.
          </p>
        </div>
        {engine && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-stone-200/70 px-3 py-1 text-[11px] font-semibold text-stone-700 dark:bg-zinc-800 dark:text-zinc-300">
            <Sparkles className="h-3.5 w-3.5 text-brand" />
            Engine: {engine === 'gemini' ? 'Gemini AI Vision' : 'Colorimetry & Proportion AI'}
          </span>
        )}
      </div>

      <StylingFilters
        occasion={occasion}
        weather={weather}
        activeBoardCount={activeBoardCount}
        loading={loading}
        onChangeOccasion={setOccasion}
        onChangeWeather={setWeather}
        onGenerate={() => runGenerate(Math.floor(Date.now() % 1000000))}
        onShuffle={() => runGenerate(Math.floor(Math.random() * 1000000) + 1)}
      />

      {error && (
        <div className="rounded-2xl bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700 dark:bg-rose-950/40 dark:text-rose-300">
          {error}
        </div>
      )}

      {outfits.length === 0 ? (
        <div className="card-surface flex flex-col items-center justify-center px-6 py-16 text-center">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand/10 text-brand">
            <Sparkles className="h-7 w-7" />
          </div>
          <h2 className="text-base font-bold">Siap meracik kombinasi outfit Anda?</h2>
          <p className="mt-1 max-w-md text-xs text-stone-500 dark:text-zinc-400">
            Pilih acara dan cuaca di atas, lalu tekan tombol{' '}
            <strong>Generate Rekomendasi</strong> untuk menampilkan 4 set kombinasi terbaik.
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {outfits.map((outfit) => (
            <OutfitCanvasCard
              key={outfit.id}
              outfit={outfit}
              onToggleFavorite={handleToggleFavorite}
            />
          ))}
        </div>
      )}
    </div>
  );
}
