import { Router } from 'express';
import { DEFAULT_USER_ID } from '../data/mockPinterest';
import { store } from '../repositories/store';
import { generateOutfitRecommendations } from '../services/styling.service';
import { Occasion, Weather } from '../types/models';

const router = Router();
const VALID_OCCASIONS = new Set<Occasion>(['casual', 'kerja', 'hangout', 'formal']);
const VALID_WEATHERS = new Set<Weather>(['panas', 'mendung', 'hujan', 'indoor_ac']);

router.get('/', async (req, res, next) => {
  try {
    const user = await store.getUser(DEFAULT_USER_ID);
    const favoriteOnly = req.query.favorite === 'true';
    const rawOcc = typeof req.query.occasion === 'string' ? req.query.occasion : '';
    const occasion = VALID_OCCASIONS.has(rawOcc as Occasion) ? rawOcc : undefined;
    const outfits = await store.listOutfitRecommendations(user.id, { favoriteOnly, occasion });
    res.json({ outfits });
  } catch (err) {
    next(err);
  }
});

router.post('/generate', async (req, res, next) => {
  try {
    const user = await store.getUser(DEFAULT_USER_ID);
    const body = req.body || {};
    const occasion: Occasion = VALID_OCCASIONS.has(body.occasion) ? body.occasion : 'casual';
    const weather: Weather = VALID_WEATHERS.has(body.weather) ? body.weather : 'panas';
    const count = Number(body.count || 4);
    const shuffleSeed = Number(body.shuffleSeed || Date.now());
    const boardIds = Array.isArray(body.boardIds) ? body.boardIds.map(String) : undefined;

    const result = await generateOutfitRecommendations(user.id, {
      occasion,
      weather,
      count,
      shuffleSeed,
      boardIds,
    });
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
});

router.patch('/:id/favorite', async (req, res, next) => {
  try {
    const user = await store.getUser(DEFAULT_USER_ID);
    const isFav =
      typeof req.body?.is_favorite === 'boolean' ? req.body.is_favorite : undefined;
    const updated = await store.toggleOutfitFavorite(user.id, req.params.id, isFav);
    if (!updated) {
      res.status(404).json({ error: 'Rekomendasi outfit tidak ditemukan.' });
      return;
    }
    res.json({ outfit: updated });
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const user = await store.getUser(DEFAULT_USER_ID);
    const deleted = await store.deleteOutfitRecommendation(user.id, req.params.id);
    if (!deleted) {
      res.status(404).json({ error: 'Rekomendasi outfit tidak ditemukan.' });
      return;
    }
    res.json({ deleted: true, id: req.params.id });
  } catch (err) {
    next(err);
  }
});

export default router;
