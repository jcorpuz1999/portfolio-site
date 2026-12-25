import { cutoutImage } from '../data';

/* A drawn room with a product on the shelf. Shown while a room photo loads, or if it cannot. */
export default function RoomScene({ img, mini = false, label }) {
  return (
    <span className={`s-room${mini ? ' s-room--mini' : ''}`} {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': 'true' })}>
      {!mini && <span className="s-room__window" />}
      <span className="s-room__shelf" />
      <img src={cutoutImage(img)} alt="" width="480" height="480" />
    </span>
  );
}
