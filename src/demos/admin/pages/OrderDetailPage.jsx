import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Ban, Copy, Ellipsis, FileText, Mail, MapPin, Package, Printer, Receipt, Truck, Undo2, CreditCard } from 'lucide-react';
import { useStore } from '../useStore';
import { ActionMenu, Avatar, Button, Card, ConfirmDialog, EmptyState, Modal, StatusPill } from '../ui';
import Photo from '../../Photo';
import { NEXT_STATUS, STATUS_LABEL } from '../data';
import { fmtDate, fmtDateTime, peso } from '../format';
import { downloadCSV } from '../download';
import { copyText } from '../clipboard';
import { to } from '../paths';

const ADVANCE = { new: 'Start packing', packing: 'Mark as shipped', shipped: 'Mark as delivered' };
const EMAIL_SRC = `${import.meta.env.BASE_URL}demos/email/order-confirmation.html`;

function paymentState(o) {
  if (o.status === 'refunded') return 'Refunded';
  if (o.status === 'cancelled') return 'Not charged';
  if (o.payment === 'Cash on delivery' && o.status !== 'delivered') return 'Pay on delivery';
  return 'Paid';
}

function InvoiceModal({ order, customer, onClose }) {
  const { toast } = useStore();
  const csv = () => {
    downloadCSV(`invoice-${order.id}.csv`, [
      { label: 'Item', value: l => `${l.name}, ${l.variant}` },
      { label: 'Qty', value: l => l.qty },
      { label: 'Unit price (PHP)', value: l => l.price },
      { label: 'Line total (PHP)', value: l => l.qty * l.price },
    ], order.lines);
    toast(`Downloaded invoice-${order.id}.csv`);
  };
  return (
    <Modal
      title={`Invoice for ${order.id}`}
      onClose={onClose}
      footer={
        <>
          <Button icon={FileText} onClick={csv}>Download CSV</Button>
          <Button variant="primary" icon={Printer} onClick={() => window.print()}>Print</Button>
        </>
      }
    >
      <div className="a-invoice">
        <div className="a-invoice__top">
          <div>
            <strong>Alon Goods</strong>
            <p>1 Example Street, Sample City 0000</p>
            <p>hello@alon.example</p>
          </div>
          <div className="a-invoice__meta">
            <p><span>Invoice</span>{order.id}</p>
            <p><span>Date</span>{fmtDate(new Date(order.ts))}</p>
          </div>
        </div>
        <p className="a-label">Billed to</p>
        <p>{customer.name}<br />{customer.address}</p>
        <table className="a-table a-table--compact">
          <thead><tr><th scope="col">Item</th><th scope="col" className="a-th--right">Qty</th><th scope="col" className="a-th--right">Price</th><th scope="col" className="a-th--right">Amount</th></tr></thead>
          <tbody>
            {order.lines.map(l => (
              <tr key={l.productId}><td>{l.name}, {l.variant}</td><td className="a-td--right">{l.qty}</td><td className="a-td--right">{peso(l.price, 2)}</td><td className="a-td--right">{peso(l.price * l.qty, 2)}</td></tr>
            ))}
          </tbody>
        </table>
        <dl className="a-totals">
          <div><dt>Subtotal</dt><dd>{peso(order.subtotal, 2)}</dd></div>
          {order.discount > 0 && <div><dt>Discount ({order.code})</dt><dd>−{peso(order.discount, 2)}</dd></div>}
          <div><dt>Delivery</dt><dd>{order.shipping ? peso(order.shipping, 2) : 'Free'}</dd></div>
          <div className="a-totals__sum"><dt>Total</dt><dd>{peso(order.total, 2)}</dd></div>
          <div><dt>Includes VAT (12%)</dt><dd>{peso(order.vat, 2)}</dd></div>
        </dl>
      </div>
    </Modal>
  );
}

function EmailModal({ order, customer, onClose }) {
  const { toast } = useStore();
  return (
    <Modal
      title="Email the customer"
      size="lg"
      onClose={onClose}
      footer={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button variant="primary" icon={Mail} onClick={() => { onClose(); toast(`Email queued for ${customer.name}. This is a demo, so nothing was sent.`); }}>Send email</Button>
        </>
      }
    >
      <dl className="a-mailmeta">
        <div><dt>To</dt><dd>{customer.name} &lt;{customer.email}&gt;</dd></div>
        <div><dt>Subject</dt><dd>Your Alon Goods order {order.id} is confirmed</dd></div>
      </dl>
      <iframe className="a-mailframe" title="Email preview" src={EMAIL_SRC} />
      <p className="a-hint">
        This is the order confirmation template from the projects page, shown here with its sample content.{' '}
        <Link to="/projects/email" className="a-link">Open the template</Link>.
      </p>
    </Modal>
  );
}

export default function OrderDetailPage() {
  const { id } = useParams();
  const { state, act, toast } = useStore();
  const order = state.orders.find(o => o.id === id);
  const [dialog, setDialog] = useState(null);
  const [note, setNote] = useState('');

  if (!order) {
    return <EmptyState icon={Package} title="Order not found" body={`There is no order ${id}.`} action={<Button to={to('/orders')}>Back to orders</Button>} />;
  }
  const customer = state.customers.find(c => c.id === order.customerId);
  const next = NEXT_STATUS[order.status];
  const canCancel = order.status === 'new' || order.status === 'packing';
  const canRefund = order.status === 'shipped' || order.status === 'delivered';

  const advance = () => {
    act('order/advance', { id: order.id });
    toast(`${order.id} is now ${STATUS_LABEL[next].toLowerCase()}`);
  };
  const addNote = e => {
    e.preventDefault();
    if (!note.trim()) return;
    act('order/note', { id: order.id, text: note.trim() });
    setNote('');
    toast('Note added');
  };
  const copy = async (text, what) => {
    const ok = await copyText(text);
    toast(ok ? `Copied ${what}` : `Could not copy ${what}`, { tone: ok ? 'good' : 'bad' });
  };

  return (
    <>
      <Link to={to('/orders')} className="a-back"><ArrowLeft size={16} aria-hidden="true" />Orders</Link>
      <div className="a-pagehead">
        <div>
          <h1 className="a-h1 a-h1--row">Order {order.id} <StatusPill status={order.status} /></h1>
          <p className="a-sub">Placed {fmtDateTime(new Date(order.ts))} from {order.channel.toLowerCase()}</p>
        </div>
        <div className="a-pagehead__actions">
          <Button icon={Receipt} onClick={() => setDialog('invoice')}>Invoice</Button>
          <Button icon={Mail} onClick={() => setDialog('email')}>Email customer</Button>
          {next && <Button variant="primary" icon={order.status === 'packing' ? Truck : Package} onClick={advance}>{ADVANCE[order.status]}</Button>}
          <ActionMenu
            icon={Ellipsis}
            items={[
              { label: 'Copy order number', icon: Copy, onClick: () => copy(order.id, 'order number') },
              { label: 'Print packing slip', icon: Printer, onClick: () => window.print() },
              canCancel && { label: 'Cancel order', icon: Ban, danger: true, onClick: () => setDialog('cancel') },
              canRefund && { label: 'Refund order', icon: Undo2, danger: true, onClick: () => setDialog('refund') },
            ]}
          />
        </div>
      </div>

      <div className="a-grid a-grid--2-1 a-grid--top">
        <div className="a-stack">
          <Card title="Items" flush>
            <div className="a-tablewrap" tabIndex={0} role="region" aria-label="Items in this order">
              <table className="a-table a-table--items">
                <thead><tr><th scope="col">Product</th><th scope="col" className="a-th--right">Price</th><th scope="col" className="a-th--right">Qty</th><th scope="col" className="a-th--right">Amount</th></tr></thead>
                <tbody>
                  {order.lines.map(l => (
                    <tr key={l.productId}>
                      <td>
                        <div className="a-prod">
                          <Photo name={l.img} w={88} alt="" width={44} height={44} />
                          <div><Link className="a-link" to={`${to('/products')}?q=${encodeURIComponent(l.name)}`}>{l.name}</Link><span className="a-muted">{l.variant}</span></div>
                        </div>
                      </td>
                      <td className="a-td--right">{peso(l.price, 2)}</td>
                      <td className="a-td--right">{l.qty}</td>
                      <td className="a-td--right">{peso(l.price * l.qty, 2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <dl className="a-totals a-pad">
              <div><dt>Subtotal</dt><dd>{peso(order.subtotal, 2)}</dd></div>
              {order.discount > 0 && <div><dt>Discount ({order.code})</dt><dd>−{peso(order.discount, 2)}</dd></div>}
              <div><dt>Delivery</dt><dd>{order.shipping ? peso(order.shipping, 2) : 'Free'}</dd></div>
              <div className="a-totals__sum"><dt>Total</dt><dd>{peso(order.total, 2)}</dd></div>
              <div><dt>Includes VAT (12%)</dt><dd>{peso(order.vat, 2)}</dd></div>
            </dl>
          </Card>

          <Card title="Timeline">
            <ol className="a-timeline">
              {order.timeline.map((e, i) => (
                <li key={`${e.label}-${i}`}>
                  <span className="a-timeline__dot" aria-hidden="true" />
                  <div>
                    <strong>{e.label}</strong>
                    <span className="a-muted">{fmtDateTime(new Date(e.at))}</span>
                    {e.note && <p>{e.note}</p>}
                  </div>
                </li>
              ))}
              {next && (
                <li className="a-timeline__next">
                  <span className="a-timeline__dot" aria-hidden="true" />
                  <div><strong>Next: {STATUS_LABEL[next].toLowerCase()}</strong></div>
                </li>
              )}
            </ol>
          </Card>

          <Card title="Notes" subtitle="Only your team can see these.">
            <form className="a-noteform" onSubmit={addNote}>
              <label className="a-vh" htmlFor="note">Add a note</label>
              <textarea id="note" className="a-input" rows={2} placeholder="Gift wrap requested, call before delivery…" value={note} onChange={e => setNote(e.target.value)} />
              <Button type="submit" disabled={!note.trim()}>Add note</Button>
            </form>
            {order.notes.length > 0 && (
              <ul className="a-notes">
                {order.notes.map(n => (
                  <li key={n.at}><p>{n.text}</p><span className="a-muted">{n.by}, {fmtDateTime(new Date(n.at))}</span></li>
                ))}
              </ul>
            )}
          </Card>
        </div>

        <div className="a-stack">
          <Card title="Customer">
            <div className="a-person">
              <Avatar name={customer.name} size={44} />
              <div>
                <Link to={to(`/customers/${customer.id}`)} className="a-link a-strong">{customer.name}</Link>
                <span className="a-muted">{customer.orders} {customer.orders === 1 ? 'order' : 'orders'} in total</span>
              </div>
            </div>
            <dl className="a-facts">
              <div><dt>Email</dt><dd>{customer.email}</dd></div>
              <div><dt>Phone</dt><dd>{customer.phone}</dd></div>
            </dl>
            <Button size="sm" icon={Mail} onClick={() => setDialog('email')}>Email {customer.name.split(' ')[0]}</Button>
          </Card>

          <Card title="Delivery">
            <p className="a-iconline"><MapPin size={17} aria-hidden="true" /><span>{customer.name}<br />{customer.address}<br />Philippines</span></p>
            <p className="a-iconline"><Truck size={17} aria-hidden="true" /><span>Standard, 3 to 5 business days</span></p>
            {order.status !== 'new' && order.status !== 'cancelled' && (
              <div className="a-tracking">
                <span className="a-muted">Tracking number</span>
                <code>{order.tracking}</code>
                <Button size="sm" icon={Copy} onClick={() => copy(order.tracking, 'tracking number')}>Copy</Button>
              </div>
            )}
          </Card>

          <Card title="Payment">
            <p className="a-iconline"><CreditCard size={17} aria-hidden="true" /><span>{order.payment}<br /><span className="a-muted">{paymentState(order)}</span></span></p>
            <dl className="a-facts"><div><dt>Amount</dt><dd>{peso(order.total, 2)}</dd></div></dl>
          </Card>
        </div>
      </div>

      {dialog === 'invoice' && <InvoiceModal order={order} customer={customer} onClose={() => setDialog(null)} />}
      {dialog === 'email' && <EmailModal order={order} customer={customer} onClose={() => setDialog(null)} />}
      {dialog === 'cancel' && (
        <ConfirmDialog
          danger
          title={`Cancel order ${order.id}?`}
          body={`${customer.name} will be told the order was cancelled. Stock is not changed in this demo.`}
          confirmLabel="Cancel order"
          onConfirm={() => { act('order/cancel', { id: order.id }); toast(`${order.id} cancelled`); }}
          onClose={() => setDialog(null)}
        />
      )}
      {dialog === 'refund' && (
        <ConfirmDialog
          danger
          title={`Refund order ${order.id}?`}
          body={`${peso(order.total, 2)} goes back to ${customer.name} using ${order.payment === 'Cash on delivery' ? 'a bank transfer' : order.payment}.`}
          confirmLabel={`Refund ${peso(order.total, 2)}`}
          onConfirm={() => { act('order/refund', { id: order.id, amount: peso(order.total, 2) }); toast(`${order.id} refunded`); }}
          onClose={() => setDialog(null)}
        />
      )}
    </>
  );
}
