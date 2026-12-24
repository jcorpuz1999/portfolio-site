import Photo from '../../Photo';

/* A product photo in a square tile. `img` is the catalogue key, e.g. "mug-sage". `size` is the picture's width in px. */
export default function ProductImage({ img, alt, className = '', eager, children, imgRef, size = 480 }) {
  return (
    <div className={`s-tile ${className}`}>
      <Photo name={img} w={size} alt={alt} eager={eager} imgRef={imgRef} />
      {children}
    </div>
  );
}
