import { Input, Select } from '../../atoms/Fields';
import FormField from '../../molecules/FormField';
import { PROVINCES } from '../../lib/validate';
import * as v from '../../lib/validate';

export default function AddressStep({ form, set, show, blur }) {
  return (
    <div className="s-fieldgrid">
      <FormField label="Street address" className="is-wide" error={show('line1')}>
        {p => <Input {...p} autoComplete="address-line1" value={form.line1} onChange={e => set('line1', e.target.value)} onBlur={() => blur('line1')} />}
      </FormField>
      <FormField label="Apartment, unit or landmark" optional className="is-wide">
        {p => <Input {...p} autoComplete="address-line2" value={form.line2} onChange={e => set('line2', e.target.value)} />}
      </FormField>
      <FormField label="City or municipality" error={show('city')}>
        {p => <Input {...p} autoComplete="address-level2" value={form.city} onChange={e => set('city', e.target.value)} onBlur={() => blur('city')} />}
      </FormField>
      <FormField label="Province" error={show('province')}>
        {p => (
          <Select {...p} autoComplete="address-level1" value={form.province} onChange={e => set('province', e.target.value)} onBlur={() => blur('province')}>
            <option value="">Choose a province</option>
            {PROVINCES.map(x => <option key={x} value={x}>{x}</option>)}
          </Select>
        )}
      </FormField>
      <FormField label="Postal code" error={show('postal')} valid={!!form.postal && !v.postal(form.postal)}>
        {p => <Input {...p} autoComplete="postal-code" inputMode="numeric" maxLength={4} value={form.postal} onChange={e => set('postal', e.target.value.replace(/\D/g, ''))} onBlur={() => blur('postal')} />}
      </FormField>
    </div>
  );
}
