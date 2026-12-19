import fs from 'fs';
import path from 'path';
import { Pool } from 'pg';
import { v4 as uuidv4 } from 'uuid';
import { capabilities, env } from '../config/env';
import { buildDefaultSeedData } from '../data/defaultSeed';
import { DEFAULT_USER_ID } from '../data/mockPinterest';
import {
  OutfitRecommendation,
  OutfitRecommendationItem,
  PinterestBoard,
  PinterestConnection,
  PinterestPin,
  SourceType,
  UserProfile,
  WardrobeCategory,
  WardrobeItem,
} from '../types/models';

export interface LocalDbSchema {
  users: UserProfile[];
  pinterest_connections: PinterestConnection[];
  wardrobe_items: WardrobeItem[];
  pinterest_boards: PinterestBoard[];
  pinterest_pins: PinterestPin[];
  outfit_recommendations: Array<
    Omit<OutfitRecommendation, 'items' | 'inspired_by_pin' | 'board_name'>
  >;
  outfit_recommendation_items: Array<Omit<OutfitRecommendationItem, 'wardrobe_item'>>;
}

const LOCAL_DB_PATH = path.resolve(process.cwd(), 'data', 'local-db.json');

let pool: Pool | null = null;
let dbMode: 'supabase_pg' | 'local_json' = capabilities.hasDatabaseUrl
  ? 'supabase_pg'
  : 'local_json';

export function getDbMode(): 'supabase_pg' | 'local_json' {
  return dbMode;
}

export function getPool(): Pool {
  if (!pool) {
    pool = new Pool({
      connectionString: env.databaseUrl,
      ssl: env.databaseUrl.includes('localhost') || env.databaseUrl.includes('127.0.0.1')
        ? false
        : { rejectUnauthorized: false },
    });
  }
  return pool;
}

function readLocalDb(): LocalDbSchema {
  const dir = path.dirname(LOCAL_DB_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  if (!fs.existsSync(LOCAL_DB_PATH)) {
    const seed = buildDefaultSeedData();
    const now = new Date().toISOString();
    const initial: LocalDbSchema = {
      users: [seed.user],
      pinterest_connections: [
        {
          id: '00000000-0000-4000-8000-000000000010',
          user_id: seed.user.id,
          pinterest_user_id: 'mock-user-01',
          pinterest_username: 'fitcheck_demo_style',
          access_token_encrypted: null,
          refresh_token_encrypted: null,
          token_expires_at: null,
          scopes: ['boards:read', 'pins:read', 'user_accounts:read'],
          is_mock_mode: true,
          last_synced_at: now,
          created_at: now,
          updated_at: now,
        },
      ],
      wardrobe_items: seed.wardrobe,
      pinterest_boards: seed.boards,
      pinterest_pins: seed.pins,
      outfit_recommendations: [],
      outfit_recommendation_items: [],
    };
    fs.writeFileSync(LOCAL_DB_PATH, JSON.stringify(initial, null, 2), 'utf8');
    return initial;
  }
  return JSON.parse(fs.readFileSync(LOCAL_DB_PATH, 'utf8')) as LocalDbSchema;
}

function writeLocalDb(db: LocalDbSchema): void {
  const dir = path.dirname(LOCAL_DB_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  fs.writeFileSync(LOCAL_DB_PATH, JSON.stringify(db, null, 2), 'utf8');
}

function mapUserRow(row: Record<string, unknown>): UserProfile {
  return {
    id: String(row.id),
    email: String(row.email),
    full_name: String(row.full_name),
    skin_tone: String(row.skin_tone),
    skin_undertone: String(row.skin_undertone),
    height_cm: Number(row.height_cm),
    weight_kg: Number(row.weight_kg),
    preferred_fits: Array.isArray(row.preferred_fits) ? (row.preferred_fits as string[]) : [],
    style_notes: row.style_notes ? String(row.style_notes) : null,
    theme_preference: (row.theme_preference as UserProfile['theme_preference']) || 'system',
    created_at: new Date(String(row.created_at)).toISOString(),
    updated_at: new Date(String(row.updated_at)).toISOString(),
  };
}

function mapWardrobeRow(row: Record<string, unknown>): WardrobeItem {
  return {
    id: String(row.id),
    user_id: String(row.user_id),
    name: String(row.name),
    category: row.category as WardrobeCategory,
    sub_category: row.sub_category ? String(row.sub_category) : null,
    image_url: String(row.image_url),
    thumbnail_url: row.thumbnail_url ? String(row.thumbnail_url) : null,
    dominant_colors: Array.isArray(row.dominant_colors) ? (row.dominant_colors as string[]) : [],
    color_hex_palette: Array.isArray(row.color_hex_palette)
      ? (row.color_hex_palette as string[])
      : [],
    pattern: String(row.pattern || 'solid'),
    fit_type: String(row.fit_type || 'regular'),
    style_tags: Array.isArray(row.style_tags) ? (row.style_tags as string[]) : [],
    occasions: Array.isArray(row.occasions)
      ? (row.occasions as WardrobeItem['occasions'])
      : [],
    weather_suitability: Array.isArray(row.weather_suitability)
      ? (row.weather_suitability as WardrobeItem['weather_suitability'])
      : [],
    ai_raw_analysis: (row.ai_raw_analysis as Record<string, unknown>) || {},
    is_active: Boolean(row.is_active),
    wear_count: Number(row.wear_count || 0),
    created_at: new Date(String(row.created_at)).toISOString(),
    updated_at: new Date(String(row.updated_at)).toISOString(),
  };
}

function mapBoardRow(row: Record<string, unknown>): PinterestBoard {
  return {
    id: String(row.id),
    user_id: String(row.user_id),
    pinterest_board_id: row.pinterest_board_id ? String(row.pinterest_board_id) : null,
    name: String(row.name),
    description: row.description ? String(row.description) : null,
    cover_image_url: row.cover_image_url ? String(row.cover_image_url) : null,
    source_type: row.source_type as SourceType,
    is_selected_for_styling: Boolean(row.is_selected_for_styling),
    aggregated_style_profile: (row.aggregated_style_profile as Record<string, unknown>) || {},
    pin_count: Number(row.pin_count || 0),
    last_synced_at: row.last_synced_at ? new Date(String(row.last_synced_at)).toISOString() : null,
    created_at: new Date(String(row.created_at)).toISOString(),
    updated_at: new Date(String(row.updated_at)).toISOString(),
  };
}

function mapPinRow(row: Record<string, unknown>): PinterestPin {
  return {
    id: String(row.id),
    user_id: String(row.user_id),
    board_id: String(row.board_id),
    pinterest_pin_id: row.pinterest_pin_id ? String(row.pinterest_pin_id) : null,
    title: row.title ? String(row.title) : null,
    description: row.description ? String(row.description) : null,
    image_url: String(row.image_url),
    source_url: row.source_url ? String(row.source_url) : null,
    source_type: row.source_type as SourceType,
    extracted_color_hex: Array.isArray(row.extracted_color_hex)
      ? (row.extracted_color_hex as string[])
      : [],
    extracted_vibe_tags: Array.isArray(row.extracted_vibe_tags)
      ? (row.extracted_vibe_tags as string[])
      : [],
    silhouette_summary: row.silhouette_summary ? String(row.silhouette_summary) : null,
    ai_analysis: (row.ai_analysis as Record<string, unknown>) || {},
    is_included: Boolean(row.is_included),
    created_at: new Date(String(row.created_at)).toISOString(),
  };
}

export async function initDatabase(): Promise<void> {
  if (dbMode === 'supabase_pg') {
    try {
      const p = getPool();
      await p.query('SELECT 1');
      // Pastikan user demo ada jika DB baru diinisialisasi tanpa seed.sql
      const userCheck = await p.query('SELECT id FROM users LIMIT 1');
      if (userCheck.rowCount === 0) {
        const seed = buildDefaultSeedData();
        await p.query(
          `INSERT INTO users (id, email, password_hash, full_name, skin_tone, skin_undertone, height_cm, weight_kg, preferred_fits, style_notes, theme_preference)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
           ON CONFLICT (email) DO NOTHING`,
          [
            seed.user.id,
            seed.user.email,
            'demo-local-only-not-for-prod',
            seed.user.full_name,
            seed.user.skin_tone,
            seed.user.skin_undertone,
            seed.user.height_cm,
            seed.user.weight_kg,
            seed.user.preferred_fits,
            seed.user.style_notes,
            seed.user.theme_preference,
          ]
        );
      }
      console.log('[DB] Terhubung ke Supabase PostgreSQL');
      return;
    } catch (err) {
      console.error('[DB] Gagal terhubung ke Supabase PostgreSQL, fallback ke Local JSON:', err);
      dbMode = 'local_json';
    }
  }
  readLocalDb();
  console.log(`[DB] Menggunakan Local JSON Store (${LOCAL_DB_PATH})`);
}

export const store = {
  // ─── USER / PROFILE ────────────────────────────────────────
  async getUser(userId: string = DEFAULT_USER_ID): Promise<UserProfile> {
    if (dbMode === 'supabase_pg') {
      const res = await getPool().query('SELECT * FROM users WHERE id = $1 LIMIT 1', [userId]);
      if (res.rowCount && res.rows[0]) return mapUserRow(res.rows[0]);
      const anyRes = await getPool().query('SELECT * FROM users ORDER BY created_at ASC LIMIT 1');
      if (anyRes.rowCount && anyRes.rows[0]) return mapUserRow(anyRes.rows[0]);
      throw new Error('User default tidak ditemukan di database.');
    }
    const db = readLocalDb();
    return db.users.find((u) => u.id === userId) || db.users[0];
  },

  async updateUserProfile(
    userId: string,
    patch: Partial<
      Pick<
        UserProfile,
        | 'full_name'
        | 'skin_tone'
        | 'skin_undertone'
        | 'height_cm'
        | 'weight_kg'
        | 'preferred_fits'
        | 'style_notes'
        | 'theme_preference'
      >
    >
  ): Promise<UserProfile> {
    if (dbMode === 'supabase_pg') {
      const current = await this.getUser(userId);
      const res = await getPool().query(
        `UPDATE users
         SET full_name = $2,
             skin_tone = $3,
             skin_undertone = $4,
             height_cm = $5,
             weight_kg = $6,
             preferred_fits = $7,
             style_notes = $8,
             theme_preference = $9
         WHERE id = $1
         RETURNING *`,
        [
          current.id,
          patch.full_name ?? current.full_name,
          patch.skin_tone ?? current.skin_tone,
          patch.skin_undertone ?? current.skin_undertone,
          patch.height_cm ?? current.height_cm,
          patch.weight_kg ?? current.weight_kg,
          patch.preferred_fits ?? current.preferred_fits,
          patch.style_notes !== undefined ? patch.style_notes : current.style_notes,
          patch.theme_preference ?? current.theme_preference,
        ]
      );
      return mapUserRow(res.rows[0]);
    }
    const db = readLocalDb();
    const idx = db.users.findIndex((u) => u.id === userId);
    const targetIdx = idx >= 0 ? idx : 0;
    db.users[targetIdx] = {
      ...db.users[targetIdx],
      ...patch,
      updated_at: new Date().toISOString(),
    };
    writeLocalDb(db);
    return db.users[targetIdx];
  },

  // ─── PINTEREST CONNECTION ──────────────────────────────────
  async getPinterestConnection(userId: string): Promise<PinterestConnection | null> {
    if (dbMode === 'supabase_pg') {
      const res = await getPool().query(
        'SELECT * FROM pinterest_connections WHERE user_id = $1 LIMIT 1',
        [userId]
      );
      if (!res.rowCount || !res.rows[0]) return null;
      const r = res.rows[0];
      return {
        id: String(r.id),
        user_id: String(r.user_id),
        pinterest_user_id: r.pinterest_user_id ? String(r.pinterest_user_id) : null,
        pinterest_username: r.pinterest_username ? String(r.pinterest_username) : null,
        access_token_encrypted: r.access_token_encrypted ? String(r.access_token_encrypted) : null,
        refresh_token_encrypted: r.refresh_token_encrypted
          ? String(r.refresh_token_encrypted)
          : null,
        token_expires_at: r.token_expires_at
          ? new Date(String(r.token_expires_at)).toISOString()
          : null,
        scopes: Array.isArray(r.scopes) ? (r.scopes as string[]) : [],
        is_mock_mode: Boolean(r.is_mock_mode),
        last_synced_at: r.last_synced_at
          ? new Date(String(r.last_synced_at)).toISOString()
          : null,
        created_at: new Date(String(r.created_at)).toISOString(),
        updated_at: new Date(String(r.updated_at)).toISOString(),
      };
    }
    const db = readLocalDb();
    return db.pinterest_connections.find((c) => c.user_id === userId) || null;
  },

  async upsertPinterestConnection(
    conn: Omit<PinterestConnection, 'id' | 'created_at' | 'updated_at'>
  ): Promise<PinterestConnection> {
    if (dbMode === 'supabase_pg') {
      const res = await getPool().query(
        `INSERT INTO pinterest_connections (
          user_id, pinterest_user_id, pinterest_username,
          access_token_encrypted, refresh_token_encrypted, token_expires_at,
          scopes, is_mock_mode, last_synced_at
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
        ON CONFLICT (user_id) DO UPDATE SET
          pinterest_user_id = EXCLUDED.pinterest_user_id,
          pinterest_username = EXCLUDED.pinterest_username,
          access_token_encrypted = EXCLUDED.access_token_encrypted,
          refresh_token_encrypted = EXCLUDED.refresh_token_encrypted,
          token_expires_at = EXCLUDED.token_expires_at,
          scopes = EXCLUDED.scopes,
          is_mock_mode = EXCLUDED.is_mock_mode,
          last_synced_at = EXCLUDED.last_synced_at
        RETURNING *`,
        [
          conn.user_id,
          conn.pinterest_user_id,
          conn.pinterest_username,
          conn.access_token_encrypted,
          conn.refresh_token_encrypted,
          conn.token_expires_at,
          conn.scopes,
          conn.is_mock_mode,
          conn.last_synced_at,
        ]
      );
      const r = res.rows[0];
      return {
        ...conn,
        id: String(r.id),
        created_at: new Date(String(r.created_at)).toISOString(),
        updated_at: new Date(String(r.updated_at)).toISOString(),
      };
    }
    const db = readLocalDb();
    const now = new Date().toISOString();
    const idx = db.pinterest_connections.findIndex((c) => c.user_id === conn.user_id);
    if (idx >= 0) {
      db.pinterest_connections[idx] = {
        ...db.pinterest_connections[idx],
        ...conn,
        updated_at: now,
      };
      writeLocalDb(db);
      return db.pinterest_connections[idx];
    }
    const created: PinterestConnection = {
      ...conn,
      id: uuidv4(),
      created_at: now,
      updated_at: now,
    };
    db.pinterest_connections.push(created);
    writeLocalDb(db);
    return created;
  },

  // ─── WARDROBE ITEMS ────────────────────────────────────────
  async listWardrobeItems(
    userId: string,
    filters?: { category?: WardrobeCategory; search?: string }
  ): Promise<WardrobeItem[]> {
    if (dbMode === 'supabase_pg') {
      const clauses: string[] = ['user_id = $1', 'is_active = TRUE'];
      const params: unknown[] = [userId];
      if (filters?.category) {
        params.push(filters.category);
        clauses.push(`category = $${params.length}`);
      }
      if (filters?.search && filters.search.trim()) {
        params.push(`%${filters.search.trim().toLowerCase()}%`);
        clauses.push(
          `(LOWER(name) LIKE $${params.length} OR LOWER(COALESCE(sub_category,'')) LIKE $${params.length})`
        );
      }
      const res = await getPool().query(
        `SELECT * FROM wardrobe_items WHERE ${clauses.join(' AND ')} ORDER BY created_at DESC`,
        params
      );
      return res.rows.map(mapWardrobeRow);
    }
    const db = readLocalDb();
    let items = db.wardrobe_items.filter((i) => i.user_id === userId && i.is_active);
    if (filters?.category) {
      items = items.filter((i) => i.category === filters.category);
    }
    if (filters?.search && filters.search.trim()) {
      const q = filters.search.trim().toLowerCase();
      items = items.filter(
        (i) =>
          i.name.toLowerCase().includes(q) ||
          (i.sub_category || '').toLowerCase().includes(q) ||
          i.dominant_colors.some((c) => c.toLowerCase().includes(q)) ||
          i.style_tags.some((t) => t.toLowerCase().includes(q))
      );
    }
    return items.sort((a, b) => b.created_at.localeCompare(a.created_at));
  },

  async createWardrobeItem(
    item: Omit<WardrobeItem, 'id' | 'created_at' | 'updated_at'>
  ): Promise<WardrobeItem> {
    if (dbMode === 'supabase_pg') {
      const id = uuidv4();
      const res = await getPool().query(
        `INSERT INTO wardrobe_items (
          id, user_id, name, category, sub_category, image_url, thumbnail_url,
          dominant_colors, color_hex_palette, pattern, fit_type, style_tags,
          occasions, weather_suitability, ai_raw_analysis, is_active, wear_count
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17)
        RETURNING *`,
        [
          id,
          item.user_id,
          item.name,
          item.category,
          item.sub_category,
          item.image_url,
          item.thumbnail_url,
          item.dominant_colors,
          item.color_hex_palette,
          item.pattern,
          item.fit_type,
          item.style_tags,
          item.occasions,
          item.weather_suitability,
          JSON.stringify(item.ai_raw_analysis || {}),
          item.is_active,
          item.wear_count,
        ]
      );
      return mapWardrobeRow(res.rows[0]);
    }
    const db = readLocalDb();
    const now = new Date().toISOString();
    const created: WardrobeItem = {
      ...item,
      id: uuidv4(),
      created_at: now,
      updated_at: now,
    };
    db.wardrobe_items.push(created);
    writeLocalDb(db);
    return created;
  },

  async updateWardrobeItem(
    userId: string,
    id: string,
    patch: Partial<
      Pick<
        WardrobeItem,
        | 'name'
        | 'category'
        | 'sub_category'
        | 'dominant_colors'
        | 'color_hex_palette'
        | 'pattern'
        | 'fit_type'
        | 'style_tags'
        | 'occasions'
        | 'weather_suitability'
      >
    >
  ): Promise<WardrobeItem | null> {
    if (dbMode === 'supabase_pg') {
      const existingRes = await getPool().query(
        'SELECT * FROM wardrobe_items WHERE id = $1 AND user_id = $2 LIMIT 1',
        [id, userId]
      );
      if (!existingRes.rowCount) return null;
      const cur = mapWardrobeRow(existingRes.rows[0]);
      const res = await getPool().query(
        `UPDATE wardrobe_items
         SET name=$3, category=$4, sub_category=$5, dominant_colors=$6,
             color_hex_palette=$7, pattern=$8, fit_type=$9, style_tags=$10,
             occasions=$11, weather_suitability=$12
         WHERE id=$1 AND user_id=$2
         RETURNING *`,
        [
          id,
          userId,
          patch.name ?? cur.name,
          patch.category ?? cur.category,
          patch.sub_category !== undefined ? patch.sub_category : cur.sub_category,
          patch.dominant_colors ?? cur.dominant_colors,
          patch.color_hex_palette ?? cur.color_hex_palette,
          patch.pattern ?? cur.pattern,
          patch.fit_type ?? cur.fit_type,
          patch.style_tags ?? cur.style_tags,
          patch.occasions ?? cur.occasions,
          patch.weather_suitability ?? cur.weather_suitability,
        ]
      );
      return mapWardrobeRow(res.rows[0]);
    }
    const db = readLocalDb();
    const idx = db.wardrobe_items.findIndex((i) => i.id === id && i.user_id === userId);
    if (idx < 0) return null;
    db.wardrobe_items[idx] = {
      ...db.wardrobe_items[idx],
      ...patch,
      updated_at: new Date().toISOString(),
    };
    writeLocalDb(db);
    return db.wardrobe_items[idx];
  },

  async deleteWardrobeItem(userId: string, id: string): Promise<boolean> {
    if (dbMode === 'supabase_pg') {
      const res = await getPool().query(
        'DELETE FROM wardrobe_items WHERE id = $1 AND user_id = $2',
        [id, userId]
      );
      return Boolean(res.rowCount && res.rowCount > 0);
    }
    const db = readLocalDb();
    const before = db.wardrobe_items.length;
    db.wardrobe_items = db.wardrobe_items.filter((i) => !(i.id === id && i.user_id === userId));
    db.outfit_recommendation_items = db.outfit_recommendation_items.filter(
      (oi) => oi.wardrobe_item_id !== id
    );
    writeLocalDb(db);
    return db.wardrobe_items.length < before;
  },

  // ─── PINTEREST BOARDS & PINS ───────────────────────────────
  async listBoardsWithPins(userId: string): Promise<PinterestBoard[]> {
    if (dbMode === 'supabase_pg') {
      const bRes = await getPool().query(
        'SELECT * FROM pinterest_boards WHERE user_id = $1 ORDER BY created_at ASC',
        [userId]
      );
      const pRes = await getPool().query(
        'SELECT * FROM pinterest_pins WHERE user_id = $1 ORDER BY created_at DESC',
        [userId]
      );
      const pinsByBoard = new Map<string, PinterestPin[]>();
      for (const row of pRes.rows) {
        const pin = mapPinRow(row);
        const list = pinsByBoard.get(pin.board_id) || [];
        list.push(pin);
        pinsByBoard.set(pin.board_id, list);
      }
      return bRes.rows.map((row) => {
        const board = mapBoardRow(row);
        const pins = pinsByBoard.get(board.id) || [];
        return { ...board, pin_count: pins.length, pins };
      });
    }
    const db = readLocalDb();
    return db.pinterest_boards
      .filter((b) => b.user_id === userId)
      .map((b) => {
        const pins = db.pinterest_pins
          .filter((p) => p.board_id === b.id && p.user_id === userId)
          .sort((a, z) => z.created_at.localeCompare(a.created_at));
        return { ...b, pin_count: pins.length, pins };
      });
  },

  async upsertBoard(
    board: Omit<PinterestBoard, 'created_at' | 'updated_at' | 'pins'>
  ): Promise<PinterestBoard> {
    if (dbMode === 'supabase_pg') {
      const res = await getPool().query(
        `INSERT INTO pinterest_boards (
          id, user_id, pinterest_board_id, name, description, cover_image_url,
          source_type, is_selected_for_styling, aggregated_style_profile, pin_count, last_synced_at
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
        ON CONFLICT (user_id, pinterest_board_id) DO UPDATE SET
          name = EXCLUDED.name,
          description = EXCLUDED.description,
          cover_image_url = COALESCE(EXCLUDED.cover_image_url, pinterest_boards.cover_image_url),
          source_type = EXCLUDED.source_type,
          aggregated_style_profile = EXCLUDED.aggregated_style_profile,
          pin_count = EXCLUDED.pin_count,
          last_synced_at = EXCLUDED.last_synced_at
        RETURNING *`,
        [
          board.id,
          board.user_id,
          board.pinterest_board_id,
          board.name,
          board.description,
          board.cover_image_url,
          board.source_type,
          board.is_selected_for_styling,
          JSON.stringify(board.aggregated_style_profile || {}),
          board.pin_count,
          board.last_synced_at,
        ]
      );
      return mapBoardRow(res.rows[0]);
    }
    const db = readLocalDb();
    const now = new Date().toISOString();
    const idx = db.pinterest_boards.findIndex(
      (b) =>
        b.user_id === board.user_id &&
        ((board.pinterest_board_id && b.pinterest_board_id === board.pinterest_board_id) ||
          b.id === board.id)
    );
    if (idx >= 0) {
      db.pinterest_boards[idx] = {
        ...db.pinterest_boards[idx],
        name: board.name,
        description: board.description,
        cover_image_url: board.cover_image_url ?? db.pinterest_boards[idx].cover_image_url,
        source_type: board.source_type,
        aggregated_style_profile: board.aggregated_style_profile,
        pin_count: board.pin_count,
        last_synced_at: board.last_synced_at,
        updated_at: now,
      };
      writeLocalDb(db);
      return db.pinterest_boards[idx];
    }
    const created: PinterestBoard = { ...board, created_at: now, updated_at: now };
    db.pinterest_boards.push(created);
    writeLocalDb(db);
    return created;
  },

  async upsertPin(pin: Omit<PinterestPin, 'created_at'>): Promise<PinterestPin> {
    if (dbMode === 'supabase_pg') {
      const res = await getPool().query(
        `INSERT INTO pinterest_pins (
          id, user_id, board_id, pinterest_pin_id, title, description, image_url,
          source_url, source_type, extracted_color_hex, extracted_vibe_tags,
          silhouette_summary, ai_analysis, is_included
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14)
        ON CONFLICT (board_id, pinterest_pin_id) DO UPDATE SET
          title = EXCLUDED.title,
          description = EXCLUDED.description,
          image_url = EXCLUDED.image_url,
          source_url = EXCLUDED.source_url,
          extracted_color_hex = EXCLUDED.extracted_color_hex,
          extracted_vibe_tags = EXCLUDED.extracted_vibe_tags,
          silhouette_summary = EXCLUDED.silhouette_summary,
          ai_analysis = EXCLUDED.ai_analysis
        RETURNING *`,
        [
          pin.id,
          pin.user_id,
          pin.board_id,
          pin.pinterest_pin_id,
          pin.title,
          pin.description,
          pin.image_url,
          pin.source_url,
          pin.source_type,
          pin.extracted_color_hex,
          pin.extracted_vibe_tags,
          pin.silhouette_summary,
          JSON.stringify(pin.ai_analysis || {}),
          pin.is_included,
        ]
      );
      return mapPinRow(res.rows[0]);
    }
    const db = readLocalDb();
    const now = new Date().toISOString();
    const idx = db.pinterest_pins.findIndex(
      (p) =>
        p.board_id === pin.board_id &&
        ((pin.pinterest_pin_id && p.pinterest_pin_id === pin.pinterest_pin_id) || p.id === pin.id)
    );
    if (idx >= 0) {
      db.pinterest_pins[idx] = { ...db.pinterest_pins[idx], ...pin };
      writeLocalDb(db);
      return db.pinterest_pins[idx];
    }
    const created: PinterestPin = { ...pin, created_at: now };
    db.pinterest_pins.push(created);
    const bIdx = db.pinterest_boards.findIndex((b) => b.id === pin.board_id);
    if (bIdx >= 0) {
      db.pinterest_boards[bIdx].pin_count = db.pinterest_pins.filter(
        (p) => p.board_id === pin.board_id
      ).length;
    }
    writeLocalDb(db);
    return created;
  },

  async updateBoardSelection(
    userId: string,
    boardId: string,
    isSelected: boolean
  ): Promise<PinterestBoard | null> {
    if (dbMode === 'supabase_pg') {
      const res = await getPool().query(
        'UPDATE pinterest_boards SET is_selected_for_styling = $3 WHERE id = $1 AND user_id = $2 RETURNING *',
        [boardId, userId, isSelected]
      );
      return res.rowCount ? mapBoardRow(res.rows[0]) : null;
    }
    const db = readLocalDb();
    const idx = db.pinterest_boards.findIndex((b) => b.id === boardId && b.user_id === userId);
    if (idx < 0) return null;
    db.pinterest_boards[idx].is_selected_for_styling = isSelected;
    db.pinterest_boards[idx].updated_at = new Date().toISOString();
    writeLocalDb(db);
    return db.pinterest_boards[idx];
  },

  async updatePinIncluded(
    userId: string,
    pinId: string,
    isIncluded: boolean
  ): Promise<PinterestPin | null> {
    if (dbMode === 'supabase_pg') {
      const res = await getPool().query(
        'UPDATE pinterest_pins SET is_included = $3 WHERE id = $1 AND user_id = $2 RETURNING *',
        [pinId, userId, isIncluded]
      );
      return res.rowCount ? mapPinRow(res.rows[0]) : null;
    }
    const db = readLocalDb();
    const idx = db.pinterest_pins.findIndex((p) => p.id === pinId && p.user_id === userId);
    if (idx < 0) return null;
    db.pinterest_pins[idx].is_included = isIncluded;
    writeLocalDb(db);
    return db.pinterest_pins[idx];
  },

  // ─── OUTFIT RECOMMENDATIONS ────────────────────────────────
  async saveOutfitRecommendations(
    outfits: Array<{
      user_id: string;
      board_id: string | null;
      inspired_by_pin_id: string | null;
      title: string;
      occasion: OutfitRecommendation['occasion'];
      weather: OutfitRecommendation['weather'];
      reasoning: string;
      skin_tone_note: string | null;
      proportion_tip: string | null;
      color_harmony_score: number;
      style_match_score: number;
      items: Array<{
        wardrobe_item_id: string;
        slot: WardrobeCategory;
        styling_note: string | null;
      }>;
    }>
  ): Promise<OutfitRecommendation[]> {
    if (dbMode === 'supabase_pg') {
      const savedIds: string[] = [];
      const client = await getPool().connect();
      try {
        await client.query('BEGIN');
        for (const o of outfits) {
          const recId = uuidv4();
          await client.query(
            `INSERT INTO outfit_recommendations (
              id, user_id, board_id, inspired_by_pin_id, title, occasion, weather,
              reasoning, skin_tone_note, proportion_tip, color_harmony_score, style_match_score, is_favorite
            ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,FALSE)`,
            [
              recId,
              o.user_id,
              o.board_id,
              o.inspired_by_pin_id,
              o.title,
              o.occasion,
              o.weather,
              o.reasoning,
              o.skin_tone_note,
              o.proportion_tip,
              o.color_harmony_score,
              o.style_match_score,
            ]
          );
          for (const it of o.items) {
            await client.query(
              `INSERT INTO outfit_recommendation_items (id, recommendation_id, wardrobe_item_id, slot, styling_note)
               VALUES ($1,$2,$3,$4,$5)
               ON CONFLICT (recommendation_id, wardrobe_item_id) DO NOTHING`,
              [uuidv4(), recId, it.wardrobe_item_id, it.slot, it.styling_note]
            );
          }
          savedIds.push(recId);
        }
        await client.query('COMMIT');
      } catch (err) {
        await client.query('ROLLBACK');
        throw err;
      } finally {
        client.release();
      }
      const userId = outfits[0]?.user_id || DEFAULT_USER_ID;
      const all = await this.listOutfitRecommendations(userId);
      const idSet = new Set(savedIds);
      return all.filter((r) => idSet.has(r.id));
    }

    const db = readLocalDb();
    const now = new Date().toISOString();
    const savedIds: string[] = [];

    for (const o of outfits) {
      const recId = uuidv4();
      db.outfit_recommendations.push({
        id: recId,
        user_id: o.user_id,
        board_id: o.board_id,
        inspired_by_pin_id: o.inspired_by_pin_id,
        title: o.title,
        occasion: o.occasion,
        weather: o.weather,
        reasoning: o.reasoning,
        skin_tone_note: o.skin_tone_note,
        proportion_tip: o.proportion_tip,
        color_harmony_score: o.color_harmony_score,
        style_match_score: o.style_match_score,
        is_favorite: false,
        created_at: now,
        updated_at: now,
      });
      const seenItems = new Set<string>();
      for (const it of o.items) {
        if (seenItems.has(it.wardrobe_item_id)) continue;
        seenItems.add(it.wardrobe_item_id);
        db.outfit_recommendation_items.push({
          id: uuidv4(),
          recommendation_id: recId,
          wardrobe_item_id: it.wardrobe_item_id,
          slot: it.slot,
          styling_note: it.styling_note,
        });
      }
      savedIds.push(recId);
    }
    writeLocalDb(db);
    const userId = outfits[0]?.user_id || DEFAULT_USER_ID;
    const all = await this.listOutfitRecommendations(userId);
    const idSet = new Set(savedIds);
    return all.filter((r) => idSet.has(r.id));
  },

  async listOutfitRecommendations(
    userId: string,
    options?: { favoriteOnly?: boolean; occasion?: string }
  ): Promise<OutfitRecommendation[]> {
    if (dbMode === 'supabase_pg') {
      const clauses = ['user_id = $1'];
      const params: unknown[] = [userId];
      if (options?.favoriteOnly) {
        clauses.push('is_favorite = TRUE');
      }
      if (options?.occasion) {
        params.push(options.occasion);
        clauses.push(`occasion = $${params.length}`);
      }
      const recsRes = await getPool().query(
        `SELECT * FROM outfit_recommendations WHERE ${clauses.join(' AND ')} ORDER BY created_at DESC`,
        params
      );
      if (!recsRes.rowCount) return [];
      const [itemsRes, wardrobeRes, pinsRes, boardsRes] = await Promise.all([
        getPool().query('SELECT * FROM outfit_recommendation_items'),
        getPool().query('SELECT * FROM wardrobe_items WHERE user_id = $1', [userId]),
        getPool().query('SELECT * FROM pinterest_pins WHERE user_id = $1', [userId]),
        getPool().query('SELECT * FROM pinterest_boards WHERE user_id = $1', [userId]),
      ]);
      const wMap = new Map<string, WardrobeItem>();
      for (const r of wardrobeRes.rows) wMap.set(String(r.id), mapWardrobeRow(r));
      const pMap = new Map<string, PinterestPin>();
      for (const r of pinsRes.rows) pMap.set(String(r.id), mapPinRow(r));
      const bMap = new Map<string, string>();
      for (const r of boardsRes.rows) bMap.set(String(r.id), String(r.name));

      return recsRes.rows.map((r) => {
        const recId = String(r.id);
        const items: OutfitRecommendationItem[] = itemsRes.rows
          .filter((it) => String(it.recommendation_id) === recId)
          .map((it) => ({
            id: String(it.id),
            recommendation_id: recId,
            wardrobe_item_id: String(it.wardrobe_item_id),
            slot: it.slot as WardrobeCategory,
            styling_note: it.styling_note ? String(it.styling_note) : null,
            wardrobe_item: wMap.get(String(it.wardrobe_item_id)),
          }))
          .filter((it) => Boolean(it.wardrobe_item));
        const pinId = r.inspired_by_pin_id ? String(r.inspired_by_pin_id) : null;
        const boardId = r.board_id ? String(r.board_id) : null;
        return {
          id: recId,
          user_id: String(r.user_id),
          board_id: boardId,
          inspired_by_pin_id: pinId,
          title: String(r.title),
          occasion: r.occasion as OutfitRecommendation['occasion'],
          weather: r.weather as OutfitRecommendation['weather'],
          reasoning: String(r.reasoning),
          skin_tone_note: r.skin_tone_note ? String(r.skin_tone_note) : null,
          proportion_tip: r.proportion_tip ? String(r.proportion_tip) : null,
          color_harmony_score: r.color_harmony_score !== null ? Number(r.color_harmony_score) : null,
          style_match_score: r.style_match_score !== null ? Number(r.style_match_score) : null,
          is_favorite: Boolean(r.is_favorite),
          created_at: new Date(String(r.created_at)).toISOString(),
          updated_at: new Date(String(r.updated_at)).toISOString(),
          items,
          inspired_by_pin: pinId ? pMap.get(pinId) || null : null,
          board_name: boardId ? bMap.get(boardId) || null : null,
        };
      });
    }

    const db = readLocalDb();
    let recs = db.outfit_recommendations.filter((r) => r.user_id === userId);
    if (options?.favoriteOnly) {
      recs = recs.filter((r) => r.is_favorite);
    }
    if (options?.occasion) {
      recs = recs.filter((r) => r.occasion === options.occasion);
    }
    const wMap = new Map(db.wardrobe_items.map((w) => [w.id, w]));
    const pMap = new Map(db.pinterest_pins.map((p) => [p.id, p]));
    const bMap = new Map(db.pinterest_boards.map((b) => [b.id, b.name]));

    return recs
      .sort((a, b) => b.created_at.localeCompare(a.created_at))
      .map((r) => ({
        ...r,
        items: db.outfit_recommendation_items
          .filter((it) => it.recommendation_id === r.id)
          .map((it) => ({ ...it, wardrobe_item: wMap.get(it.wardrobe_item_id) }))
          .filter((it) => Boolean(it.wardrobe_item)),
        inspired_by_pin: r.inspired_by_pin_id ? pMap.get(r.inspired_by_pin_id) || null : null,
        board_name: r.board_id ? bMap.get(r.board_id) || null : null,
      }));
  },

  async toggleOutfitFavorite(
    userId: string,
    id: string,
    isFavorite?: boolean
  ): Promise<OutfitRecommendation | null> {
    if (dbMode === 'supabase_pg') {
      const existing = await getPool().query(
        'SELECT is_favorite FROM outfit_recommendations WHERE id = $1 AND user_id = $2 LIMIT 1',
        [id, userId]
      );
      if (!existing.rowCount) return null;
      const next = isFavorite !== undefined ? isFavorite : !Boolean(existing.rows[0].is_favorite);
      await getPool().query(
        'UPDATE outfit_recommendations SET is_favorite = $3 WHERE id = $1 AND user_id = $2',
        [id, userId, next]
      );
      const list = await this.listOutfitRecommendations(userId);
      return list.find((r) => r.id === id) || null;
    }
    const db = readLocalDb();
    const idx = db.outfit_recommendations.findIndex((r) => r.id === id && r.user_id === userId);
    if (idx < 0) return null;
    db.outfit_recommendations[idx].is_favorite =
      isFavorite !== undefined ? isFavorite : !db.outfit_recommendations[idx].is_favorite;
    db.outfit_recommendations[idx].updated_at = new Date().toISOString();
    writeLocalDb(db);
    const list = await this.listOutfitRecommendations(userId);
    return list.find((r) => r.id === id) || null;
  },

  async deleteOutfitRecommendation(userId: string, id: string): Promise<boolean> {
    if (dbMode === 'supabase_pg') {
      const res = await getPool().query(
        'DELETE FROM outfit_recommendations WHERE id = $1 AND user_id = $2',
        [id, userId]
      );
      return Boolean(res.rowCount && res.rowCount > 0);
    }
    const db = readLocalDb();
    const before = db.outfit_recommendations.length;
    db.outfit_recommendations = db.outfit_recommendations.filter(
      (r) => !(r.id === id && r.user_id === userId)
    );
    db.outfit_recommendation_items = db.outfit_recommendation_items.filter(
      (it) => it.recommendation_id !== id
    );
    writeLocalDb(db);
    return db.outfit_recommendations.length < before;
  },
};
