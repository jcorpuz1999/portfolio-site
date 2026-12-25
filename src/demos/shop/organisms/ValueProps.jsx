import { Banknote, PackageCheck, RotateCcw, Truck } from 'lucide-react';

const ITEMS = [
  [Truck, 'Free shipping over ₱2,000', 'Standard delivery in 3 to 5 business days. Express next day in Metro Manila.'],
  [Banknote, 'Pay the way you like', 'Card, GCash, Maya, or cash on delivery for orders up to ₱10,000.'],
  [RotateCcw, '14-day returns', 'Changed your mind? Send unused items back for a refund.'],
  [PackageCheck, 'Plastic-free packing', 'Wrapped in recycled paper and cardboard, nothing else.'],
];

export default function ValueProps() {
  return (
    <ul className="s-values">
      {ITEMS.map(([Icon, title, text]) => (
        <li key={title}>
          <span className="s-values__icon"><Icon size={22} aria-hidden="true" /></span>
          <h3 className="s-h3">{title}</h3>
          <p className="s-small s-muted">{text}</p>
        </li>
      ))}
    </ul>
  );
}
