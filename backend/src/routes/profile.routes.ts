import { Router } from 'express';
import { DEFAULT_USER_ID } from '../data/mockPinterest';
import { store } from '../repositories/store';

const router = Router();

router.get('/', async (_req, res, next) => {
  try {
    const profile = await store.getUser(DEFAULT_USER_ID);
    res.json({ profile });
  } catch (err) {
    next(err);
  }
});

router.put('/', async (req, res, next) => {
  try {
    const user = await store.getUser(DEFAULT_USER_ID);
    const {
      full_name,
      skin_tone,
      skin_undertone,
      height_cm,
      weight_kg,
      preferred_fits,
      style_notes,
      theme_preference,
    } = req.body || {};

    const patch: Record<string, unknown> = {};
    if (typeof full_name === 'string' && full_name.trim()) patch.full_name = full_name.trim();
    if (typeof skin_tone === 'string' && skin_tone.trim()) patch.skin_tone = skin_tone.trim();
    if (typeof skin_undertone === 'string' && skin_undertone.trim())
      patch.skin_undertone = skin_undertone.trim();
    if (height_cm !== undefined) {
      const h = Number(height_cm);
      if (Number.isFinite(h) && h >= 100 && h <= 250) patch.height_cm = Math.round(h);
    }
    if (weight_kg !== undefined) {
      const w = Number(weight_kg);
      if (Number.isFinite(w) && w >= 30 && w <= 250) patch.weight_kg = Number(w.toFixed(1));
    }
    if (Array.isArray(preferred_fits)) patch.preferred_fits = preferred_fits.map(String);
    if (style_notes !== undefined) patch.style_notes = style_notes ? String(style_notes) : null;
    if (['light', 'dark', 'system'].includes(theme_preference))
      patch.theme_preference = theme_preference;

    const updated = await store.updateUserProfile(user.id, patch);
    res.json({ profile: updated });
  } catch (err) {
    next(err);
  }
});

export default router;
