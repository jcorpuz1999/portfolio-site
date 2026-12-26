# Jeremiah Corpuz, portfolio

Vite, React 19 and framer-motion. Deployed to GitHub Pages at
https://jcorpuz1999.github.io/portfolio-site/

## Run it

```bash
npm install
npm run dev        # local dev server
npm run lint
npm run build      # production build in dist/
npm run deploy     # builds, then publishes dist/ to the gh-pages branch
```

## What is where

| Path | What it holds |
| --- | --- |
| `src/data/portfolio.js` | All the portfolio text: headline, case studies, live project blurbs, skills, contact. Check the lines marked `CONFIRM` |
| `src/data/projects.js` | The list on the Templates and side projects page |
| `src/styles/tokens.css` | The design system: colours, type scale, spacing, shadows, gradients, motion |
| `src/lib/motion.js` | Motion numbers in one place: frame rates, press scale, expand, tick, digit roll, pull |
| `src/pages/PortfolioPage.jsx` | The main one-page portfolio (node navigation, five sections: Overview, Selected work, Live projects, About, Contact) |
| `src/components/AnimLink.jsx` | A link or button with an animated [useAnimations](https://useanimations.com) icon (MIT) |
| `src/pages/ProjectsPage.jsx` | Templates and side projects list, at `#/projects` |
| `src/pages/EmailDemoPage.jsx` | Email viewer, at `#/projects/email` |
| `public/demos/email/` | The email itself (`order-confirmation.html`) and its images |
| `src/demos/admin/` | The store admin dashboard, at `#/projects/admin` |
| `src/demos/shop/` | The storefront, at `#/projects/shop` |
| `src/demos/catalog.js` | The product catalogue and pricing rules shared by shop and admin |
| `src/demos/bridge.js` | Hands shop orders to the admin so they show up there |
| `src/demos/photoList.js` | The photo list: which photo belongs to which product, and who to credit |
| `src/demos/photos.js` | Finds each photo: a file in `src/assets/photos`, else the Unsplash CDN |
| `src/demos/Photo.jsx` | Photo component that falls back to a drawn product if a photo fails |
| `src/assets/photos/` | Photo files that ship with the site, named by key (`mug-sage.jpg`) |
| `scripts/fetch-photos.mjs` | `npm run photos`: downloads the listed photos into `src/assets/photos` |

## Design system

Everything visual comes from `src/styles/tokens.css`, so a change there changes the whole portfolio.

- **One hue per theme, two families.** Dark: navy paper (hue 267) with cream ink (hue 95). Light: warm paper (hue 82) with violet ink (hue 276). Every shade in a family keeps its hue and only lightness and chroma change.
- **Highlights stick out.** `--mark` is a bright yellow on dark and a solid violet on light, and is only used on the one thing that matters in a block.
- **Type.** Fraunces for headings, Instrument Sans for text. Nothing below 15px (`--fs-sm`) and nothing lighter than weight 400.
- **Shadows are tinted** with the surface hue (`--sh-1/2/3`), never black. **Gradients are eased** (12 stops in OKLab), so there are no visible bands.
- **Buttons never wrap.** Button rows stay on one line where they fit and stack full width on phones.
- **Focus ring.** Every control keeps a 3px ring on keyboard focus, and focus moves to the section heading when you jump with the navigation, so keyboard users never lose their place.
- **Contrast.** Body text, links, highlights and the focus ring all pass WCAG AA in both themes. Re-check the pairs if you change a colour.

The demos (shop, admin, email) keep their own brand colours on purpose, because they stand in for other businesses.

## Motion rules

All numbers live in `src/lib/motion.js` and `tokens.css`.

| What | Rule | Where |
| --- | --- | --- |
| Frame rate | 60 fps is normal, 120 fps is the best case (everything is scaled by frame time, so it follows the display), 25 fps is the floor | `Background.jsx` |
| Button press | Scales to 95% in 90ms, then springs back with a little overshoot. Very wide buttons shrink by at most 18px | `lib/press.js`, started in `main.jsx` |
| Numbers that change | Digits roll, one place at a time, 100ms apart, starting with the last digit | `components/RollingText.jsx` |
| Cards that expand | 350ms, ease-out (fast first, then slow) | `components/Expand.jsx`, `--dur-expand` |
| Success icon | The circle draws first (250ms), then the tick (to 470ms in total) | `components/SuccessIcon.jsx` |
| Pull to refresh | Phone width only. Wider screens get a Refresh button that does the same thing | `components/PullToRefresh.jsx`, `RefreshButton.jsx` |
| Reduced motion | Everything above turns off or becomes instant when the visitor asks for less motion | all of the above |

**Frame-rate guard.** The background canvas times its own frames. If it cannot stay near 60 fps for two measurements in a row it switches to a light version (fewer moving dots, normal resolution, no cursor glow). If the light version cannot hold 25 fps it stops animating and keeps a still dot grid, so the background never drags the page down. You can see the current level in the browser with `document.querySelector('canvas.background').dataset.quality` (`full`, `light` or `still`).

**Pull to refresh.** On a phone, pull down from the top of the page. On the portfolio it reloads the page, in the admin demo it brings in a few made-up orders (so the dashboard numbers roll), and in the shop it re-checks an order's status on the tracking page. On wider screens use the Refresh button (top right on the portfolio and admin, next to the order status in the shop). Both call `triggerRefresh()` in `src/lib/ptr.js`, so they show the same spinner and tick. The gesture ignores sideways swipes, scrolling inside the page, open dialogs and sliders.

## Meta tags and the preview image

`index.html` holds the title, description, canonical link, theme colours, Open Graph and Twitter tags, and the JSON-LD for search engines. The preview image is `public/og-preview.png` (1200 by 630). To change it, edit `scripts/og-preview.html`, open it in a browser at 1200 by 630 and save a screenshot over the PNG. Chat apps cache previews, so use their debugger to refresh a link after you change it.

`public/sitemap.xml` and `public/robots.txt` are included. GitHub Pages serves them under `/portfolio-site/`, where crawlers do not look, so submit the sitemap URL in Google Search Console instead.

## Routes

The site uses hash routes (`#/projects`) because GitHub Pages has no server
rewrite for deep links. A reload on any route works, and the section links on
the main page still scroll within the page.

## The three demos

All three belong to a made-up shop called Alon Goods. Every name, order, price
and address is invented sample data.

- **Email**: a table-based, inline-styled order confirmation with an Outlook
  fallback, a preheader, a mobile layout and `prefers-color-scheme` dark mode.
  The viewer previews it at desktop and mobile widths, forces light or dark,
  shows the source, and copies the HTML with absolute image URLs. It has been
  checked in Chromium only, so send a test to Gmail, Apple Mail and Outlook
  before using it for real.
- **Admin dashboard**: orders, products, customers, analytics and settings.
  Charts are drawn with d3 scales and shapes, rendered through React SVG. State
  lives in memory (a reducer), so changes last until the page reloads.
  Shortcuts: `Ctrl` or `Cmd` + `K` for the command palette, `?` for the list.
- **Storefront**: home, catalogue with filters, product pages, cart, a five step
  checkout, order confirmation, order tracking, wishlist and help pages. It is
  structured with atomic design and has its own design notes page at
  `#/projects/shop/design`.

## The storefront

```
src/demos/shop/
  atoms/       Button, Price, Badge, Rating, Fields, Spinner, Logo, ProductImage
  molecules/   QuantityStepper, FormField, SwatchGroup, AddToCartButton, SearchBox, ...
  organisms/   Header, CartDrawer, ProductCard, FilterPanel, BuyBox, OrderSummary,
               checkout/ (the four checkout steps and the wallet modal)
  templates/   ShopLayout, CheckoutLayout
  pages/       Home, Catalog, Product, Cart, Checkout, Confirmation, Track, ...
  lib/         pricing, delivery, validation and order helpers (no React)
  styles/      tokens, base, atoms, molecules, organisms, pages
```

**Motion.** Durations and easing live in `shop/motion.js` (150, 240 and 400 ms;
ease-out on the way in, ease-in on the way out). Checkout is nearly still on
purpose. Everything respects `prefers-reduced-motion`.

**Orders reach the admin.** Place an order in the shop and it appears at the top
of the admin Orders list as the next number (`ALN-10429` and up). It lasts until
the page reloads. The cart and wishlist are kept in `localStorage`.

**Rules the shop and admin share** (`catalog.js`): standard delivery is
₱120 and free from ₱2,000, Express is ₱250 in Metro Manila only, pickup is free,
cash on delivery is allowed up to ₱10,000, and VAT is shown as included at 12%.
Coupons: `WELCOME10`, `SALE1111`, `SALE1212`, `SAVE150`, `FREESHIP`.

**Test payments.** Checkout is a demo and says so. Card `4242 4242 4242 4242`
succeeds and `4000 0000 0000 0002` shows a decline. GCash and Maya open a
simulated approval window. Never type a real card number into it.

## Photos

Product and room photos are free-to-use stock photos. The list, with a credit for
each, is in `src/demos/photoList.js`; today they are all from
[Unsplash](https://unsplash.com/license).

Each photo is found in this order:

1. A file in `src/assets/photos/` named after its key, such as `mug-sage.jpg` or
   `room-living.jpg`. It ships with the site, so it loads fast and does not
   depend on another website being up.
2. The Unsplash image CDN, for list entries that have an `id`.
3. The drawn product in `src/assets/demos/`, so a layout never has a hole in it.

**Keep the photos in the repo (recommended).** Run this once, then commit the new
files and deploy:

```
npm run photos
```

It downloads about 1200 px wide copies of the listed photos into
`src/assets/photos/` (19 files, a few MB). It skips any key that already has
a file, so a photo you saved yourself is never replaced. Use
`npm run photos -- --force` to download again, or
`npm run photos -- --only=mug-sage,room-living` to fetch just some.

**Use photos from another site.** Pexels, Pixabay, Shopify Burst and Kaboompics all
offer free photos, and Flickr has some under open licences. For each photo:

1. Download it and save it as `src/assets/photos/<key>.jpg` (use the key it is for,
   for example `candle-cedar.jpg`). Around 1200 px on the long side and under 250 KB
   keeps pages quick.
2. In `src/demos/photoList.js`, replace that key's entry with
   `own('Pexels', 'Photographer name', 'https://…photo page…', 'https://…photographer page…')`
   so the credit on the design notes page names the right site.

Check the licence on each photo's own page before you use it. The sites' general
terms: Pexels and Pixabay photos are free for commercial use without attribution,
Shopify Burst photos are royalty-free, and Kaboompics has two licences, so make
sure a photo is under its standard one and not "Editorial Use Only". On Flickr each
photo has its own licence, and many need a credit or do not allow commercial use.
Credits are shown on the shop's design notes page and linked in its footer.

The shop's home page screenshot in `src/assets/projects/shop.png` is a normal
image file. Retake it from the live page after you change the photos.

The email demo uses its own images in `public/demos/email/img/`.

## Add another template or side project

1. Put a 16:10 screenshot in `src/assets/projects/`.
2. Add an entry to `src/data/projects.js` (title, summary, tags, `to`, thumbnail).
3. Add a route for it in `src/App.jsx`. Lazy-load it like the others so the main
   page stays small.

## Dependencies added for the demos

`react-router-dom` (routing), `d3` (chart math), `lucide-react` (icons),
`@fontsource-variable/bricolage-grotesque` and
`@fontsource-variable/hanken-grotesk` (the shop's fonts, bundled so nothing loads
from Google).
