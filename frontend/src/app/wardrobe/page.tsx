'use client';

import { Loader2, Search } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { UploadDropzone } from '@/components/wardrobe/UploadDropzone';
import { WardrobeCard } from '@/components/wardrobe/WardrobeCard';
import { api, CATEGORY_LABELS } from '@/lib/api';
import { WardrobeCategory, WardrobeItem } from '@/lib/types';

export default function WardrobePage() {
  const [items, setItems] = useState<WardrobeItem[]>([]);
  const [category, setCategory] = useState<WardrobeCategory | ''>('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchItems = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.listWardrobe({ category, search });
      setItems(res.items);
    } finally {
      setLoading(false);
    }
  }, [category, search]);

  useEffect(() => {
    const t = setTimeout(fetchItems, 180);
    return () => clearTimeout(t);
  }, [fetchItems]);

  const handleUpdate = async (id: string, patch: Partial<WardrobeItem>) => {
    const res = await api.updateWardrobeItem(id, patch);
    setItems((prev) => prev.map((it) => (it.id === id ? res.item : it)));
  };

  const handleDelete = async (id: string) => {
    await api.deleteWardrobeItem(id);
    setItems((prev) => prev.filter((it) => it.id !== id));
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Digital Wardrobe</h1>
        <p className="mt-1 text-sm text-stone-500 dark:text-zinc-400">
          Unggah foto baju, celana, outer, sepatu, atau aksesori Anda. AI Vision akan
          mengekstrak warna dominan, kategori, dan tag gayanya otomatis.
        </p>
      </div>

      <UploadDropzone
        onUploaded={() => {
          fetchItems();
        }}
      />

      {/* Filter & Search Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setCategory('')}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
              category === ''
                ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900'
                : 'bg-white text-stone-600 border border-stone-200 hover:border-brand/50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300'
            }`}
          >
            Semua
          </button>
          {(Object.keys(CATEGORY_LABELS) as WardrobeCategory[]).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                category === cat
                  ? 'bg-brand text-white'
                  : 'bg-white text-stone-600 border border-stone-200 hover:border-brand/50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300'
              }`}
            >
              {CATEGORY_LABELS[cat]}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
          <input
            type="text"
            placeholder="Cari warna, nama, gaya..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-stone-200 bg-white py-2 pl-9 pr-3 text-xs dark:border-zinc-700 dark:bg-zinc-900"
          />
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-16 text-stone-500">
          <Loader2 className="mr-2 h-5 w-5 animate-spin" />
          Memuat lemari digital...
        </div>
      ) : items.length === 0 ? (
        <div className="card-surface p-10 text-center">
          <p className="text-sm font-medium">Tidak ada item yang cocok dengan filter.</p>
          <p className="mt-1 text-xs text-stone-500 dark:text-zinc-400">
            Unggah foto pakaian baru melalui area drag &amp; drop di atas.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {items.map((item) => (
            <WardrobeCard
              key={item.id}
              item={item}
              onUpdate={handleUpdate}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
}
