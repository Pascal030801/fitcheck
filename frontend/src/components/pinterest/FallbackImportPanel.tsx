'use client';

import { Link2, Loader2, Upload } from 'lucide-react';
import { useState } from 'react';
import { api } from '@/lib/api';

interface FallbackImportPanelProps {
  onImported: () => void;
}

export function FallbackImportPanel({ onImported }: FallbackImportPanelProps) {
  const [tab, setTab] = useState<'url' | 'upload'>('url');
  const [url, setUrl] = useState('');
  const [title, setTitle] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const handleImportUrl = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim()) return;
    setLoading(true);
    setMessage(null);
    try {
      await api.importPinUrl({ url: url.trim(), title: title.trim() || undefined });
      setUrl('');
      setTitle('');
      setMessage({ type: 'ok', text: 'Referensi dari link berhasil ditambahkan ke board Manual!' });
      onImported();
    } catch (err) {
      setMessage({
        type: 'err',
        text: err instanceof Error ? err.message : 'Gagal mengimpor URL.',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleImportFile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return;
    setLoading(true);
    setMessage(null);
    try {
      await api.importPinUpload(file, title.trim() || undefined);
      setFile(null);
      setTitle('');
      setMessage({ type: 'ok', text: 'Gambar referensi berhasil diunggah & dianalisis!' });
      onImported();
    } catch (err) {
      setMessage({
        type: 'err',
        text: err instanceof Error ? err.message : 'Gagal mengunggah gambar.',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card-surface p-5 sm:p-6">
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-bold">Opsi Fallback (Tanpa API / Sandbox)</h2>
          <p className="text-xs text-stone-500 dark:text-zinc-400">
            Tambahkan inspirasi outfit manual lewat link URL Pinterest atau upload screenshot langsung.
          </p>
        </div>

        <div className="inline-flex rounded-xl bg-stone-100 p-1 dark:bg-zinc-800">
          <button
            type="button"
            onClick={() => {
              setTab('url');
              setMessage(null);
            }}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              tab === 'url'
                ? 'bg-white text-stone-900 shadow-sm dark:bg-zinc-900 dark:text-zinc-100'
                : 'text-stone-500 dark:text-zinc-400'
            }`}
          >
            <Link2 className="h-3.5 w-3.5" />
            Input Link URL
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('upload');
              setMessage(null);
            }}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              tab === 'upload'
                ? 'bg-white text-stone-900 shadow-sm dark:bg-zinc-900 dark:text-zinc-100'
                : 'text-stone-500 dark:text-zinc-400'
            }`}
          >
            <Upload className="h-3.5 w-3.5" />
            Upload Manual
          </button>
        </div>
      </div>

      {tab === 'url' ? (
        <form onSubmit={handleImportUrl} className="grid gap-3 sm:grid-cols-12">
          <input
            type="url"
            required
            placeholder="https://www.pinterest.com/pin/... atau URL gambar langsung"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            className="rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-sm dark:border-zinc-700 dark:bg-zinc-800 sm:col-span-6"
          />
          <input
            type="text"
            placeholder="Judul gaya (opsional)"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-sm dark:border-zinc-700 dark:bg-zinc-800 sm:col-span-4"
          />
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-hover disabled:opacity-60 sm:col-span-2"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Tambah'}
          </button>
        </form>
      ) : (
        <form onSubmit={handleImportFile} className="grid gap-3 sm:grid-cols-12">
          <input
            type="file"
            required
            accept="image/*"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
            className="rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs file:mr-3 file:rounded-lg file:border-0 file:bg-brand/10 file:px-3 file:py-1.5 file:font-semibold file:text-brand dark:border-zinc-700 dark:bg-zinc-800 sm:col-span-6"
          />
          <input
            type="text"
            placeholder="Judul gaya (opsional)"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-sm dark:border-zinc-700 dark:bg-zinc-800 sm:col-span-4"
          />
          <button
            type="submit"
            disabled={loading || !file}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-hover disabled:opacity-60 sm:col-span-2"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Unggah'}
          </button>
        </form>
      )}

      {message && (
        <p
          className={`mt-3 rounded-xl px-3.5 py-2 text-xs font-medium ${
            message.type === 'ok'
              ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300'
              : 'bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300'
          }`}
        >
          {message.text}
        </p>
      )}
    </div>
  );
}
