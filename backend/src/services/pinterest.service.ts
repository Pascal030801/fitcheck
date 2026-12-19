import { v4 as uuidv4 } from 'uuid';
import { capabilities, env } from '../config/env';
import { buildMockBoardsAndPins } from '../data/mockPinterest';
import { store } from '../repositories/store';
import { PinterestBoard, PinterestConnectionStatus, PinterestPin } from '../types/models';
import { decryptToken, encryptToken } from '../utils/crypto';
import { saveImageFile } from './storage.service';
import { analyzePinterestPinImage } from './vision.service';

const MANUAL_BOARD_KEY = 'manual-fallback-board';

export function buildPinterestOAuthUrl(state: string): string | null {
  if (!capabilities.hasPinterestOAuth) return null;
  const params = new URLSearchParams({
    client_id: env.pinterestClientId,
    redirect_uri: env.pinterestRedirectUri,
    response_type: 'code',
    scope: 'boards:read,pins:read,user_accounts:read',
    state,
  });
  return `https://www.pinterest.com/oauth/?${params.toString()}`;
}

export async function getPinterestStatus(userId: string): Promise<PinterestConnectionStatus> {
  const conn = await store.getPinterestConnection(userId);
  return {
    connected: Boolean(conn && (conn.access_token_encrypted || conn.is_mock_mode)),
    is_mock_mode: conn ? conn.is_mock_mode : !capabilities.hasPinterestOAuth,
    oauth_configured: capabilities.hasPinterestOAuth,
    pinterest_username: conn?.pinterest_username || null,
    last_synced_at: conn?.last_synced_at || null,
    scopes: conn?.scopes || ['boards:read', 'pins:read', 'user_accounts:read'],
  };
}

export async function exchangePinterestCodeAndSave(userId: string, code: string) {
  if (!capabilities.hasPinterestOAuth) {
    throw new Error('PINTEREST_CLIENT_ID dan PINTEREST_CLIENT_SECRET belum dikonfigurasi di .env');
  }
  const basicAuth = Buffer.from(
    `${env.pinterestClientId}:${env.pinterestClientSecret}`
  ).toString('base64');

  const body = new URLSearchParams({
    grant_type: 'authorization_code',
    code,
    redirect_uri: env.pinterestRedirectUri,
  });

  const tokenRes = await fetch(`${env.pinterestApiBaseUrl}/oauth/token`, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${basicAuth}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body,
  });

  if (!tokenRes.ok) {
    const errText = await tokenRes.text();
    throw new Error(`Gagal menukar kode OAuth Pinterest: ${tokenRes.status} ${errText}`);
  }

  const tokenData = (await tokenRes.json()) as {
    access_token: string;
    refresh_token?: string;
    expires_in?: number;
    scope?: string;
  };

  let pinterestUserId: string | null = null;
  let pinterestUsername: string | null = null;

  try {
    const userRes = await fetch(`${env.pinterestApiBaseUrl}/user_account`, {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    });
    if (userRes.ok) {
      const profile = (await userRes.json()) as { id?: string; username?: string };
      pinterestUserId = profile.id || null;
      pinterestUsername = profile.username || null;
    }
  } catch {
    // Abaikan jika profile gagal diambil
  }

  const expiresAt = tokenData.expires_in
    ? new Date(Date.now() + tokenData.expires_in * 1000).toISOString()
    : null;

  await store.upsertPinterestConnection({
    user_id: userId,
    pinterest_user_id: pinterestUserId,
    pinterest_username: pinterestUsername,
    access_token_encrypted: encryptToken(tokenData.access_token),
    refresh_token_encrypted: tokenData.refresh_token
      ? encryptToken(tokenData.refresh_token)
      : null,
    token_expires_at: expiresAt,
    scopes: tokenData.scope
      ? tokenData.scope.split(/[\s,]+/)
      : ['boards:read', 'pins:read', 'user_accounts:read'],
    is_mock_mode: false,
    last_synced_at: new Date().toISOString(),
  });
}

export async function syncMockBoards(userId: string): Promise<PinterestBoard[]> {
  const { boards, pins } = buildMockBoardsAndPins(userId);
  for (const board of boards) {
    await store.upsertBoard({
      id: board.id,
      user_id: board.user_id,
      pinterest_board_id: board.pinterest_board_id,
      name: board.name,
      description: board.description,
      cover_image_url: board.cover_image_url,
      source_type: 'mock',
      is_selected_for_styling: board.is_selected_for_styling,
      aggregated_style_profile: board.aggregated_style_profile,
      pin_count: board.pin_count,
      last_synced_at: new Date().toISOString(),
    });
  }
  for (const pin of pins) {
    await store.upsertPin({
      id: pin.id,
      user_id: pin.user_id,
      board_id: pin.board_id,
      pinterest_pin_id: pin.pinterest_pin_id,
      title: pin.title,
      description: pin.description,
      image_url: pin.image_url,
      source_url: pin.source_url,
      source_type: 'mock',
      extracted_color_hex: pin.extracted_color_hex,
      extracted_vibe_tags: pin.extracted_vibe_tags,
      silhouette_summary: pin.silhouette_summary,
      ai_analysis: pin.ai_analysis,
      is_included: true,
    });
  }
  await store.upsertPinterestConnection({
    user_id: userId,
    pinterest_user_id: 'mock-user-01',
    pinterest_username: 'fitcheck_demo_style',
    access_token_encrypted: null,
    refresh_token_encrypted: null,
    token_expires_at: null,
    scopes: ['boards:read', 'pins:read', 'user_accounts:read'],
    is_mock_mode: true,
    last_synced_at: new Date().toISOString(),
  });
  return store.listBoardsWithPins(userId);
}

export async function syncFromPinterestApi(
  userId: string
): Promise<{ mode: 'pinterest_api' | 'mock'; boards: PinterestBoard[] }> {
  const conn = await store.getPinterestConnection(userId);
  if (!conn || !conn.access_token_encrypted || conn.is_mock_mode) {
    const boards = await syncMockBoards(userId);
    return { mode: 'mock', boards };
  }

  const accessToken = decryptToken(conn.access_token_encrypted);
  const boardsRes = await fetch(`${env.pinterestApiBaseUrl}/boards?page_size=25`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  if (!boardsRes.ok) {
    console.warn('[Pinterest] API boards error, fallback ke mock sync:', boardsRes.status);
    const boards = await syncMockBoards(userId);
    return { mode: 'mock', boards };
  }

  const boardsPayload = (await boardsRes.json()) as {
    items?: Array<{
      id: string;
      name: string;
      description?: string;
      media?: { image_cover_url?: string };
      pin_count?: number;
    }>;
  };

  const now = new Date().toISOString();
  for (const apiBoard of boardsPayload.items || []) {
    const savedBoard = await store.upsertBoard({
      id: uuidv4(),
      user_id: userId,
      pinterest_board_id: apiBoard.id,
      name: apiBoard.name,
      description: apiBoard.description || null,
      cover_image_url: apiBoard.media?.image_cover_url || null,
      source_type: 'pinterest_api',
      is_selected_for_styling: true,
      aggregated_style_profile: { synced_from: 'pinterest_api_v5' },
      pin_count: apiBoard.pin_count || 0,
      last_synced_at: now,
    });

    const pinsRes = await fetch(
      `${env.pinterestApiBaseUrl}/boards/${apiBoard.id}/pins?page_size=20`,
      { headers: { Authorization: `Bearer ${accessToken}` } }
    );
    if (!pinsRes.ok) continue;

    const pinsPayload = (await pinsRes.json()) as {
      items?: Array<{
        id: string;
        title?: string;
        description?: string;
        link?: string;
        media?: { images?: Record<string, { url?: string }> };
      }>;
    };

    for (const apiPin of pinsPayload.items || []) {
      const images = apiPin.media?.images || {};
      const imgUrl =
        images['600x']?.url ||
        images['1200x']?.url ||
        images['400x300']?.url ||
        Object.values(images)[0]?.url;
      if (!imgUrl) continue;

      const analyzed = await analyzePinterestPinImage(null, 'image/jpeg', apiPin.title || apiPin.description);
      await store.upsertPin({
        id: uuidv4(),
        user_id: userId,
        board_id: savedBoard.id,
        pinterest_pin_id: apiPin.id,
        title: apiPin.title || analyzed.title,
        description: apiPin.description || null,
        image_url: imgUrl,
        source_url: apiPin.link || `https://www.pinterest.com/pin/${apiPin.id}/`,
        source_type: 'pinterest_api',
        extracted_color_hex: analyzed.extracted_color_hex,
        extracted_vibe_tags: analyzed.extracted_vibe_tags,
        silhouette_summary: analyzed.silhouette_summary,
        ai_analysis: analyzed.ai_analysis,
        is_included: true,
      });
    }
  }

  await store.upsertPinterestConnection({
    ...conn,
    is_mock_mode: false,
    last_synced_at: now,
  });

  const boards = await store.listBoardsWithPins(userId);
  return { mode: 'pinterest_api', boards };
}

async function getOrCreateManualBoard(userId: string, boardName?: string): Promise<PinterestBoard> {
  const boards = await store.listBoardsWithPins(userId);
  const existing = boards.find(
    (b) =>
      b.pinterest_board_id === MANUAL_BOARD_KEY ||
      (boardName && b.name.toLowerCase() === boardName.trim().toLowerCase())
  );
  if (existing) return existing;

  return store.upsertBoard({
    id: uuidv4(),
    user_id: userId,
    pinterest_board_id: MANUAL_BOARD_KEY,
    name: boardName?.trim() || 'Referensi Manual & URL',
    description: 'Kumpulan inspirasi outfit yang ditambahkan manual via link Pinterest atau upload gambar.',
    cover_image_url: '/sample-assets/pin-earth-minimal.svg',
    source_type: 'manual_url',
    is_selected_for_styling: true,
    aggregated_style_profile: { vibes: ['earth tone', 'smart casual'], source: 'manual' },
    pin_count: 0,
    last_synced_at: new Date().toISOString(),
  });
}

export async function importPinFromUrl(
  userId: string,
  url: string,
  title?: string,
  boardName?: string
): Promise<PinterestPin> {
  const board = await getOrCreateManualBoard(userId, boardName);
  let resolvedImageUrl = url.trim();
  let resolvedTitle = title?.trim() || '';

  const isDirectImage = /\.(png|jpe?g|webp|gif|svg)(\?.*)?$/i.test(resolvedImageUrl);
  if (!isDirectImage) {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 5000);
      const res = await fetch(resolvedImageUrl, {
        signal: controller.signal,
        headers: { 'User-Agent': 'Mozilla/5.0 (compatible; FitCheckBot/1.0)' },
      });
      clearTimeout(timeout);
      if (res.ok) {
        const html = await res.text();
        const ogImg =
          html.match(/property=["']og:image["']\s+content=["']([^"']+)["']/i)?.[1] ||
          html.match(/content=["']([^"']+)["']\s+property=["']og:image["']/i)?.[1];
        const ogTitle =
          html.match(/property=["']og:title["']\s+content=["']([^"']+)["']/i)?.[1] ||
          html.match(/<title>([^<]+)<\/title>/i)?.[1];
        if (ogImg) resolvedImageUrl = ogImg;
        if (!resolvedTitle && ogTitle) resolvedTitle = ogTitle.trim().slice(0, 120);
      }
    } catch {
      // Gunakan fallback visual lokal jika URL tidak bisa di-scrape
      resolvedImageUrl = '/sample-assets/pin-earth-minimal.svg';
    }
  }

  if (!/^https?:\/\//i.test(resolvedImageUrl) && !resolvedImageUrl.startsWith('/sample-assets/')) {
    resolvedImageUrl = '/sample-assets/pin-earth-minimal.svg';
  }

  const analyzed = await analyzePinterestPinImage(
    null,
    'image/jpeg',
    resolvedTitle || 'Inspirasi Link Pinterest'
  );

  return store.upsertPin({
    id: uuidv4(),
    user_id: userId,
    board_id: board.id,
    pinterest_pin_id: `url-${uuidv4().slice(0, 12)}`,
    title: resolvedTitle || analyzed.title,
    description: `Diimpor dari URL: ${url}`,
    image_url: resolvedImageUrl,
    source_url: url,
    source_type: 'manual_url',
    extracted_color_hex: analyzed.extracted_color_hex,
    extracted_vibe_tags: analyzed.extracted_vibe_tags,
    silhouette_summary: analyzed.silhouette_summary,
    ai_analysis: analyzed.ai_analysis,
    is_included: true,
  });
}

export async function importPinFromUpload(
  userId: string,
  file: Express.Multer.File,
  title?: string,
  boardName?: string
): Promise<PinterestPin> {
  const board = await getOrCreateManualBoard(userId, boardName);
  const { imageUrl } = await saveImageFile(file.buffer, file.mimetype, file.originalname, 'pins');
  const analyzed = await analyzePinterestPinImage(
    file.buffer,
    file.mimetype,
    title || file.originalname.replace(/\.[^/.]+$/, '').replace(/[-_]+/g, ' ')
  );

  return store.upsertPin({
    id: uuidv4(),
    user_id: userId,
    board_id: board.id,
    pinterest_pin_id: `upload-${uuidv4().slice(0, 12)}`,
    title: title?.trim() || analyzed.title,
    description: `Gambar referensi diunggah manual (${file.originalname}).`,
    image_url: imageUrl,
    source_url: null,
    source_type: 'manual_upload',
    extracted_color_hex: analyzed.extracted_color_hex,
    extracted_vibe_tags: analyzed.extracted_vibe_tags,
    silhouette_summary: analyzed.silhouette_summary,
    ai_analysis: analyzed.ai_analysis,
    is_included: true,
  });
}
