export const Input = ({ className = '', ...p }) => <input className={`s-input ${className}`} {...p} />;
export const Select = ({ className = '', children, ...p }) => <select className={`s-select ${className}`} {...p}>{children}</select>;
export const Textarea = ({ className = '', ...p }) => <textarea className={`s-textarea ${className}`} {...p} />;
export const Checkbox = ({ children, className = '', ...p }) => (
  <label className={`s-check ${className}`}><input type="checkbox" {...p} /><span>{children}</span></label>
);
