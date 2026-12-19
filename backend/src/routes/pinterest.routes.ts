import { Router } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { env } from '../config/env';
import { DEFAULT_USER_ID } from '../data/mockPinterest';
import { uploadMiddleware } from '../middleware/upload';
import { store } from '../repositories/store';
import {
  buildPinterestOAuthUrl,
  exchangePinterestCodeAndSave,
  getPinterestStatus,
  importPinFromUpload,
  importPinFromUrl,
  syncFromPinterestApi,
  syncMockBoards,
} from '../services/pinterest.service';

const router = Router();

router.get('/status', async (_req, res, next) => {
  try {
    const user = await store.getUser(DEFAULT_USER_ID);
    const status = await getPinterestStatus(user.id);
    res.json({ status });
  } catch (err) {
    next(err);
  }
});

router.get('/auth-url', (_req, res) => {
  const state = uuidv4();
  const url = buildPinterestOAuthUrl(state);
  if (!url) {
    res.json({
      oauth_configured: false,
      url: null,
      message:
        'PINTEREST_CLIENT_ID dan PINTEREST_CLIENT_SECRET belum diisi di backend/.env. Gunakan "Muat Board Demo (Mock Mode)", link URL, atau upload gambar manual.',
    });
    return;
  }
  res.json({ oauth_configured: true, url, state });
});

router.get('/callback', async (req, res) => {
  const code = typeof req.query.code === 'string' ? req.query.code : '';
  const redirectBase = `${env.frontendUrl.replace(/\/$/, '')}/pinterest`;
  if (!code) {
    res.redirect(`${redirectBase}?status=error&reason=missing_code`);
    return;
  }
  try {
    const user = await store.getUser(DEFAULT_USER_ID);
    await exchangePinterestCodeAndSave(user.id, code);
    await syncFromPinterestApi(user.id);
    res.redirect(`${redirectBase}?status=connected`);
  } catch (err) {
    console.error('[Pinterest Callback Error]', err);
    res.redirect(`${redirectBase}?status=error&reason=oauth_failed`);
  }
});

router.post('/sync', async (req, res, next) => {
  try {
    const user = await store.getUser(DEFAULT_USER_ID);
    const forceMock = Boolean(req.body?.forceMock);
    if (forceMock) {
      const boards = await syncMockBoards(user.id);
      const status = await getPinterestStatus(user.id);
      res.json({ mode: 'mock', status, boards });
      return;
    }
    const result = await syncFromPinterestApi(user.id);
    const status = await getPinterestStatus(user.id);
    res.json({ mode: result.mode, status, boards: result.boards });
  } catch (err) {
    next(err);
  }
});

router.get('/boards', async (_req, res, next) => {
  try {
    const user = await store.getUser(DEFAULT_USER_ID);
    const boards = await store.listBoardsWithPins(user.id);
    res.json({ boards });
  } catch (err) {
    next(err);
  }
});

router.patch('/boards/:id', async (req, res, next) => {
  try {
    const user = await store.getUser(DEFAULT_USER_ID);
    const isSelected = Boolean(req.body?.is_selected_for_styling);
    const updated = await store.updateBoardSelection(user.id, req.params.id, isSelected);
    if (!updated) {
      res.status(404).json({ error: 'Board tidak ditemukan.' });
      return;
    }
    res.json({ board: updated });
  } catch (err) {
    next(err);
  }
});

router.patch('/pins/:id', async (req, res, next) => {
  try {
    const user = await store.getUser(DEFAULT_USER_ID);
    const isIncluded = Boolean(req.body?.is_included);
    const updated = await store.updatePinIncluded(user.id, req.params.id, isIncluded);
    if (!updated) {
      res.status(404).json({ error: 'Pin tidak ditemukan.' });
      return;
    }
    res.json({ pin: updated });
  } catch (err) {
    next(err);
  }
});

router.post('/fallback/url', async (req, res, next) => {
  try {
    const user = await store.getUser(DEFAULT_USER_ID);
    const url = typeof req.body?.url === 'string' ? req.body.url.trim() : '';
    if (!url || !/^https?:\/\//i.test(url)) {
      res.status(400).json({ error: 'Masukkan URL yang valid (dimulai dengan http:// atau https://).' });
      return;
    }
    const pin = await importPinFromUrl(user.id, url, req.body?.title, req.body?.board_name);
    res.status(201).json({ pin });
  } catch (err) {
    next(err);
  }
});

router.post('/fallback/upload', uploadMiddleware.single('image'), async (req, res, next) => {
  try {
    const user = await store.getUser(DEFAULT_USER_ID);
    if (!req.file) {
      res.status(400).json({ error: 'File gambar referensi wajib dipilih.' });
      return;
    }
    const pin = await importPinFromUpload(user.id, req.file, req.body?.title, req.body?.board_name);
    res.status(201).json({ pin });
  } catch (err) {
    next(err);
  }
});

export default router;
