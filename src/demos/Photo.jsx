import { useState } from 'react';
import { productImage } from './catalog';
import { hasFailed, markFailed, photoPos, photoTone, photoUrl } from './photos';

/*
 * A product or room photo that never leaves a hole. The photo comes from
 * src/assets/photos or, failing that, the Unsplash CDN (see photos.js). If it
 * is missing or fails to load, this shows `fallback` (a node) or, for
 * products, the illustration with the same catalogue key.
 */
export default function Photo({ name, w = 480, h = w, alt = '', className = '', imgRef, eager, fallback, style, ...rest }) {
  const [bad, setBad] = useState('');
  const url = photoUrl(name, w, h);
  const missing = !url || bad === name || hasFailed(name);

  if (missing) {
    if (fallback !== undefined) return fallback;
    const art = productImage(name);
    if (!art) return null;
    return <img ref={imgRef} src={art} alt={alt} width={w} height={h} className={className} loading={eager ? 'eager' : 'lazy'} decoding="async" style={style} {...rest} />;
  }

  const tone = photoTone(name);
  const pos = photoPos(name);
  const url2 = photoUrl(name, w, h, 2);
  const look = { ...(tone && { filter: tone }), ...(pos && { objectPosition: pos }), ...style };
  return (
    <img
      ref={imgRef}
      src={url}
      srcSet={url2 === url ? undefined : `${url} 1x, ${url2} 2x`}
      alt={alt}
      width={w}
      height={h}
      className={`is-photo ${className}`.trim()}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      referrerPolicy="no-referrer"
      style={look}
      onError={() => { markFailed(name); setBad(name); }}
      {...rest}
    />
  );
}
