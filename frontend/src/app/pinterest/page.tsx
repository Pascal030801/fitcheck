'use client';

import { CheckCircle2, ExternalLink, Loader2, RefreshCw } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { BoardSelector } from '@/components/pinterest/BoardSelector';
import { FallbackImportPanel } from '@/components/pinterest/FallbackImportPanel';
import { api } from '@/lib/api';
import { PinterestBoard, PinterestConnectionStatus } from '@/lib/types';

export default function PinterestPage() {
  const [status, setStatus] = useState<PinterestConnectionStatus | null>(null);
  const [boards, setBoards] = useState<PinterestBoard[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [sRes, bRes] = await Promise.all([api.getPinterestStatus(), api.listBoards()]);
      setStatus(sRes.status);
      setBoards(bRes.boards);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleConnectOAuth = async () => {
    setInfoMsg(null);
    const res = await api.getPinterestAuthUrl();
    if (res.oauth_configured && res.url) {
      window.location.href = res.url;
    } else {
      setInfoMsg(
        res.message ||
          'Kredensial Pinterest OAuth belum diisi di backend/.env. Gunakan Mock Mode atau Fallback URL/Upload di bawah.'
      );
    }
  };

  const handleSync = async (forceMock = false) => {
    setSyncing(true);
    setInfoMsg(null);
    try {
      const res = await api.syncPinterest(forceMock);
      setStatus(res.status);
      setBoards(res.boards);
      setInfoMsg(
        res.mode === 'pinterest_api'
          ? 'Sinkronisasi langsung dari Pinterest API v5 berhasil!'
          : 'Board referensi Demo (Mock Mode) berhasil dimuat dan siap dipakai!'
      );
    } finally {
      setSyncing(false);
    }
  };

  const handleToggleBoard = async (id: string, selected: boolean) => {
    await api.toggleBoardSelected(id, selected);
    setBoards((prev) =>
      prev.map((b) => (b.id === id ? { ...b, is_selected_for_styling: selected } : b))
    );
  };

  const handleTogglePin = async (id: string, included: boolean) => {
    await api.togglePinIncluded(id, included);
    setBoards((prev) =>
      prev.map((b) => ({
        ...b,
        pins: b.pins?.map((p) => (p.id === id ? { ...p, is_included: included } : p)),
      }))
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Pinterest Sync</h1>
        <p className="mt-1 text-sm text-stone-500 dark:text-zinc-400">
          Hubungkan akun Pinterest Anda via OAuth 2.0 (API v5) atau gunakan opsi fallback
          untuk memilih board &amp; pin referensi gaya.
        </p>
      </div>

      {/* OAuth Connection Card */}
      <div className="card-surface p-5 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base font-bold">Status Integrasi Pinterest API v5</h2>
              {status?.connected && (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {status.is_mock_mode ? 'Mock Mode Aktif' : `Terhubung (@${status.pinterest_username})`}
                </span>
              )}
            </div>
            <p className="text-xs text-stone-500 dark:text-zinc-400">
              {status?.oauth_configured
                ? 'OAuth 2.0 sudah dikonfigurasi di backend/.env. Anda dapat login langsung dengan akun Pinterest.'
                : 'Mode Sandbox/Demo aktif karena PINTEREST_CLIENT_ID belum diisi di backend/.env.'}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleConnectOAuth}
              className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-rose-700"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Connect with Pinterest
            </button>
            <button
              type="button"
              disabled={syncing}
              onClick={() => handleSync(!status?.oauth_configured)}
              className="inline-flex items-center gap-2 rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-xs font-semibold text-stone-800 transition hover:border-brand/50 hover:text-brand disabled:opacity-60 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${syncing ? 'animate-spin' : ''}`} />
              {status?.oauth_configured ? 'Sync Ulang Board' : 'Muat Board Demo'}
            </button>
          </div>
        </div>

        {infoMsg && (
          <p className="mt-4 rounded-xl bg-amber-50 px-3.5 py-2.5 text-xs font-medium text-amber-800 dark:bg-amber-950/40 dark:text-amber-300">
            {infoMsg}
          </p>
        )}
      </div>

      {/* Fallback Panel */}
      <FallbackImportPanel onImported={loadData} />

      {/* Board & Pin Selector */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold">Board &amp; Pin Referensi Anda</h2>
          <span className="text-xs text-stone-500 dark:text-zinc-400">
            {boards.filter((b) => b.is_selected_for_styling).length} dari {boards.length} board aktif
          </span>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-12 text-stone-500">
            <Loader2 className="mr-2 h-5 w-5 animate-spin" />
            Memuat board Pinterest...
          </div>
        ) : (
          <BoardSelector
            boards={boards}
            onToggleBoard={handleToggleBoard}
            onTogglePin={handleTogglePin}
          />
        )}
      </div>
    </div>
  );
}
