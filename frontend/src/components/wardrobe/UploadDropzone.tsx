'use client';

import { Loader2, Sparkles, UploadCloud, X } from 'lucide-react';
import { useRef, useState } from 'react';
import { api, CATEGORY_LABELS } from '@/lib/api';
import { WardrobeCategory, WardrobeItem } from '@/lib/types';

interface UploadDropzoneProps {
  onUploaded: (items: WardrobeItem[]) => void;
}

export function UploadDropzone({ onUploaded }: UploadDropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [files, setFiles] = useState<Array<{ file: File; preview: string }>>([]);
  const [categoryOverride, setCategoryOverride] = useState<WardrobeCategory | ''>('');
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const addFiles = (incoming: FileList | null) => {
    if (!incoming) return;
    setError(null);
    setSuccessMsg(null);
    const next: Array<{ file: File; preview: string }> = [];
    Array.from(incoming).forEach((file) => {
      if (file.type.startsWith('image/')) {
        next.push({ file, preview: URL.createObjectURL(file) });
      }
    });
    setFiles((prev) => [...prev, ...next].slice(0, 12));
  };

  const removeFile = (idx: number) => {
    setFiles((prev) => {
      URL.revokeObjectURL(prev[idx].preview);
      return prev.filter((_, i) => i !== idx);
    });
  };

  const handleUpload = async () => {
    if (!files.length) return;
    setUploading(true);
    setError(null);
    setSuccessMsg(null);
    try {
      const res = await api.uploadWardrobe(
        files.map((f) => f.file),
        categoryOverride
      );
      files.forEach((f) => URL.revokeObjectURL(f.preview));
      setFiles([]);
      setCategoryOverride('');
      setSuccessMsg(
        `${res.count} pakaian berhasil diunggah & dianalisis warna/kategorinya!`
      );
      onUploaded(res.items);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal mengunggah foto.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="card-surface p-5 sm:p-6">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          addFiles(e.dataTransfer.files);
        }}
        onClick={() => inputRef.current?.click()}
        className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-8 text-center transition-all ${
          dragging
            ? 'border-brand bg-brand/5 dark:bg-brand/10'
            : 'border-stone-300 bg-stone-50/70 hover:border-brand/60 hover:bg-stone-100/60 dark:border-zinc-700 dark:bg-zinc-800/40 dark:hover:border-brand/60'
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          multiple
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            addFiles(e.target.files);
            e.target.value = '';
          }}
        />
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-brand/10 text-brand">
          <UploadCloud className="h-6 w-6" />
        </div>
        <p className="text-sm font-semibold">
          Drag &amp; drop banyak foto pakaian sekaligus di sini
        </p>
        <p className="mt-1 text-xs text-stone-500 dark:text-zinc-400">
          Atau klik untuk memilih file (JPG, PNG, WEBP, SVG — maks 12 foto sekaligus).
          Warna &amp; kategori akan dideteksi otomatis oleh AI Vision.
        </p>
      </div>

      {files.length > 0 && (
        <div className="mt-5 space-y-4">
          <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
            {files.map((item, idx) => (
              <div
                key={`${item.file.name}-${idx}`}
                className="group relative aspect-[4/5] overflow-hidden rounded-xl border border-stone-200 bg-stone-100 dark:border-zinc-700 dark:bg-zinc-800"
              >
                <img
                  src={item.preview}
                  alt={item.file.name}
                  className="h-full w-full object-cover"
                />
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    removeFile(idx);
                  }}
                  className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-zinc-900/75 text-white opacity-90 transition hover:bg-rose-600"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2">
              <label
                htmlFor="cat-override"
                className="text-xs font-medium text-stone-600 dark:text-zinc-300"
              >
                Kategori:
              </label>
              <select
                id="cat-override"
                value={categoryOverride}
                onChange={(e) =>
                  setCategoryOverride(e.target.value as WardrobeCategory | '')
                }
                className="rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs font-medium dark:border-zinc-700 dark:bg-zinc-800"
              >
                <option value="">Deteksi Otomatis AI</option>
                {(Object.keys(CATEGORY_LABELS) as WardrobeCategory[]).map((cat) => (
                  <option key={cat} value={cat}>
                    {CATEGORY_LABELS[cat]}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              disabled={uploading}
              onClick={handleUpload}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-brand/25 transition hover:bg-brand-hover disabled:opacity-60"
            >
              {uploading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Menganalisis {files.length} foto...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  Unggah &amp; Analisis ({files.length})
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {error && (
        <p className="mt-3 rounded-xl bg-rose-50 px-3.5 py-2 text-xs font-medium text-rose-700 dark:bg-rose-950/40 dark:text-rose-300">
          {error}
        </p>
      )}
      {successMsg && (
        <p className="mt-3 rounded-xl bg-emerald-50 px-3.5 py-2 text-xs font-medium text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
          {successMsg}
        </p>
      )}
    </div>
  );
}
