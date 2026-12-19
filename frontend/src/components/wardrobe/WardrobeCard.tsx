'use client';

import { Pencil, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import { CATEGORY_LABELS, OCCASION_LABELS, resolveMediaUrl } from '@/lib/api';
import { Occasion, WardrobeCategory, WardrobeItem } from '@/lib/types';

interface WardrobeCardProps {
  item: WardrobeItem;
  onUpdate: (id: string, patch: Partial<WardrobeItem>) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

export function WardrobeCard({ item, onUpdate, onDelete }: WardrobeCardProps) {
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [name, setName] = useState(item.name);
  const [category, setCategory] = useState<WardrobeCategory>(item.category);
  const [fitType, setFitType] = useState(item.fit_type);
  const [colorsText, setColorsText] = useState(item.dominant_colors.join(', '));
  const [occasions, setOccasions] = useState<Occasion[]>(item.occasions);

  const toggleOccasion = (occ: Occasion) => {
    setOccasions((prev) =>
      prev.includes(occ) ? prev.filter((o) => o !== occ) : [...prev, occ]
    );
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await onUpdate(item.id, {
        name: name.trim() || item.name,
        category,
        fit_type: fitType,
        dominant_colors: colorsText
          .split(',')
          .map((c) => c.trim())
          .filter(Boolean),
        occasions,
      });
      setEditing(false);
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <div className="card-surface group overflow-hidden">
        <div className="relative aspect-[4/5] overflow-hidden bg-stone-100 dark:bg-zinc-800">
          <img
            src={resolveMediaUrl(item.image_url)}
            alt={item.name}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
          <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-stone-800 shadow-sm backdrop-blur dark:bg-zinc-900/90 dark:text-zinc-100">
            {CATEGORY_LABELS[item.category]}
          </span>
          <div className="absolute right-2.5 top-2.5 flex gap-1.5 opacity-95 sm:opacity-0 sm:transition-opacity sm:group-hover:opacity-100">
            <button
              type="button"
              onClick={() => setEditing(true)}
              aria-label="Edit item"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-stone-700 shadow-sm transition hover:text-brand dark:bg-zinc-900/90 dark:text-zinc-200"
            >
              <Pencil className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onDelete(item.id)}
              aria-label="Hapus item"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-stone-700 shadow-sm transition hover:text-rose-600 dark:bg-zinc-900/90 dark:text-zinc-200"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <div className="space-y-2.5 p-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold leading-snug">{item.name}</h3>
              <p className="text-xs capitalize text-stone-500 dark:text-zinc-400">
                {item.sub_category || item.category} · {item.fit_type.replace('_', ' ')}
              </p>
            </div>
            <div className="flex shrink-0 -space-x-1">
              {item.color_hex_palette.slice(0, 3).map((hex, i) => (
                <span
                  key={`${hex}-${i}`}
                  title={hex}
                  style={{ backgroundColor: hex }}
                  className="h-5 w-5 rounded-full border-2 border-white shadow-sm dark:border-zinc-900"
                />
              ))}
            </div>
          </div>

          <div className="flex flex-wrap gap-1">
            {item.dominant_colors.slice(0, 2).map((c) => (
              <span
                key={c}
                className="rounded-lg bg-stone-100 px-2 py-0.5 text-[10px] font-medium capitalize text-stone-600 dark:bg-zinc-800 dark:text-zinc-300"
              >
                {c}
              </span>
            ))}
            {item.style_tags.slice(0, 2).map((t) => (
              <span
                key={t}
                className="rounded-lg bg-brand/10 px-2 py-0.5 text-[10px] font-medium capitalize text-brand"
              >
                {t}
              </span>
            ))}
          </div>
        </div>
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="card-surface w-full max-w-md space-y-4 p-6">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold">Edit Detail Pakaian</h3>
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="rounded-lg p-1 text-stone-500 hover:bg-stone-100 dark:hover:bg-zinc-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="mb-1 block text-xs font-medium">Nama Item</label>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl border border-stone-200 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-800"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-medium">Kategori</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as WardrobeCategory)}
                    className="w-full rounded-xl border border-stone-200 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-800"
                  >
                    {(Object.keys(CATEGORY_LABELS) as WardrobeCategory[]).map((cat) => (
                      <option key={cat} value={cat}>
                        {CATEGORY_LABELS[cat]}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium">Potongan / Fit</label>
                  <select
                    value={fitType}
                    onChange={(e) => setFitType(e.target.value)}
                    className="w-full rounded-xl border border-stone-200 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-800"
                  >
                    <option value="slim">Slim</option>
                    <option value="regular">Regular</option>
                    <option value="relaxed_tapered">Relaxed Tapered</option>
                    <option value="boxy">Boxy</option>
                    <option value="oversized">Oversized</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium">
                  Warna Dominan (pisahkan koma)
                </label>
                <input
                  value={colorsText}
                  onChange={(e) => setColorsText(e.target.value)}
                  className="w-full rounded-xl border border-stone-200 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-800"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium">Acara Cocok</label>
                <div className="flex flex-wrap gap-2">
                  {(Object.keys(OCCASION_LABELS) as Occasion[]).map((occ) => (
                    <button
                      key={occ}
                      type="button"
                      onClick={() => toggleOccasion(occ)}
                      className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                        occasions.includes(occ)
                          ? 'bg-brand text-white'
                          : 'bg-stone-100 text-stone-600 dark:bg-zinc-800 dark:text-zinc-300'
                      }`}
                    >
                      {OCCASION_LABELS[occ]}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="rounded-xl border border-stone-200 px-4 py-2 text-xs font-medium dark:border-zinc-700"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={handleSave}
                className="rounded-xl bg-brand px-4 py-2 text-xs font-semibold text-white hover:bg-brand-hover disabled:opacity-60"
              >
                {saving ? 'Menyimpan...' : 'Simpan'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
