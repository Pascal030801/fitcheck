import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(process.cwd(), '.env') });
dotenv.config({ path: path.resolve(process.cwd(), '..', '.env') });

const rawPort = Number(process.env.PORT || 4000);

export const env = {
  port: Number.isFinite(rawPort) ? rawPort : 4000,
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:3000',
  backendUrl: process.env.BACKEND_URL || `http://localhost:${Number.isFinite(rawPort) ? rawPort : 4000}`,
  databaseUrl: (process.env.DATABASE_URL || '').trim(),
  supabaseUrl: (process.env.SUPABASE_URL || '').trim(),
  supabaseServiceRoleKey: (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim(),
  supabaseStorageBucket: (process.env.SUPABASE_STORAGE_BUCKET || 'fitcheck-media').trim(),
  geminiApiKey: (process.env.GEMINI_API_KEY || '').trim(),
  geminiModel: (process.env.GEMINI_MODEL || 'gemini-2.5-flash').trim(),
  pinterestClientId: (process.env.PINTEREST_CLIENT_ID || '').trim(),
  pinterestClientSecret: (process.env.PINTEREST_CLIENT_SECRET || '').trim(),
  pinterestRedirectUri:
    (process.env.PINTEREST_REDIRECT_URI || '').trim() ||
    `http://localhost:${Number.isFinite(rawPort) ? rawPort : 4000}/api/pinterest/callback`,
  pinterestApiBaseUrl: (process.env.PINTEREST_API_BASE_URL || 'https://api.pinterest.com/v5').trim(),
  tokenEncryptionKey:
    (process.env.TOKEN_ENCRYPTION_KEY || '').trim() ||
    '0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef',
};

export const capabilities = {
  hasDatabaseUrl: env.databaseUrl.length > 0,
  hasSupabaseStorage: env.supabaseUrl.length > 0 && env.supabaseServiceRoleKey.length > 0,
  hasGeminiKey: env.geminiApiKey.length > 0,
  hasPinterestOAuth: env.pinterestClientId.length > 0 && env.pinterestClientSecret.length > 0,
};
