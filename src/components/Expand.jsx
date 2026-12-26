import './Expand.css';

/*
 * Opens and closes a block of content. Height and opacity ease out over 350ms (fast first,
 * then slow). Closed content cannot be tabbed into or read by screen readers.
 */
export default function Expand({ open, id, children }) {
  return (
    <div id={id} className="expand" data-open={open} inert={!open}>
      <div className="expand__inner">{children}</div>
    </div>
  );
}
