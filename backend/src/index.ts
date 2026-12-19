import cors from 'cors';
import express from 'express';
import path from 'path';
import { capabilities, env } from './config/env';
import { errorHandler } from './middleware/errorHandler';
import { getDbMode, initDatabase } from './repositories/store';
import outfitRoutes from './routes/outfit.routes';
import pinterestRoutes from './routes/pinterest.routes';
import profileRoutes from './routes/profile.routes';
import wardrobeRoutes from './routes/wardrobe.routes';

const app = express();

app.use(
  cors({
    origin: [env.frontendUrl, 'http://localhost:3000', 'http://127.0.0.1:3000'],
    credentials: true,
  })
);
app.use(express.json({ limit: '4mb' }));
app.use(express.urlencoded({ extended: true }));

// Static assets: sample SVGs & local uploaded photos
app.use('/sample-assets', express.static(path.resolve(process.cwd(), 'public', 'sample-assets')));
app.use('/uploads', express.static(path.resolve(process.cwd(), 'uploads')));

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'fitcheck-backend',
    db_mode: getDbMode(),
    storage_mode: capabilities.hasSupabaseStorage ? 'supabase_storage' : 'local_disk',
    ai_mode: capabilities.hasGeminiKey ? env.geminiModel : 'heuristic_engine',
    pinterest_oauth: capabilities.hasPinterestOAuth,
    timestamp: new Date().toISOString(),
  });
});

app.use('/api/profile', profileRoutes);
app.use('/api/pinterest', pinterestRoutes);
app.use('/api/wardrobe', wardrobeRoutes);
app.use('/api/outfits', outfitRoutes);

app.use(errorHandler);

async function bootstrap() {
  await initDatabase();
  app.listen(env.port, () => {
    console.log(`[FitCheck Backend] Berjalan di http://localhost:${env.port}`);
    console.log(
      `[FitCheck Backend] DB=${getDbMode()} | Storage=${
        capabilities.hasSupabaseStorage ? 'supabase' : 'local'
      } | AI=${capabilities.hasGeminiKey ? env.geminiModel : 'heuristic'}`
    );
  });
}

bootstrap().catch((err) => {
  console.error('[FitCheck Backend] Fatal startup error:', err);
  process.exit(1);
});
