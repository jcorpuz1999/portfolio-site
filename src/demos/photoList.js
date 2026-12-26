/*
 * The photo list for the demos (Alon Goods shop and its admin).
 *
 * This file is plain data with no imports, so scripts/fetch-photos.mjs can read
 * it too. How the photos are shown lives in photos.js.
 *
 * Every photo here is free-to-use stock photography. Today they are all from
 * Unsplash (https://unsplash.com/license).
 *
 * Two ways a photo reaches the page, tried in this order:
 *   1. A file in src/assets/photos named after its key, for example
 *      src/assets/photos/mug-sage.jpg. It ships with the site, so it loads fast
 *      and does not depend on anyone else's server. `npm run photos` downloads
 *      one for every entry below that has an `id`.
 *   2. The Unsplash image address built from `id`, loaded straight from their CDN.
 * If neither works, the drawn illustration in src/assets/demos takes its place.
 *
 * To use a photo from another site (Pexels, Pixabay, Shopify Burst, Kaboompics,
 * Flickr): save it as src/assets/photos/<key>.jpg and give the key a credit
 * entry with `own(...)` below. Leave `id` out; there is nothing to download.
 *
 *   'mug-sage': own('Pexels', 'Photographer name',
 *     'https://www.pexels.com/photo/…/', 'https://www.pexels.com/@photographer/'),
 *
 * Optional extras on any entry:
 *   crop    'top' | 'bottom' | 'left' | 'right' | 'entropy' | 'faces' (Unsplash CDN only)
 *   pos     where a cropped photo is anchored, as CSS object-position, e.g. '50% 30%'
 *   zoomAt  where the close-up "Detail" view zooms in, e.g. '40% 60%'
 *
 * Keys match the catalogue keys in catalog.js, plus a few room scenes.
 */

export const UNSPLASH_CDN = 'https://images.unsplash.com/';

/* An Unsplash photo. id: the part of the image address after
   https://images.unsplash.com/, by/user: photographer name and handle,
   page: the id at the end of the photo's Unsplash page. */
const ph = (id, by, user, page, extra = {}) => ({ site: 'Unsplash', id, by, user, page, ...extra });

/* A photo from any other site. No id, so there is nothing to download: the file
   is one you saved yourself. url/profile: the photo's page and the photographer's page. */
// eslint-disable-next-line no-unused-vars
const own = (site, by, url, profile = '', extra = {}) => ({ site, by, url, profile, ...extra });

export const PHOTOS = {
  'mug-sage': ph('photo-1781151748281-0588d9094d20', 'Shuang Yin', 'ysciaiwushuang_1989', 'MDwtKXaPJkA'),
  'mug-clay': ph('photo-1590422749897-47036da0b0ff', 'Diana Light', 'dreamcatchlight', 'u_jt9A7FADk'),
  'throw-oat': ph('photo-1759722667490-e5fd31b8dbd5', 'Costa Live', 'vendedorescostalive', 'Onyw32UMHKg'),
  'throw-stone': ph('photo-1548536207-7b32566ca27d', 'Kate P', 'kapla', 'dDCS9KJ1q8k'),
  'napkins-sage': ph('photo-1596433904747-e8b061219a71', 'Svitlana', 'kekse_und_ich', 'ASB-wPXJFGE'),
  'candle-pandan': ph('photo-1768690551852-124c1ffbc925', 'Chiara Guercio', 'chiara_01', '9kIa9Lvicl0'),
  'candle-cedar': ph('photo-1665124197613-ffbb755f4ac2', 'Laura Chouette', 'laurachouette', 'bUgjIlOPhJs'),
  'candle-calamansi': ph('photo-1787074647236-781bfee5d4c1', 'Md Ishak Rahman', 'mdishakrahman', 'dkeOJt3tCnE'),
  'planter-slate': ph('photo-1581782404271-b51b71af50e9', 'Annie Spratt', 'anniespratt', 'qBy0IwqWSm4'),
  'planter-chalk': ph('photo-1604762524889-3e2fcc145683', 'Annie Spratt', 'anniespratt', 'S7viz8JWxwY'),
  'basket-natural': ph('photo-1755716302361-3d2c12bfa008', 'Salvador Gómez Arellano', 'gomezalvador', 'KN8XLbbgUs8'),
  /* The charcoal basket is the natural photo, darkened, until it has a photo of its own. */
  'basket-charcoal': { alias: 'basket-natural', tone: 'grayscale(1) brightness(0.5) contrast(1.15)' },

  /* Room scenes, for the hero, the "In a room" view and the story band. Each product has its own
   (see ROOM_FOR in photos.js); the throw uses room-living, the cedar candle room-candles. */
  'room-living': ph('photo-1759722666324-864e47166a1e', 'Costa Live', 'vendedorescostalive', '4UEEOLU_AEA'),
  'room-candles': ph('photo-1791083046386-409d735a96e0', 'Ahmet Yüksek', 'ahmetyuksek', 'AoWV295_E7w'),
  'room-basket': ph('photo-1645542554266-b275c100103c', 'olimpia campean', 'olimpiaborodiunsplash', 'xPX4aD8kKQg'),
  'room-shelf': ph('photo-1611651625032-153048f0da00', 'Joran Quinten', 'joranquinten', 'Ugf8v3hePXM'),
  'room-mug': ph('photo-1662038271111-5b1c0b4157e8', 'Aimee Giles', 'aim52', 'u1QfqxhsrXQ'),
  'room-table': ph('photo-1788529933261-06dda639e214', 'Clay Banks', 'claybanks', 'UQwpRxPY80I'),
  'room-pandan': ph('photo-1680268608638-f8e1fc25e2cb', 'Alan Alves', 'alanalves', 'aCXn5v6CueQ'),
  'room-calamansi': ph('photo-1752436125009-88b3a08c96ca', 'Alexandr Popadin', 'irrabagon', '1mGCO9dqbvI'),
};
