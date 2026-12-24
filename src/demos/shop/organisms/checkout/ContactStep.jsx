import { Input } from '../../atoms/Fields';
import FormField from '../../molecules/FormField';
import * as v from '../../lib/validate';

export default function ContactStep({ form, set, show, blur }) {
  return (
    <div className="s-fieldgrid">
      <FormField label="Email" className="is-wide" error={show('email')} valid={!!form.email && !v.email(form.email)} hint="We send your receipt and tracking here.">
        {p => <Input {...p} type="email" autoComplete="email" inputMode="email" value={form.email} onChange={e => set('email', e.target.value)} onBlur={() => blur('email')} />}
      </FormField>
      <FormField label="Full name" error={show('name')} valid={!!form.name.trim()}>
        {p => <Input {...p} autoComplete="name" value={form.name} onChange={e => set('name', e.target.value)} onBlur={() => blur('name')} />}
      </FormField>
      <FormField label="Mobile number" error={show('phone')} valid={!!form.phone && !v.phone(form.phone)} hint="The courier may call before delivery.">
        {p => <Input {...p} type="tel" autoComplete="tel" inputMode="tel" placeholder="0917 123 4567" value={form.phone} onChange={e => set('phone', v.formatPhone(e.target.value))} onBlur={() => blur('phone')} />}
      </FormField>
    </div>
  );
}
