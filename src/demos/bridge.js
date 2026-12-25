/*
 * A tiny hand-off between the storefront and the store admin. Orders placed in
 * the shop are kept here (in memory, for this visit) and the admin picks them
 * up when it opens, so an order placed in one demo shows up in the other.
 */

const placed = [];

/** The first order number the shop hands out. The admin's newest seeded order is ALN-10428. */
export const FIRST_SHOP_ORDER_NO = 10429;

export const nextShopOrderNo = () => FIRST_SHOP_ORDER_NO + placed.length;
export const recordShopOrder = order => { placed.push(order); };
export const shopOrders = () => placed.slice();
