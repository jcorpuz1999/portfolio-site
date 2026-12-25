# Demo photos

Product and room photos for the Alon Goods shop and its admin demo.

- Name each file after its key in `src/demos/photoList.js`, for example `mug-sage.jpg`,
  `candle-cedar.jpg` or `room-living.jpg`. `.jpg`, `.jpeg`, `.png`, `.webp` and `.avif` all work.
- `npm run photos` downloads the Unsplash photos listed in `photoList.js` into this folder.
  It skips any key that already has a file, so a photo you saved yourself is kept.
- A photo from another site (Pexels, Pixabay, Shopify Burst, Kaboompics, Flickr): save it here
  as `<key>.jpg`, then add a credit entry for that key in `photoList.js`.
- Around 1200 px on the long side and under 250 KB per file keeps the pages quick.
- If a key has no file here, the site loads its Unsplash photo instead, and if that fails too,
  it shows the drawn illustration.
