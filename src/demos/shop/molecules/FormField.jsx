import { useId } from 'react';
import { AlertCircle, Check } from 'lucide-react';

/*
 * Label, control, hint and error as one group, so the label stays next to its field.
 * Pass a function as the child and spread the props it receives onto the control.
 */
export default function FormField({ label, error, hint, valid, optional, adornment, className = '', children }) {
  const id = useId();
  const describedBy = error ? `${id}-err` : hint ? `${id}-hint` : undefined;
  const props = { id, 'aria-invalid': error ? 'true' : undefined, 'aria-describedby': describedBy };
  return (
    <div className={`s-field${className ? ` ${className}` : ''}`}>
      <label htmlFor={id} className="s-field__label">
        {label}{optional && <span className="s-muted"> (optional)</span>}
      </label>
      <div className="s-field__control">
        {children(props)}
        {adornment && <span className="s-field__adorn">{adornment}</span>}
        {valid && !error && !adornment && <Check className="s-field__tick" size={18} aria-hidden="true" />}
      </div>
      {error
        ? <p id={`${id}-err`} className="s-field__error" role="alert"><AlertCircle size={15} aria-hidden="true" />{error}</p>
        : hint && <p id={`${id}-hint`} className="s-field__hint">{hint}</p>}
    </div>
  );
}
