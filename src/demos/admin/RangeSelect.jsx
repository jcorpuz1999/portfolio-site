import { RANGES } from './analytics';

export default function RangeSelect({ days, onChange }) {
  return (
    <label className="a-rangeselect">
      <span className="a-vh">Date range</span>
      <select className="a-select" value={days} onChange={e => onChange(Number(e.target.value))}>
        {RANGES.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}
      </select>
    </label>
  );
}
