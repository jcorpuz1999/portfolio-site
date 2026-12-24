import { useRef, useState } from 'react';
import Photo from '../../Photo';
import { photoZoom, roomFor } from '../../photos';
import RoomScene from '../molecules/RoomScene';

const VIEWS = [
  { id: 'studio', label: 'Product view' },
  { id: 'room', label: 'In a room' },
  { id: 'detail', label: 'Close-up' },
];

/* Three ways to look at the product: on its own, in a room, and up close. */
export default function ProductGallery({ img, name, stageRef }) {
  const [view, setView] = useState('studio');
  const stage = useRef(null);
  const room = roomFor(img);
  const zoomAt = { transformOrigin: photoZoom(img) };

  const move = e => {
    if (view !== 'studio' || e.pointerType === 'touch') return;
    const el = stage.current;
    const r = el.getBoundingClientRect();
    el.style.setProperty('--zx', `${((e.clientX - r.left) / r.width) * 100}%`);
    el.style.setProperty('--zy', `${((e.clientY - r.top) / r.height) * 100}%`);
  };

  return (
    <div className="s-gallery">
      <div ref={el => { stage.current = el; if (stageRef) stageRef.current = el; }} className={`s-gallery__stage is-${view}`} onPointerMove={move}>
        <div key={`${view}-${img}`} className="s-gallery__view">
          {view === 'studio' && <Photo name={img} w={900} alt={name} eager />}
          {view === 'room' && (
            <Photo
              name={room} w={900} alt={`${name} styled in a living room`}
              fallback={<RoomScene img={img} label={`${name} shown on a shelf in a living room`} />}
            />
          )}
          {view === 'detail' && <Photo name={img} w={1100} alt={`Close-up of ${name}`} className="s-gallery__zoom" style={zoomAt} />}
        </div>
      </div>
      <div className="s-gallery__thumbs" role="group" aria-label="Product views">
        {VIEWS.map(v => (
          <button key={v.id} type="button" aria-pressed={view === v.id} aria-label={v.label} onClick={() => setView(v.id)} className={`s-thumb is-${v.id}`}>
            {v.id === 'room'
              ? <Photo name={room} w={168} alt="" fallback={<RoomScene img={img} mini />} />
              : <Photo name={img} w={v.id === 'detail' ? 400 : 168} alt="" className={v.id === 'detail' ? 's-gallery__zoom' : ''} style={v.id === 'detail' ? zoomAt : undefined} />}
          </button>
        ))}
      </div>
    </div>
  );
}
