import { downloadCSV } from './download';
import { fmtDateTime } from './format';
import { STATUS_LABEL } from './data';

export function exportOrders(orders, customers, filename = 'orders.csv') {
  const who = Object.fromEntries(customers.map(c => [c.id, c]));
  downloadCSV(filename, [
    { label: 'Order', value: o => o.id },
    { label: 'Placed', value: o => fmtDateTime(new Date(o.ts)) },
    { label: 'Customer', value: o => who[o.customerId]?.name },
    { label: 'Email', value: o => who[o.customerId]?.email },
    { label: 'Channel', value: o => o.channel },
    { label: 'Payment', value: o => o.payment },
    { label: 'Status', value: o => STATUS_LABEL[o.status] },
    { label: 'Items', value: o => o.lines.reduce((s, l) => s + l.qty, 0) },
    { label: 'Subtotal (PHP)', value: o => o.subtotal },
    { label: 'Discount (PHP)', value: o => o.discount },
    { label: 'Shipping (PHP)', value: o => o.shipping },
    { label: 'Total (PHP)', value: o => o.total },
  ], orders);
}

export function exportProducts(products) {
  downloadCSV('products.csv', [
    { label: 'SKU', value: p => p.sku },
    { label: 'Name', value: p => p.name },
    { label: 'Variant', value: p => p.variant },
    { label: 'Category', value: p => p.category },
    { label: 'Price (PHP)', value: p => p.price },
    { label: 'Stock', value: p => p.stock },
    { label: 'Status', value: p => p.status },
  ], products);
}
