'use client';

import { BookHeart, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { OutfitCanvasCard } from '@/components/studio/OutfitCanvasCard';
import { api, OCCASION_LABELS } from '@/lib/api';
import { Occasion, OutfitRecommendation } from '@/lib/types';

export default function SavedOutfitsPage() {
  const [outfits, setOutfits] = useState<OutfitRecommendation[]>([]);
  const [occasion, setOccasion] = useState<Occasion | ''>('');
  const [loading, setLoading] = useState(true);

  const fetchSaved = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.listOutfits({ favorite: true, occasion });
      setOutfits(res.outfits);
    } finally {
      setLoading(false);
    }
  }, [occasion]);

  useEffect(() => {
    fetchSaved();
  }, [fetchSaved]);

  const handleToggleFavorite = async (id: string) => {
    await api.toggleFavorite(id, false);
    setOutfits((prev) => prev.filter((o) => o.id !== id));
  };

  const handleDelete = async (id: string) => {
    await api.deleteOutfit(id);
    setOutfits((prev) => prev.filter((o) => o.id !== id));
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Saved Outfits</h1>
        <p className="mt-1 text-sm text-stone-500 dark:text-zinc-400">
          Koleksi kombinasi outfit favorit yang sudah Anda simpan dari Mix &amp; Match Studio.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setOccasion('')}
          className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
            occasion === ''
              ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900'
              : 'border border-stone-200 bg-white text-stone-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300'
          }`}
        >
          Semua
        </button>
        {(Object.keys(OCCASION_LABELS) as Occasion[]).map((occ) => (
          <button
            key={occ}
            type="button"
            onClick={() => setOccasion(occ)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
              occasion === occ
                ? 'bg-brand text-white'
                : 'border border-stone-200 bg-white text-stone-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300'
            }`}
          >
            {OCCASION_LABELS[occ]}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-14 text-stone-500">
          <Loader2 className="mr-2 h-5 w-5 animate-spin" />
          Memuat outfit favorit...
        </div>
      ) : outfits.length === 0 ? (
        <div className="card-surface flex flex-col items-center justify-center px-6 py-16 text-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-500 dark:bg-rose-950/40">
            <BookHeart className="h-6 w-6" />
          </div>
          <p className="text-sm font-bold">Belum ada outfit favorit tersimpan</p>
          <p className="mt-1 text-xs text-stone-500 dark:text-zinc-400">
            Simpan kombinasi favorit Anda dari halaman Mix &amp; Match Studio.
          </p>
          <Link
            href="/studio"
            className="mt-4 rounded-xl bg-brand px-4 py-2 text-xs font-semibold text-white hover:bg-brand-hover"
          >
            Buka Mix &amp; Match Studio
          </Link>
        </div>
      ) : (
        <div className="space-y-5">
          {outfits.map((outfit) => (
            <OutfitCanvasCard
              key={outfit.id}
              outfit={outfit}
              onToggleFavorite={handleToggleFavorite}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
}
