import { useMemo, useState } from 'react';
import { Link, useNavigate, useOutletContext, useParams } from 'react-router-dom';
import { ArrowLeft, Download, Mail, MapPin, Phone, Plus, Users } from 'lucide-react';
import { useStore } from '../useStore';
import { Avatar, Badge, Button, Card, EmptyState, Field, Modal, StatusPill } from '../ui';
import { ColumnChart } from '../charts';
import { customerStats, monthlySpend } from '../analytics';
import { fmtDate, num, peso } from '../format';
import { exportOrders } from '../exports';
import { rowProps } from '../rowProps';
import { to } from '../paths';

const TONE = { VIP: 'accent', Returning: 'neutral', New: 'info' };

function ComposeModal({ customer, onClose }) {
  const { toast } = useStore();
  const [subject, setSubject] = useState('A little something from Alon Goods');
  const [body, setBody] = useState(`Hi ${customer.name.split(' ')[0]},\n\nThank you for shopping with us. `);
  const ready = subject.trim() && body.trim();
  return (
    <Modal
      title={`Email ${customer.name}`}
      onClose={onClose}
      footer={<><Button onClick={onClose}>Cancel</Button><Button variant="primary" icon={Mail} disabled={!ready} onClick={() => { onClose(); toast(`Email queued for ${customer.name}. This is a demo, so nothing was sent.`); }}>Send email</Button></>}
    >
      <div className="a-form">
        <p className="a-body">To: {customer.email}</p>
        <Field label="Subject">{id => <input id={id} data-autofocus className="a-input" value={subject} onChange={e => setSubject(e.target.value)} />}</Field>
        <Field label="Message">{id => <textarea id={id} className="a-input" rows={6} value={body} onChange={e => setBody(e.target.value)} />}</Field>
      </div>
    </Modal>
  );
}

export default function CustomerDetailPage() {
  const { id } = useParams();
  const { state, toast } = useStore();
  const { openCreate } = useOutletContext();
  const navigate = useNavigate();
  const [composing, setComposing] = useState(false);

  const customer = state.customers.find(c => c.id === id);
  const orders = useMemo(() => state.orders.filter(o => o.customerId === id), [state.orders, id]);
  const stats = useMemo(() => customerStats(orders, customer ? [customer] : []), [orders, customer]);
  const spend = useMemo(() => monthlySpend(orders), [orders]);

  if (!customer) return <EmptyState icon={Users} title="Customer not found" body={`There is no customer ${id}.`} action={<Button to={to('/customers')}>Back to customers</Button>} />;

  const s = stats[customer.id];
  const sales = orders.filter(o => o.status !== 'cancelled' && o.status !== 'refunded');

  return (
    <>
      <Link to={to('/customers')} className="a-back"><ArrowLeft size={16} aria-hidden="true" />Customers</Link>
      <div className="a-pagehead">
        <div className="a-person a-person--lg">
          <Avatar name={customer.name} size={56} />
          <div>
            <h1 className="a-h1 a-h1--row">{customer.name} <Badge tone={TONE[s.segment]}>{s.segment}</Badge></h1>
            <p className="a-sub">Customer since {fmtDate(new Date(customer.joinedTs))}</p>
          </div>
        </div>
        <div className="a-pagehead__actions">
          <Button icon={Download} onClick={() => { exportOrders(orders, state.customers, `orders-${customer.name.toLowerCase().replaceAll(' ', '-')}.csv`); toast(`Exported ${orders.length} orders`); }} disabled={!orders.length}>Export orders</Button>
          <Button icon={Mail} onClick={() => setComposing(true)}>Email</Button>
          <Button variant="primary" icon={Plus} onClick={() => openCreate({ customerId: customer.id })}>Create order</Button>
        </div>
      </div>

      <div className="a-grid a-grid--kpis">
        {[['Orders', num(s.orders)], ['Total spent', peso(s.spent)], ['Average order', sales.length ? peso(s.spent / sales.length) : '₱0'], ['Last order', s.last ? fmtDate(new Date(s.last)) : 'None yet']].map(([label, value]) => (
          <div className="a-stat a-stat--plain" key={label}><span className="a-stat__label">{label}</span><span className="a-stat__value">{value}</span></div>
        ))}
      </div>

      <div className="a-grid a-grid--2-1 a-grid--top">
        <div className="a-stack">
          <Card title="Spend by month" subtitle="Last 12 months, excluding cancelled and refunded orders">
            <ColumnChart data={spend} label={`Monthly spend for ${customer.name}`} />
          </Card>
          <Card title="Orders" flush>
            {orders.length === 0 ? <p className="a-body a-pad">No orders yet. Use Create order to add the first one.</p> : (
              <div className="a-tablewrap" tabIndex={0} role="region" aria-label="Orders">
                <table className="a-table">
                  <thead><tr><th scope="col">Order</th><th scope="col">Placed</th><th scope="col" className="a-th--right">Items</th><th scope="col" className="a-th--right">Total</th><th scope="col">Status</th></tr></thead>
                  <tbody>
                    {orders.map(o => (
                      <tr key={o.id} {...rowProps(() => navigate(to(`/orders/${o.id}`)))}>
                        <td><Link to={to(`/orders/${o.id}`)} className="a-link">{o.id}</Link></td>
                        <td>{fmtDate(new Date(o.ts))}</td>
                        <td className="a-td--right">{o.lines.reduce((n, l) => n + l.qty, 0)}</td>
                        <td className="a-td--right">{peso(o.total)}</td>
                        <td><StatusPill status={o.status} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </div>
        <Card title="Contact">
          <p className="a-iconline"><Mail size={17} aria-hidden="true" /><span>{customer.email}</span></p>
          <p className="a-iconline"><Phone size={17} aria-hidden="true" /><span>{customer.phone}</span></p>
          <p className="a-iconline"><MapPin size={17} aria-hidden="true" /><span>{customer.address}</span></p>
        </Card>
      </div>
      {composing && <ComposeModal customer={customer} onClose={() => setComposing(false)} />}
    </>
  );
}
