'use client';

import { Check, ChevronDown, ChevronUp } from 'lucide-react';
import { useState } from 'react';
import { resolveMediaUrl } from '@/lib/api';
import { PinterestBoard } from '@/lib/types';

interface BoardSelectorProps {
  boards: PinterestBoard[];
  onToggleBoard: (id: string, selected: boolean) => void;
  onTogglePin: (id: string, included: boolean) => void;
}

const SOURCE_BADGES: Record<string, { label: string; className: string }> = {
  pinterest_api: {
    label: 'Pinterest API v5',
    className: 'bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300',
  },
  mock: {
    label: 'Mock Demo',
    className: 'bg-amber-50 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300',
  },
  manual_url: {
    label: 'Link URL',
    className: 'bg-sky-50 text-sky-700 dark:bg-sky-950/40 dark:text-sky-300',
  },
  manual_upload: {
    label: 'Upload Manual',
    className: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300',
  },
};

export function BoardSelector({
  boards,
  onToggleBoard,
  onTogglePin,
}: BoardSelectorProps) {
  const [expandedId, setExpandedId] = useState<string | null>(boards[0]?.id || null);

  if (!boards.length) {
    return (
      <div className="card-surface p-8 text-center">
        <p className="text-sm font-medium text-stone-600 dark:text-zinc-300">
          Belum ada board Pinterest yang tersinkron.
        </p>
        <p className="mt-1 text-xs text-stone-500 dark:text-zinc-400">
          Klik &ldquo;Muat Board Demo&rdquo; atau tambahkan referensi manual di atas.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {boards.map((board) => {
        const badge = SOURCE_BADGES[board.source_type] || SOURCE_BADGES.mock;
        const isExpanded = expandedId === board.id;
        return (
          <div key={board.id} className="card-surface overflow-hidden">
            <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-4">
                {board.cover_image_url && (
                  <img
                    src={resolveMediaUrl(board.cover_image_url)}
                    alt={board.name}
                    className="h-16 w-14 shrink-0 rounded-xl object-cover border border-stone-200 dark:border-zinc-700"
                  />
                )}
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base font-bold">{board.name}</h3>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${badge.className}`}
                    >
                      {badge.label}
                    </span>
                  </div>
                  {board.description && (
                    <p className="mt-0.5 text-xs text-stone-500 dark:text-zinc-400">
                      {board.description}
                    </p>
                  )}
                  <p className="mt-1 text-[11px] font-medium text-stone-600 dark:text-zinc-300">
                    {board.pin_count} Pin referensi
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => onToggleBoard(board.id, !board.is_selected_for_styling)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                    board.is_selected_for_styling
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : 'border border-stone-200 bg-white text-stone-600 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300'
                  }`}
                >
                  {board.is_selected_for_styling && <Check className="h-3.5 w-3.5" />}
                  {board.is_selected_for_styling
                    ? 'Aktif untuk Mix & Match'
                    : 'Nonaktif'}
                </button>
                <button
                  type="button"
                  onClick={() => setExpandedId(isExpanded ? null : board.id)}
                  className="inline-flex items-center gap-1 rounded-xl border border-stone-200 px-3 py-2 text-xs font-medium text-stone-600 hover:bg-stone-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                >
                  {isExpanded ? (
                    <>
                      Tutup <ChevronUp className="h-3.5 w-3.5" />
                    </>
                  ) : (
                    <>
                      Lihat Pin <ChevronDown className="h-3.5 w-3.5" />
                    </>
                  )}
                </button>
              </div>
            </div>

            {isExpanded && board.pins && board.pins.length > 0 && (
              <div className="border-t border-stone-200/80 bg-stone-50/60 p-5 dark:border-zinc-800 dark:bg-zinc-900/50">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {board.pins.map((pin) => (
                    <div
                      key={pin.id}
                      className={`overflow-hidden rounded-2xl border bg-white transition dark:bg-zinc-900 ${
                        pin.is_included
                          ? 'border-stone-200 dark:border-zinc-700'
                          : 'border-dashed border-stone-300 opacity-55 dark:border-zinc-700'
                      }`}
                    >
                      <div className="relative aspect-[4/3] bg-stone-100 dark:bg-zinc-800">
                        <img
                          src={resolveMediaUrl(pin.image_url)}
                          alt={pin.title || 'Pin referensi'}
                          className="h-full w-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => onTogglePin(pin.id, !pin.is_included)}
                          className={`absolute right-2.5 top-2.5 rounded-full px-2.5 py-1 text-[10px] font-semibold shadow-sm transition ${
                            pin.is_included
                              ? 'bg-emerald-600 text-white'
                              : 'bg-zinc-900/75 text-white'
                          }`}
                        >
                          {pin.is_included ? 'Dipakai' : 'Abaikan'}
                        </button>
                      </div>
                      <div className="space-y-2 p-3.5">
                        <h4 className="text-xs font-bold leading-snug">{pin.title}</h4>
                        {pin.silhouette_summary && (
                          <p className="text-[11px] leading-relaxed text-stone-500 dark:text-zinc-400">
                            {pin.silhouette_summary}
                          </p>
                        )}
                        <div className="flex items-center justify-between gap-2 pt-1">
                          <div className="flex -space-x-1">
                            {pin.extracted_color_hex.slice(0, 4).map((hex, i) => (
                              <span
                                key={`${hex}-${i}`}
                                title={hex}
                                style={{ backgroundColor: hex }}
                                className="h-4 w-4 rounded-full border border-white shadow-sm dark:border-zinc-800"
                              />
                            ))}
                          </div>
                          <div className="flex flex-wrap justify-end gap-1">
                            {pin.extracted_vibe_tags.slice(0, 2).map((tag) => (
                              <span
                                key={tag}
                                className="rounded-md bg-brand/10 px-1.5 py-0.5 text-[10px] font-medium text-brand"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
