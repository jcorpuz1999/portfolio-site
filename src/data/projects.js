/*
 * Templates and side projects (the ones that are not part of my work history).
 * To add one: drop a thumbnail in src/assets/projects, add an entry here,
 * and point `to` at the route that renders it.
 */

import emailThumb from '../assets/projects/email.png';
import adminThumb from '../assets/projects/admin.png';
import shopThumb from '../assets/projects/shop.png';

export const projects = [
  {
    id: 'email',
    kind: 'Email template',
    title: 'Order confirmation email',
    summary:
      'A transactional email for a small online shop: order status, itemised receipt, delivery details and a cross-sell. Written the way real inboxes need it, with table layout, inline styles and an Outlook fallback. The live demo lets you check it on desktop and mobile widths, in light and dark mode, and copy the HTML.',
    tags: ['HTML email', 'Responsive', 'Dark mode', 'Outlook fallback'],
    to: '/projects/email',
    thumb: emailThumb,
    thumbAlt: 'Preview of the order confirmation email',
  },
  {
    id: 'admin',
    kind: 'Web app',
    title: 'Store admin dashboard',
    summary:
      'A back office for the same shop. Sales, orders, products, customers and analytics, all working against sample data: filter and sort tables, move an order through its stages, add products, open the command palette with Ctrl or Cmd + K, and export to CSV. Charts are drawn with d3.',
    tags: ['React', 'd3', 'Charts', 'Routing', 'Light and dark'],
    to: '/projects/admin',
    thumb: adminThumb,
    thumbAlt: 'Preview of the store admin dashboard',
  },
  {
    id: 'shop',
    kind: 'E-commerce',
    title: 'Alon Goods storefront',
    summary:
      'A complete online shop, from first visit to order tracking. Browse and filter products, pick colours, add to a cart drawer, apply a discount code, then check out in steps with delivery dates, address and payment checks. Orders placed here appear in the store admin. Built with atomic design, a small set of motion rules and careful microinteractions, all explained on its design notes page.',
    tags: ['React', 'Atomic design', 'UX motion', 'Checkout flow', 'Accessibility'],
    to: '/projects/shop',
    thumb: shopThumb,
    thumbAlt: 'Preview of the Alon Goods storefront home page',
  },
];
