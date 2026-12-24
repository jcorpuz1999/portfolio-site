export const SHOP = '/projects/shop';
export const to = (path = '') => `${SHOP}${path}`;
export const productPath = slug => to(`/product/${slug}`);
