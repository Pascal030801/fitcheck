import { Router } from 'express';
import { DEFAULT_USER_ID } from '../data/mockPinterest';
import { uploadMiddleware } from '../middleware/upload';
import { store } from '../repositories/store';
import { saveImageFile } from '../services/storage.service';
import { analyzeWardrobeImage } from '../services/vision.service';
import { WardrobeCategory } from '../types/models';

const router = Router();
const VALID_CATEGORIES = new Set<WardrobeCategory>(['top', 'bottom', 'outer', 'shoes', 'accessory']);

router.get('/', async (req, res, next) => {
  try {
    const user = await store.getUser(DEFAULT_USER_ID);
    const rawCat = typeof req.query.category === 'string' ? req.query.category : '';
    const category = VALID_CATEGORIES.has(rawCat as WardrobeCategory)
      ? (rawCat as WardrobeCategory)
      : undefined;
    const search = typeof req.query.search === 'string' ? req.query.search : undefined;
    const items = await store.listWardrobeItems(user.id, { category, search });
    res.json({ items });
  } catch (err) {
    next(err);
  }
});

router.post('/upload', uploadMiddleware.array('images', 12), async (req, res, next) => {
  try {
    const user = await store.getUser(DEFAULT_USER_ID);
    const files = (req.files as Express.Multer.File[]) || [];
    if (!files.length) {
      res.status(400).json({ error: 'Pilih minimal 1 foto pakaian untuk diunggah.' });
      return;
    }

    const rawManualCat = typeof req.body?.category === 'string' ? req.body.category : '';
    const manualCategory = VALID_CATEGORIES.has(rawManualCat as WardrobeCategory)
      ? (rawManualCat as WardrobeCategory)
      : undefined;

    const createdItems = [];
    for (const file of files) {
      const [{ imageUrl }, analysis] = await Promise.all([
        saveImageFile(file.buffer, file.mimetype, file.originalname, 'wardrobe'),
        analyzeWardrobeImage(file.buffer, file.mimetype, file.originalname, manualCategory),
      ]);

      const created = await store.createWardrobeItem({
        user_id: user.id,
        name: analysis.name,
        category: manualCategory || analysis.category,
        sub_category: analysis.sub_category,
        image_url: imageUrl,
        thumbnail_url: null,
        dominant_colors: analysis.dominant_colors,
        color_hex_palette: analysis.color_hex_palette,
        pattern: analysis.pattern,
        fit_type: analysis.fit_type,
        style_tags: analysis.style_tags,
        occasions: analysis.occasions,
        weather_suitability: analysis.weather_suitability,
        ai_raw_analysis: analysis.ai_raw_analysis,
        is_active: true,
        wear_count: 0,
      });
      createdItems.push(created);
    }

    res.status(201).json({ items: createdItems, count: createdItems.length });
  } catch (err) {
    next(err);
  }
});

router.patch('/:id', async (req, res, next) => {
  try {
    const user = await store.getUser(DEFAULT_USER_ID);
    const body = req.body || {};
    const patch: Record<string, unknown> = {};
    if (typeof body.name === 'string' && body.name.trim()) patch.name = body.name.trim();
    if (VALID_CATEGORIES.has(body.category)) patch.category = body.category;
    if (body.sub_category !== undefined)
      patch.sub_category = body.sub_category ? String(body.sub_category) : null;
    if (Array.isArray(body.dominant_colors))
      patch.dominant_colors = body.dominant_colors.map(String).filter(Boolean);
    if (Array.isArray(body.color_hex_palette))
      patch.color_hex_palette = body.color_hex_palette.map(String).filter(Boolean);
    if (typeof body.pattern === 'string') patch.pattern = body.pattern;
    if (typeof body.fit_type === 'string') patch.fit_type = body.fit_type;
    if (Array.isArray(body.style_tags))
      patch.style_tags = body.style_tags.map(String).filter(Boolean);
    if (Array.isArray(body.occasions))
      patch.occasions = body.occasions.map(String).filter(Boolean);
    if (Array.isArray(body.weather_suitability))
      patch.weather_suitability = body.weather_suitability.map(String).filter(Boolean);

    const updated = await store.updateWardrobeItem(user.id, req.params.id, patch);
    if (!updated) {
      res.status(404).json({ error: 'Item wardrobe tidak ditemukan.' });
      return;
    }
    res.json({ item: updated });
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const user = await store.getUser(DEFAULT_USER_ID);
    const deleted = await store.deleteWardrobeItem(user.id, req.params.id);
    if (!deleted) {
      res.status(404).json({ error: 'Item wardrobe tidak ditemukan.' });
      return;
    }
    res.json({ deleted: true, id: req.params.id });
  } catch (err) {
    next(err);
  }
});

export default router;
