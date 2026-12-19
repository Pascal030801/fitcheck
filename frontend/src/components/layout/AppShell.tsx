'use client';

import {
  BookHeart,
  Database,
  LayoutDashboard,
  Pin,
  Shirt,
  Sparkles,
  WifiOff,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState, type ReactNode } from 'react';
import { api } from '@/lib/api';
import { isSupabaseConfigured } from '@/lib/supabase/client';
import { HealthInfo } from '@/lib/types';
import { ThemeToggle } from './ThemeToggle';

const NAV_ITEMS = [
  { href: '/', label: 'Dashboard', shortLabel: 'Home', icon: LayoutDashboard },
  { href: '/wardrobe', label: 'Wardrobe', shortLabel: 'Wardrobe', icon: Shirt },
  { href: '/pinterest', label: 'Pinterest Sync', shortLabel: 'Pinterest', icon: Pin },
  { href: '/studio', label: 'Mix & Match Studio', shortLabel: 'Studio', icon: Sparkles },
  { href: '/saved', label: 'Saved Outfits', shortLabel: 'Saved', icon: BookHeart },
];

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [health, setHealth] = useState<HealthInfo | null>(null);
  const [offline, setOffline] = useState(false);

  useEffect(() => {
    api
      .health()
      .then((h) => {
        setHealth(h);
        setOffline(false);
      })
      .catch(() => setOffline(true));
  }, []);

  const supabaseReady = isSupabaseConfigured();
  const dbLabel = offline
    ? 'Backend Offline'
    : health?.db_mode === 'supabase_pg'
    ? 'Supabase PG'
    : 'Demo Lokal';
  const dbTitle = supabaseReady
    ? `Supabase Client siap (${process.env.NEXT_PUBLIC_SUPABASE_URL})`
    : 'Tambahkan env Supabase di frontend/.env.local dan DATABASE_URL di backend/.env';

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900 transition-colors duration-300 dark:bg-zinc-950 dark:text-zinc-100">
      {/* Desktop Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-stone-200/80 bg-white/95 px-4 py-6 backdrop-blur-md transition-colors duration-300 dark:border-zinc-800 dark:bg-zinc-900/95 lg:flex">
        <Link href="/" className="mb-8 flex items-center gap-3 px-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-brand text-white shadow-md shadow-brand/25">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <p className="text-lg font-bold tracking-tight leading-none">FitCheck</p>
            <p className="mt-1 text-[11px] font-medium text-stone-500 dark:text-zinc-400">
              AI Personal Wardrobe
            </p>
          </div>
        </Link>

        <nav className="flex-1 space-y-1.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === '/' ? pathname === '/' : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all ${
                  active
                    ? 'bg-brand text-white shadow-sm shadow-brand/25'
                    : 'text-stone-600 hover:bg-stone-100 hover:text-stone-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="space-y-3 border-t border-stone-200/80 pt-4 dark:border-zinc-800">
          <div
            title={dbTitle}
            className="flex items-center justify-between rounded-xl bg-stone-100 px-3 py-2 text-xs dark:bg-zinc-800/80"
          >
            <span className="flex items-center gap-1.5 font-medium text-stone-600 dark:text-zinc-300">
              {offline ? (
                <WifiOff className="h-3.5 w-3.5 text-rose-500" />
              ) : (
                <Database
                  className={`h-3.5 w-3.5 ${
                    health?.db_mode === 'supabase_pg' ? 'text-emerald-500' : 'text-amber-500'
                  }`}
                />
              )}
              {dbLabel}
            </span>
            <span
              className={`h-2 w-2 rounded-full ${
                offline
                  ? 'bg-rose-500'
                  : health?.db_mode === 'supabase_pg'
                  ? 'bg-emerald-500'
                  : 'bg-amber-500'
              }`}
            />
          </div>
          {supabaseReady && (
            <p
              title={dbTitle}
              className="px-2 text-[10px] font-medium text-emerald-700 dark:text-emerald-400"
            >
              ● Supabase Client Terkonfigurasi
            </p>
          )}
          <div className="flex items-center justify-between px-1">
            <span className="text-xs font-medium text-stone-500 dark:text-zinc-400">
              Tampilan
            </span>
            <ThemeToggle />
          </div>
        </div>
      </aside>

      {/* Mobile Top Header */}
      <header className="glass-surface sticky top-0 z-20 flex items-center justify-between border-b border-stone-200/80 px-4 py-3 dark:border-zinc-800 lg:hidden">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-brand text-white">
            <Sparkles className="h-4 w-4" />
          </div>
          <div>
            <p className="text-base font-bold leading-none">FitCheck</p>
            <p className="text-[10px] text-stone-500 dark:text-zinc-400">{dbLabel}</p>
          </div>
        </Link>
        <ThemeToggle />
      </header>

      {/* Main Content */}
      <main className="pb-24 lg:ml-64 lg:pb-12">
        <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {children}
        </div>
      </main>

      {/* Mobile Bottom Nav */}
      <nav className="glass-surface fixed inset-x-0 bottom-0 z-30 flex items-center justify-around border-t border-stone-200/80 px-2 py-2 dark:border-zinc-800 lg:hidden">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active =
            item.href === '/' ? pathname === '/' : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center gap-1 rounded-xl px-2.5 py-1.5 text-[10px] font-medium transition-colors ${
                active
                  ? 'text-brand'
                  : 'text-stone-500 hover:text-stone-800 dark:text-zinc-400 dark:hover:text-zinc-100'
              }`}
            >
              <Icon className={`h-5 w-5 ${active ? 'scale-105' : ''}`} />
              <span>{item.shortLabel}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
