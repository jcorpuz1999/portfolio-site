/*
 * How product and room photos reach the page. The list itself, and how to swap
 * or add a photo, is in photoList.js.
 *
 * Order of preference for each key:
 *   1. src/assets/photos/<key>.jpg (or .jpeg, .png, .webp, .avif), shipped with the site
 *   2. the Unsplash CDN, for entries that have an `id`
 *   3. the drawn illustration in src/assets/demos (handled by Photo.jsx)
 */
import { productImage } from './catalog';
import { PHOTOS, UNSPLASH_CDN } from './photoList';

export { PHOTOS };

/* Files in src/assets/photos, by key: { 'mug-sage': '/assets/mug-sage-3f2a.jpg', … }.
   The folder can be empty; then everything comes from the CDN. */
const LOCAL = Object.fromEntries(
  Object.entries(import.meta.glob('../assets/photos/*.{jpg,jpeg,png,webp,avif}', { eager: true, query: '?url', import: 'default' }))
    .map(([path, url]) => [path.split('/').pop().replace(/\.[^.]+$/, ''), url]),
);

/* Which room scene suits which product. Every product has a scene of its own,
   so the "In a room" view is never the same picture twice. */
const ROOM_FOR = [
  [/^mug-/, 'room-mug'],
  [/^napkins-/, 'room-table'],
  [/^candle-pandan/, 'room-pandan'],
  [/^candle-calamansi/, 'room-calamansi'],
  [/^candle-/, 'room-candles'],
  [/^planter-/, 'room-shelf'],
  [/^basket-/, 'room-basket'],
];
export const roomFor = key => ROOM_FOR.find(([re]) => re.test(key))?.[1] ?? 'room-living';

/* Where a key's photo comes from, with an alias resolved to the photo it points at. */
const find = key => {
  const e = PHOTOS[key];
  if (!e) return null;
  const from = e.alias ? PHOTOS[e.alias] : e;
  if (!from) return null;
  const file = LOCAL[e.alias || key] || LOCAL[key] || '';
  return { ...from, ...(e.alias ? { tone: e.tone } : null), file };
};

/* A photo that failed to load once is not asked for again this visit. */
const failed = new Set();
export const markFailed = key => { failed.add(key); };
export const hasFailed = key => failed.has(key);

/** The image address for a key at a size, or '' when there is no photo (or it failed). */
export function photoUrl(key, w = 480, h = w, dpr = 1) {
  const e = find(key);
  if (!e || failed.has(key)) return '';
  if (e.file) return e.file;
  if (!e.id) return '';
  const crop = e.crop ? `&crop=${e.crop}` : '';
  return `${UNSPLASH_CDN}${e.id}?auto=format&fit=crop${crop}&w=${Math.round(w * dpr)}&h=${Math.round(h * dpr)}&q=72`;
}

export const photoTone = key => find(key)?.tone || '';
export const photoZoom = key => find(key)?.zoomAt || '50% 55%';
export const photoPos = key => find(key)?.pos || '';

/** Photo if there is one, otherwise the illustration. For places that need a plain address. */
export const bestSrc = (key, w, h) => photoUrl(key, w, h) || productImage(key) || '';

/* ---------- Credits ---------- */

const UTM = 'utm_source=alon_goods_demo&utm_medium=referral';

/** The links for one credit: the photo's page and the photographer's page. */
function creditLinks(e) {
  if (e.site === 'Unsplash' && e.page) {
    return {
      photo: `https://unsplash.com/photos/${e.page}?${UTM}`,
      byUrl: e.user ? `https://unsplash.com/@${e.user}?${UTM}` : '',
    };
  }
  return { photo: e.url || '', byUrl: e.profile || '' };
}

/** One entry per photo, for the credits list. */
export const CREDITS = Object.entries(PHOTOS)
  .filter(([, e]) => !e.alias)
  .map(([key, e]) => ({ key, by: e.by, site: e.site || 'Unsplash', ...creditLinks(e) }));
