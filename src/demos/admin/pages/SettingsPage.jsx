import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Download, LogOut, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { useStore } from '../useStore';
import { useTheme } from '../../../context/useTheme';
import { Avatar, Badge, Button, Card, ConfirmDialog, Field, Modal, PageHeader, Segmented, Switch, Tabs } from '../ui';
import { downloadJSON } from '../download';
import { exportOrders } from '../exports';
import { to } from '../paths';

const TABS = [
  { value: 'general', label: 'General' },
  { value: 'notifications', label: 'Notifications' },
  { value: 'team', label: 'Team' },
  { value: 'appearance', label: 'Appearance' },
  { value: 'data', label: 'Data' },
];
const ROLES = ['Admin', 'Staff', 'Viewer'];

function General() {
  const { state, dispatch, toast } = useStore();
  const s = state.settings;
  const [form, setForm] = useState({ storeName: s.storeName, supportEmail: s.supportEmail, timezone: s.timezone, lowStock: String(s.lowStock) });
  const [errors, setErrors] = useState({});
  const dirty = form.storeName !== s.storeName || form.supportEmail !== s.supportEmail || form.timezone !== s.timezone || Number(form.lowStock) !== s.lowStock;
  const save = e => {
    e.preventDefault();
    const next = {};
    if (!form.storeName.trim()) next.storeName = 'Enter the store name.';
    if (!/^\S+@\S+\.\S+$/.test(form.supportEmail)) next.supportEmail = 'Enter a valid email address.';
    const n = Number(form.lowStock);
    if (!Number.isInteger(n) || n < 0) next.lowStock = 'Use a whole number, 0 or more.';
    setErrors(next);
    if (Object.keys(next).length) return;
    dispatch({ type: 'settings/set', patch: { storeName: form.storeName.trim(), supportEmail: form.supportEmail.trim(), timezone: form.timezone, lowStock: n } });
    toast('Settings saved');
  };
  return (
    <Card title="Store details" subtitle="Shown on invoices and in customer emails.">
      <form className="a-form a-form--narrow" onSubmit={save} noValidate>
        <Field label="Store name" error={errors.storeName}>{(id, aria) => <input id={id} {...aria} className="a-input" value={form.storeName} onChange={e => setForm({ ...form, storeName: e.target.value })} />}</Field>
        <Field label="Support email" error={errors.supportEmail}>{(id, aria) => <input id={id} {...aria} type="email" className="a-input" value={form.supportEmail} onChange={e => setForm({ ...form, supportEmail: e.target.value })} />}</Field>
        <Field label="Time zone">{id => <select id={id} className="a-select" value={form.timezone} onChange={e => setForm({ ...form, timezone: e.target.value })}><option>Asia/Manila</option><option>Asia/Singapore</option><option>Asia/Tokyo</option><option>UTC</option></select>}</Field>
        <Field label="Low stock alert at" hint="Products at or below this many units are flagged." error={errors.lowStock}>{(id, aria) => <input id={id} {...aria} className="a-input a-input--short" type="number" min="0" value={form.lowStock} onChange={e => setForm({ ...form, lowStock: e.target.value })} />}</Field>
        <div className="a-actions">
          <Button type="submit" variant="primary" disabled={!dirty}>Save changes</Button>
          <Button type="button" disabled={!dirty} onClick={() => setForm({ storeName: s.storeName, supportEmail: s.supportEmail, timezone: s.timezone, lowStock: String(s.lowStock) })}>Discard</Button>
        </div>
      </form>
    </Card>
  );
}

function Notifications() {
  const { state, dispatch, toast } = useStore();
  const n = state.settings.notify;
  const set = (key, label) => value => { dispatch({ type: 'settings/notify', key, value }); toast(`${label} ${value ? 'on' : 'off'}`, { duration: 2200 }); };
  return (
    <Card title="Email me when" subtitle={`Sent to ${state.settings.supportEmail}.`}>
      <div className="a-switchlist">
        <Switch label="A new order comes in" checked={n.newOrder} onChange={set('newOrder', 'New order emails')} />
        <Switch label="A product runs low" description={`At ${state.settings.lowStock} units or fewer.`} checked={n.lowStock} onChange={set('lowStock', 'Low stock emails')} />
        <Switch label="A customer is refunded" checked={n.refunds} onChange={set('refunds', 'Refund emails')} />
        <Switch label="Weekly sales summary" description="Every Monday morning." checked={n.digest} onChange={set('digest', 'Weekly summary')} />
      </div>
    </Card>
  );
}

function Team() {
  const { state, dispatch, toast } = useStore();
  const [inviting, setInviting] = useState(false);
  const [removing, setRemoving] = useState(null);
  const [form, setForm] = useState({ name: '', email: '', role: 'Staff' });
  const [errors, setErrors] = useState({});
  const invite = () => {
    const next = {};
    if (!form.name.trim()) next.name = 'Enter a name.';
    if (!/^\S+@\S+\.\S+$/.test(form.email)) next.email = 'Enter a valid email address.';
    setErrors(next);
    if (Object.keys(next).length) return;
    dispatch({ type: 'team/invite', name: form.name.trim(), email: form.email.trim(), role: form.role });
    toast(`Invitation sent to ${form.email.trim()}. This is a demo, so no email went out.`);
    setForm({ name: '', email: '', role: 'Staff' });
    setInviting(false);
  };
  return (
    <>
      <Card title="Team" subtitle="People who can sign in to this store." actions={<Button size="sm" icon={Plus} onClick={() => setInviting(true)}>Invite member</Button>} flush>
        <div className="a-tablewrap" tabIndex={0} role="region" aria-label="Team members">
          <table className="a-table">
            <thead><tr><th scope="col">Member</th><th scope="col">Role</th><th scope="col">Last active</th><th scope="col"><span className="a-vh">Actions</span></th></tr></thead>
            <tbody>
              {state.team.map(u => (
                <tr key={u.id}>
                  <td><div className="a-prod"><Avatar name={u.name} /><div><span className="a-strong">{u.name}</span><span className="a-muted">{u.email}</span></div></div></td>
                  <td>
                    {u.role === 'Owner' ? <Badge tone="accent">Owner</Badge> : (
                      <select className="a-select a-select--inline" aria-label={`Role for ${u.name}`} value={u.role} onChange={e => { dispatch({ type: 'team/role', id: u.id, role: e.target.value }); toast(`${u.name} is now ${e.target.value}`, { duration: 2200 }); }}>
                        {ROLES.map(r => <option key={r}>{r}</option>)}
                      </select>
                    )}
                  </td>
                  <td className="a-muted">{u.lastActive}</td>
                  <td className="a-td--right">{u.role !== 'Owner' && <Button size="sm" variant="ghost" icon={Trash2} onClick={() => setRemoving(u)}>Remove</Button>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
      {inviting && (
        <Modal title="Invite a team member" size="sm" onClose={() => setInviting(false)} footer={<><Button onClick={() => setInviting(false)}>Cancel</Button><Button variant="primary" onClick={invite}>Send invite</Button></>}>
          <div className="a-form">
            <Field label="Name" error={errors.name}>{(id, aria) => <input id={id} {...aria} data-autofocus className="a-input" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />}</Field>
            <Field label="Email" error={errors.email}>{(id, aria) => <input id={id} {...aria} type="email" className="a-input" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />}</Field>
            <Field label="Role" hint="Viewers can look but not change anything.">{id => <select id={id} className="a-select" value={form.role} onChange={e => setForm({ ...form, role: e.target.value })}>{ROLES.map(r => <option key={r}>{r}</option>)}</select>}</Field>
          </div>
        </Modal>
      )}
      {removing && (
        <ConfirmDialog danger title={`Remove ${removing.name}?`} body={`${removing.name} will lose access to this store straight away.`} confirmLabel="Remove member" onConfirm={() => { dispatch({ type: 'team/remove', id: removing.id }); toast(`Removed ${removing.name}`); }} onClose={() => setRemoving(null)} />
      )}
    </>
  );
}

function Appearance() {
  const { state, dispatch } = useStore();
  const { theme, toggleTheme } = useTheme();
  return (
    <Card title="Appearance" subtitle="Applies to the whole site, including the portfolio.">
      <div className="a-form a-form--narrow">
        <div className="a-field">
          <span className="a-label" id="theme-label">Theme</span>
          <Segmented label="Theme" value={theme} onChange={v => { if (v !== theme) toggleTheme(); }} options={[{ value: 'light', label: 'Light' }, { value: 'dark', label: 'Dark' }]} />
        </div>
        <div className="a-field">
          <span className="a-label">Density</span>
          <Segmented label="Density" value={state.settings.density} onChange={v => dispatch({ type: 'settings/set', patch: { density: v } })} options={[{ value: 'comfortable', label: 'Comfortable' }, { value: 'compact', label: 'Compact' }]} />
          <p className="a-hint">Compact fits more rows on screen.</p>
        </div>
      </div>
    </Card>
  );
}

function Data() {
  const { state, dispatch, act, toast } = useStore();
  const navigate = useNavigate();
  const [confirm, setConfirm] = useState(false);
  return (
    <>
      <Card title="Your data" subtitle="Everything here is sample data. Downloads work, and nothing leaves your browser.">
        <ul className="a-datalist">
          <li>
            <div><strong>Orders</strong><span className="a-muted">Every order as a spreadsheet file.</span></div>
            <Button icon={Download} onClick={() => { exportOrders(state.orders, state.customers); toast('Exported orders to CSV'); }}>Download CSV</Button>
          </li>
          <li>
            <div><strong>Everything</strong><span className="a-muted">Orders, customers and products as one JSON file.</span></div>
            <Button icon={Download} onClick={() => { downloadJSON('alon-goods-demo-data.json', { orders: state.orders, customers: state.customers, products: state.products }); toast('Downloaded alon-goods-demo-data.json'); }}>Download JSON</Button>
          </li>
          <li>
            <div><strong>Reset the demo</strong><span className="a-muted">Put orders, products and settings back the way they started.</span></div>
            <Button variant="danger" icon={RotateCcw} onClick={() => setConfirm(true)}>Reset demo data</Button>
          </li>
          <li>
            <div><strong>Sign out</strong><span className="a-muted">Return to the sign-in screen.</span></div>
            <Button icon={LogOut} onClick={() => { act('auth/set', { value: false }); navigate(to('/login')); }}>Sign out</Button>
          </li>
        </ul>
      </Card>
      {confirm && <ConfirmDialog danger title="Reset the demo data?" body="Every change you made in this session is lost, and the original sample data comes back." confirmLabel="Reset demo data" onConfirm={() => { dispatch({ type: 'reset' }); toast('Demo data reset'); }} onClose={() => setConfirm(false)} />}
    </>
  );
}

export default function SettingsPage() {
  const [params, setParams] = useSearchParams();
  const tab = TABS.some(t => t.value === params.get('tab')) ? params.get('tab') : 'general';
  return (
    <>
      <PageHeader title="Settings" subtitle="Store details, alerts, team and how this admin looks." />
      <Tabs label="Settings sections" tabs={TABS} value={tab} onChange={v => setParams({ tab: v }, { replace: true })} />
      <div className="a-settings">
        {tab === 'general' && <General />}
        {tab === 'notifications' && <Notifications />}
        {tab === 'team' && <Team />}
        {tab === 'appearance' && <Appearance />}
        {tab === 'data' && <Data />}
      </div>
    </>
  );
}
