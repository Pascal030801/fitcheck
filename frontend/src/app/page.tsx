'use client';

import {
  ArrowRight,
  BookHeart,
  Check,
  Palette,
  Pin,
  Ruler,
  Shirt,
  Sparkles,
} from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { UserProfile } from '@/lib/types';

const SAWO_MATANG_PALETTE = [
  { name: 'Olive', hex: '#5F6B3E' },
  { name: 'Cream', hex: '#F3ECE0' },
  { name: 'Terracotta', hex: '#B85D3B' },
  { name: 'Khaki', hex: '#C2AC88' },
  { name: 'Navy', hex: '#1F2E47' },
  { name: 'Charcoal', hex: '#36393F' },
  { name: 'Espresso', hex: '#4A2E1F' },
  { name: 'Burgundy', hex: '#6E2C36' },
];

export default function DashboardPage() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [stats, setStats] = useState({ wardrobe: 0, activeBoards: 0, savedOutfits: 0 });
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  const [form, setForm] = useState({
    full_name: '',
    skin_tone: 'sawo_matang',
    skin_undertone: 'warm',
    height_cm: 168,
    weight_kg: 63,
    style_notes: '',
  });

  useEffect(() => {
    Promise.all([
      api.getProfile(),
      api.listWardrobe(),
      api.listBoards(),
      api.listOutfits({ favorite: true }),
    ])
      .then(([pRes, wRes, bRes, oRes]) => {
        setProfile(pRes.profile);
        setForm({
          full_name: pRes.profile.full_name,
          skin_tone: pRes.profile.skin_tone,
          skin_undertone: pRes.profile.skin_undertone,
          height_cm: pRes.profile.height_cm,
          weight_kg: pRes.profile.weight_kg,
          style_notes: pRes.profile.style_notes || '',
        });
        setStats({
          wardrobe: wRes.items.length,
          activeBoards: bRes.boards.filter((b) => b.is_selected_for_styling).length,
          savedOutfits: oRes.outfits.length,
        });
      })
      .catch(() => {});
  }, []);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await api.updateProfile({
        full_name: form.full_name,
        skin_tone: form.skin_tone,
        skin_undertone: form.skin_undertone,
        height_cm: Number(form.height_cm),
        weight_kg: Number(form.weight_kg),
        style_notes: form.style_notes,
      });
      setProfile(res.profile);
      setEditing(false);
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 3000);
    } finally {
      setSaving(false);
    }
  };

  const bmi = profile
    ? (profile.weight_kg / Math.pow(profile.height_cm / 100, 2)).toFixed(1)
    : '22.3';

  return (
    <div className="space-y-8">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#2C211B] via-[#3A281F] to-[#5F6B3E] p-7 text-white shadow-xl sm:p-9">
        <div className="relative z-10 max-w-2xl space-y-3">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold backdrop-blur">
            <Sparkles className="h-3.5 w-3.5 text-amber-300" />
            AI Personal Stylist · Terhubung ke Pinterest
          </span>
          <h1 className="text-2xl font-bold tracking-tight sm:text-4xl">
            Halo, {profile?.full_name || 'FitCheck User'}
          </h1>
          <p className="text-sm leading-relaxed text-stone-200 sm:text-base">
            Padukan lemari pakaian digital Anda dengan referensi Pinterest secara otomatis —
            dirancang khusus untuk kulit{' '}
            <strong className="text-amber-200">
              {(profile?.skin_tone || 'sawo_matang').replace('_', ' ')}
            </strong>{' '}
            dan proporsi{' '}
            <strong className="text-amber-200">
              {profile?.height_cm || 168} cm / {profile?.weight_kg || 63} kg
            </strong>
            .
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              href="/studio"
              className="inline-flex items-center gap-2 rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-black/20 transition hover:bg-brand-hover"
            >
              Mulai Mix &amp; Match
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/wardrobe"
              className="inline-flex items-center gap-2 rounded-xl bg-white/15 px-5 py-2.5 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/25"
            >
              Kelola Wardrobe
            </Link>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="grid gap-4 sm:grid-cols-3">
        <Link href="/wardrobe" className="card-surface group p-5 transition hover:border-brand/40">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-stone-500 dark:text-zinc-400">
              Item Wardrobe
            </span>
            <Shirt className="h-5 w-5 text-brand" />
          </div>
          <p className="mt-2 text-3xl font-bold">{stats.wardrobe}</p>
          <p className="mt-1 text-xs text-stone-500 dark:text-zinc-400">
            Siap dipadukan otomatis
          </p>
        </Link>

        <Link href="/pinterest" className="card-surface group p-5 transition hover:border-brand/40">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-stone-500 dark:text-zinc-400">
              Board Pinterest Aktif
            </span>
            <Pin className="h-5 w-5 text-rose-500" />
          </div>
          <p className="mt-2 text-3xl font-bold">{stats.activeBoards}</p>
          <p className="mt-1 text-xs text-stone-500 dark:text-zinc-400">
            Acuan palet &amp; vibe outfit
          </p>
        </Link>

        <Link href="/saved" className="card-surface group p-5 transition hover:border-brand/40">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-stone-500 dark:text-zinc-400">
              Outfit Favorit
            </span>
            <BookHeart className="h-5 w-5 text-emerald-500" />
          </div>
          <p className="mt-2 text-3xl font-bold">{stats.savedOutfits}</p>
          <p className="mt-1 text-xs text-stone-500 dark:text-zinc-400">
            Tersimpan di koleksi Anda
          </p>
        </Link>
      </section>

      {/* Personal Styling Profile */}
      <section className="card-surface p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-bold">Profil Styling Personal</h2>
            <p className="text-xs text-stone-500 dark:text-zinc-400">
              Digunakan oleh AI Styling Engine setiap kali meracik kombinasi outfit Anda.
            </p>
          </div>
          <div className="flex items-center gap-2">
            {savedNotice && (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
                <Check className="h-3.5 w-3.5" /> Tersimpan
              </span>
            )}
            <button
              type="button"
              onClick={() => setEditing((v) => !v)}
              className="rounded-xl border border-stone-200 px-4 py-2 text-xs font-semibold transition hover:border-brand/50 hover:text-brand dark:border-zinc-700"
            >
              {editing ? 'Batal' : 'Edit Profil'}
            </button>
          </div>
        </div>

        {editing ? (
          <form onSubmit={handleSaveProfile} className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium">Nama</label>
              <input
                value={form.full_name}
                onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                className="w-full rounded-xl border border-stone-200 bg-white px-3.5 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-800"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Warna Kulit</label>
              <select
                value={form.skin_tone}
                onChange={(e) => setForm({ ...form, skin_tone: e.target.value })}
                className="w-full rounded-xl border border-stone-200 bg-white px-3.5 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-800"
              >
                <option value="sawo_matang">Sawo Matang</option>
                <option value="kuning_langsat">Kuning Langsat</option>
                <option value="fair">Putih / Fair</option>
                <option value="deep">Gelap / Deep</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Undertone</label>
              <select
                value={form.skin_undertone}
                onChange={(e) => setForm({ ...form, skin_undertone: e.target.value })}
                className="w-full rounded-xl border border-stone-200 bg-white px-3.5 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-800"
              >
                <option value="warm">Warm (Hangat)</option>
                <option value="neutral">Neutral (Netral)</option>
                <option value="cool">Cool (Sejuk)</option>
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-medium">Tinggi (cm)</label>
                <input
                  type="number"
                  min={100}
                  max={250}
                  value={form.height_cm}
                  onChange={(e) => setForm({ ...form, height_cm: Number(e.target.value) })}
                  className="w-full rounded-xl border border-stone-200 bg-white px-3.5 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-800"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">Berat (kg)</label>
                <input
                  type="number"
                  min={30}
                  max={250}
                  value={form.weight_kg}
                  onChange={(e) => setForm({ ...form, weight_kg: Number(e.target.value) })}
                  className="w-full rounded-xl border border-stone-200 bg-white px-3.5 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-800"
                />
              </div>
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-medium">Catatan Gaya Pribadi</label>
              <textarea
                rows={2}
                value={form.style_notes}
                onChange={(e) => setForm({ ...form, style_notes: e.target.value })}
                className="w-full rounded-xl border border-stone-200 bg-white px-3.5 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-800"
              />
            </div>
            <div className="flex justify-end sm:col-span-2">
              <button
                type="submit"
                disabled={saving}
                className="rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-hover disabled:opacity-60"
              >
                {saving ? 'Menyimpan...' : 'Simpan Profil Styling'}
              </button>
            </div>
          </form>
        ) : (
          <div className="mt-5 grid gap-5 lg:grid-cols-2">
            <div className="rounded-2xl bg-amber-50/70 p-4 dark:bg-amber-950/25">
              <p className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-amber-800 dark:text-amber-300">
                <Palette className="h-4 w-4" />
                Palet Warna Terbaik — Sawo Matang ({profile?.skin_undertone || 'warm'})
              </p>
              <p className="mb-3 text-xs leading-relaxed text-amber-950/85 dark:text-amber-100/85">
                Warna earth tone, off-white hangat, dan gelap kontras membuat kulit tampak
                lebih cerah &amp; bersih.
              </p>
              <div className="grid grid-cols-4 gap-2 sm:grid-cols-8">
                {SAWO_MATANG_PALETTE.map((sw) => (
                  <div key={sw.name} className="flex flex-col items-center gap-1">
                    <span
                      style={{ backgroundColor: sw.hex }}
                      className="h-8 w-8 rounded-xl border border-white shadow-sm dark:border-zinc-700"
                    />
                    <span className="text-[10px] font-medium text-stone-700 dark:text-zinc-300">
                      {sw.name}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl bg-emerald-50/70 p-4 dark:bg-emerald-950/25">
              <p className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-emerald-800 dark:text-emerald-300">
                <Ruler className="h-4 w-4" />
                Panduan Proporsi — {profile?.height_cm || 168} cm / {profile?.weight_kg || 63} kg (BMI {bmi})
              </p>
              <ul className="space-y-1.5 text-xs leading-relaxed text-emerald-950/85 dark:text-emerald-100/85">
                <li>
                  • Gunakan aturan visual <strong>1/3 atas : 2/3 bawah</strong> (French tuck /
                  tucked-in) agar kaki tampak jenjang.
                </li>
                <li>
                  • Prioritaskan atasan <strong>regular atau boxy sepinggul</strong>, hindari
                  potongan oversized terlalu panjang.
                </li>
                <li>
                  • Pilih celana <strong>relaxed-tapered / straight se-mata kaki</strong> tanpa
                  tumpukan kain berlebih.
                </li>
              </ul>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
