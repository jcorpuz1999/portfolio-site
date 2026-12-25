import { seed, seedTeam, seedSettings, seedNotifications, NEXT_STATUS, STATUS_LABEL, priceOrder, buildTimeline, dayKey } from './data';
import { shopOrders } from '../bridge';

// Orders placed in the storefront during this visit are replayed on top of the seed data.
export const initialState = () => shopOrders().reduce(
  (state, o) => reducer(state, { type: 'order/create', channel: 'Website', ...o }),
  {
    ...seed(),
    team: seedTeam(),
    settings: seedSettings(),
    notifications: seedNotifications(),
    toasts: [],
    authed: true,
    banner: true,
  },
);

const STEP = {
  packing: ['Packing started', 'Items are being picked and wrapped'],
  shipped: ['Shipped', 'Handed to the courier'],
  delivered: ['Delivered', 'Left with the recipient'],
};

const patchOrder = (state, id, fn) => ({
  ...state,
  orders: state.orders.map(o => (o.id === id ? fn(o) : o)),
});

const advance = (o, at) => {
  const next = NEXT_STATUS[o.status];
  if (!next) return o;
  const [label, note] = STEP[next];
  return { ...o, status: next, timeline: [...o.timeline, { at, label, note: next === 'shipped' ? `Tracking ${o.tracking}` : note }] };
};

export function reducer(state, a) {
  switch (a.type) {
    case 'order/advance':
      return patchOrder(state, a.id, o => advance(o, a.at));

    case 'order/status': {
      // Bulk move: set the same next stage on several orders.
      const ids = new Set(a.ids);
      return {
        ...state,
        orders: state.orders.map(o => {
          if (!ids.has(o.id)) return o;
          if (a.status === 'cancelled') {
            return o.status === 'new' || o.status === 'packing'
              ? { ...o, status: 'cancelled', timeline: [...o.timeline, { at: a.at, label: 'Order cancelled', note: 'Cancelled by the store' }] }
              : o;
          }
          return NEXT_STATUS[o.status] === a.status ? advance(o, a.at) : o;
        }),
      };
    }

    case 'order/cancel':
      return patchOrder(state, a.id, o => o.status === 'new' || o.status === 'packing'
        ? { ...o, status: 'cancelled', timeline: [...o.timeline, { at: a.at, label: 'Order cancelled', note: 'Cancelled by the store' }] }
        : o);

    case 'order/refund':
      return patchOrder(state, a.id, o => o.status === 'shipped' || o.status === 'delivered'
        ? { ...o, status: 'refunded', timeline: [...o.timeline, { at: a.at, label: 'Refund issued', note: `Full refund of ${a.amount}` }] }
        : o);

    case 'order/note':
      return patchOrder(state, a.id, o => ({ ...o, notes: [{ at: a.at, text: a.text, by: 'Demo Admin' }, ...o.notes] }));

    case 'order/create': {
      const no = a.no ?? Math.max(...state.orders.map(o => o.no)) + 1;
      let customers = state.customers;
      let customerId = a.customerId;
      // An order from the storefront belongs to the customer with the same email, if there is one.
      if (!customerId && a.customer.email) customerId = customers.find(c => c.email.toLowerCase() === a.customer.email.toLowerCase())?.id;
      if (!customerId) {
        customerId = `C-${1001 + customers.length}`;
        customers = [...customers, {
          id: customerId, name: a.customer.name, email: a.customer.email, phone: a.customer.phone || '+63 900 000 0000',
          city: a.customer.city, address: a.customer.address || `${a.customer.city}, Philippines`, joinedTs: a.at, orders: 1,
        }];
      } else {
        customers = customers.map(c => (c.id === customerId ? { ...c, orders: c.orders + 1 } : c));
      }
      const lines = a.lines.map(l => {
        const p = state.products.find(x => x.id === l.productId);
        return { productId: p.id, name: p.name, variant: p.variant, img: p.img, price: p.price, qty: l.qty };
      });
      const order = {
        id: `ALN-${no}`, no, ts: a.at, day: dayKey(new Date(a.at)), customerId,
        channel: a.channel, payment: a.payment, status: 'new', code: a.code, lines,
        tracking: `AL${String(no * 7919).slice(0, 9)}PH`, notes: [],
        ...priceOrder(lines, a.code),
      };
      // The storefront can charge for faster delivery; keep its total.
      if (a.shipping != null) {
        order.shipping = a.shipping;
        order.total = order.subtotal - order.discount + a.shipping;
        order.vat = Math.round((order.total * 12 / 112) * 100) / 100;
      }
      order.timeline = buildTimeline(order, a.at);
      const sold = Object.fromEntries(a.lines.map(l => [l.productId, l.qty]));
      return {
        ...state,
        customers,
        orders: [order, ...state.orders],
        products: state.products.map(p => (sold[p.id] ? { ...p, stock: Math.max(0, p.stock - sold[p.id]) } : p)),
        notifications: [{ id: `n-${no}`, text: `New order ${order.id} from ${customers.find(c => c.id === customerId).name}`, to: `/orders/${order.id}`, ts: a.at, read: false }, ...state.notifications],
      };
    }

    case 'product/save': {
      const exists = state.products.some(p => p.id === a.product.id);
      if (exists) return { ...state, products: state.products.map(p => (p.id === a.product.id ? { ...p, ...a.product } : p)) };
      const n = Math.max(...state.products.map(p => Number(p.id.slice(2)))) + 1;
      return { ...state, products: [{ ...a.product, id: `P-${n}`, cost: Math.round(a.product.price * 0.42) }, ...state.products] };
    }
    case 'product/delete':
      return { ...state, products: state.products.filter(p => p.id !== a.id) };
    case 'product/duplicate': {
      const src = state.products.find(p => p.id === a.id);
      if (!src) return state;
      const n = Math.max(...state.products.map(p => Number(p.id.slice(2)))) + 1;
      return { ...state, products: [{ ...src, id: `P-${n}`, name: `${src.name} (copy)`, sku: `${src.sku}-2`, status: 'draft', stock: 0 }, ...state.products] };
    }
    case 'product/restock':
      return { ...state, products: state.products.map(p => (p.id === a.id ? { ...p, stock: p.stock + a.qty } : p)) };

    case 'customer/add': {
      const id = `C-${1001 + state.customers.length}`;
      return {
        ...state,
        customers: [...state.customers, { id, name: a.name, email: a.email, phone: a.phone || '+63 900 000 0000', city: a.city, address: `${a.city}, Philippines`, joinedTs: a.at, orders: 0 }],
      };
    }

    case 'team/invite':
      return { ...state, team: [...state.team, { id: `U-${state.team.length + 1}`, name: a.name, email: a.email, role: a.role, lastActive: 'Invited' }] };
    case 'team/remove':
      return { ...state, team: state.team.filter(u => u.id !== a.id) };
    case 'team/role':
      return { ...state, team: state.team.map(u => (u.id === a.id ? { ...u, role: a.role } : u)) };

    case 'settings/set':
      return { ...state, settings: { ...state.settings, ...a.patch } };
    case 'settings/notify':
      return { ...state, settings: { ...state.settings, notify: { ...state.settings.notify, [a.key]: a.value } } };

    case 'notif/read':
      return { ...state, notifications: state.notifications.map(n => (n.id === a.id ? { ...n, read: true } : n)) };
    case 'notif/readAll':
      return { ...state, notifications: state.notifications.map(n => ({ ...n, read: true })) };

    case 'toast/push':
      return { ...state, toasts: [...state.toasts.slice(-3), a.toast] };
    case 'toast/dismiss':
      return { ...state, toasts: state.toasts.filter(t => t.id !== a.id) };

    case 'auth/set':
      return { ...state, authed: a.value };
    case 'banner/hide':
      return { ...state, banner: false };
    case 'reset':
      return { ...initialState(), authed: state.authed, banner: state.banner, settings: { ...seedSettings(), density: state.settings.density }, toasts: state.toasts };
    default:
      return state;
  }
}

export const statusLabel = s => STATUS_LABEL[s];
