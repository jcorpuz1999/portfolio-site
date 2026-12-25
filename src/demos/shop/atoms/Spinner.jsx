export const Spinner = () => <span className="s-spinner" role="status" aria-label="Loading" />;
export const Skeleton = ({ w = '100%', h = 16, r, style }) => <span className="s-skel" style={{ display: 'block', width: w, height: h, borderRadius: r, ...style }} aria-hidden="true" />;
