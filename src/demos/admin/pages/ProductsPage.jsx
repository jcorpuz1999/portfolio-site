import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Copy, Download, Ellipsis, Pencil, Plus, Search, Trash2, TriangleAlert, X, Boxes } from 'lucide-react';
import { useStore } from '../useStore';
import RestockModal from '../RestockModal';
import { ActionMenu, Badge, Button, ConfirmDialog, Drawer, EmptyState, Field, PageHeader, Pagination, SortHead, Switch, Tabs } from '../ui';
import Photo from '../../Photo';
import { CATEGORIES } from '../data';
import { peso, plural, productLabel } from '../format';
import { exportProducts } from '../exports';

const PER_PAGE = 10;
const IMAGES = [
  ['mug-sage', 'Mugs, sage'], ['mug-clay', 'Mugs, clay'], ['throw-oat', 'Throw, oat'], ['throw-stone', 'Throw, stone'],
  ['napkins-sage', 'Napkins'], ['candle-pandan', 'Candle, pandan'], ['candle-cedar', 'Candle, cedar'], ['candle-calamansi', 'Candle, calamansi'],
  ['planter-slate', 'Planter, slate'], ['planter-chalk', 'Planter, chalk'], ['basket-natural', 'Basket, natural'], ['basket-charcoal', 'Basket, charcoal'],
];

const empty = { name: '', variant: '', category: 'Home', sku: '', price: '', stock: '0', description: '', status: 'active', img: 'basket-natural' };

function ProductDrawer({ product, onClose }) {
  const { state, dispatch, toast } = useStore();
  const editing = Boolean(product.id);
  const [form, setForm] = useState({ ...empty, ...product, price: String(product.price ?? ''), stock: String(product.stock ?? 0) });
  const [errors, setErrors] = useState({});
  const set = patch => setForm(f => ({ ...f, ...patch }));

  const save = () => {
    const next = {};
    if (!form.name.trim()) next.name = 'Give the product a name.';
    const price = Number(form.price);
    if (!(price > 0)) next.price = 'Enter a price above ₱0.';
    const stock = Number(form.stock);
    if (!Number.isInteger(stock) || stock < 0) next.stock = 'Stock must be a whole number, 0 or more.';
    const sku = form.sku.trim() || `ALN-${form.name.trim().slice(0, 3).toUpperCase()}-${state.products.length + 1}`;
    if (state.products.some(p => p.sku === sku && p.id !== product.id)) next.sku = 'Another product already uses this SKU.';
    setErrors(next);
    if (Object.keys(next).length) return;
    dispatch({ type: 'product/save', product: { ...(editing ? { id: product.id } : {}), name: form.name.trim(), variant: form.variant.trim(), category: form.category, sku, price, stock, description: form.description.trim(), status: form.status, img: form.img } });
    toast(editing ? `Saved ${form.name.trim()}` : `Added ${form.name.trim()}`);
    onClose();
  };

  return (
    <Drawer
      title={editing ? 'Edit product' : 'Add product'}
      subtitle={editing ? product.sku : 'It starts as active unless you switch it to draft.'}
      onClose={onClose}
      footer={<><Button onClick={onClose}>Cancel</Button><Button variant="primary" onClick={save}>{editing ? 'Save changes' : 'Add product'}</Button></>}
    >
      <div className="a-form">
        <div className="a-imagepick">
          <Photo name={form.img} w={192} alt="" width={96} height={96} />
          <Field label="Picture">
            {id => <select id={id} className="a-select" value={form.img} onChange={e => set({ img: e.target.value })}>{IMAGES.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>}
          </Field>
        </div>
        <Field label="Name" error={errors.name}>{(id, aria) => <input id={id} {...aria} data-autofocus className="a-input" value={form.name} onChange={e => set({ name: e.target.value })} />}</Field>
        <Field label="Variant" hint="Size, color or pack size">{id => <input id={id} className="a-input" value={form.variant} onChange={e => set({ variant: e.target.value })} />}</Field>
        <div className="a-grid2">
          <Field label="Category">{id => <select id={id} className="a-select" value={form.category} onChange={e => set({ category: e.target.value })}>{CATEGORIES.map(c => <option key={c}>{c}</option>)}</select>}</Field>
          <Field label="SKU" error={errors.sku}>{(id, aria) => <input id={id} {...aria} className="a-input" value={form.sku} onChange={e => set({ sku: e.target.value })} />}</Field>
          <Field label="Price (PHP)" error={errors.price}>{(id, aria) => <input id={id} {...aria} className="a-input" type="number" min="0" step="10" value={form.price} onChange={e => set({ price: e.target.value })} />}</Field>
          <Field label="In stock" error={errors.stock}>{(id, aria) => <input id={id} {...aria} className="a-input" type="number" min="0" value={form.stock} onChange={e => set({ stock: e.target.value })} />}</Field>
        </div>
        <Field label="Description">{id => <textarea id={id} className="a-input" rows={3} value={form.description} onChange={e => set({ description: e.target.value })} />}</Field>
        <Switch label="Visible in the store" description="Turn off to keep it as a draft." checked={form.status === 'active'} onChange={v => set({ status: v ? 'active' : 'draft' })} />
      </div>
    </Drawer>
  );
}

export default function ProductsPage() {
  const { state, dispatch, toast } = useStore();
  const [params, setParams] = useSearchParams();
  const q = params.get('q') || '';
  const category = params.get('category') || 'all';
  const [view, setView] = useState('all');
  const [sort, setSort] = useState({ field: 'name', dir: 'asc' });
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState(null);
  const [restock, setRestock] = useState(null);
  const [removing, setRemoving] = useState(null);

  const update = patch => {
    const next = new URLSearchParams(params);
    for (const [k, v] of Object.entries(patch)) { if (!v || v === 'all') next.delete(k); else next.set(k, v); }
    setParams(next, { replace: true });
    setPage(1);
  };

  const threshold = state.settings.lowStock;
  const counts = useMemo(() => ({
    all: state.products.length,
    active: state.products.filter(p => p.status === 'active').length,
    draft: state.products.filter(p => p.status === 'draft').length,
    low: state.products.filter(p => p.stock <= threshold).length,
  }), [state.products, threshold]);

  const rows = useMemo(() => {
    const term = q.trim().toLowerCase();
    const list = state.products.filter(p =>
      (category === 'all' || p.category === category) &&
      (view === 'all' || (view === 'low' ? p.stock <= threshold : p.status === view)) &&
      (!term || `${p.name} ${p.variant} ${p.sku}`.toLowerCase().includes(term)));
    const dir = sort.dir === 'asc' ? 1 : -1;
    const key = { name: p => `${p.name} ${p.variant}`, price: p => p.price, stock: p => p.stock, category: p => p.category }[sort.field];
    return [...list].sort((a, b) => (key(a) > key(b) ? dir : key(a) < key(b) ? -dir : 0));
  }, [state.products, q, category, view, sort, threshold]);

  const pages = Math.max(1, Math.ceil(rows.length / PER_PAGE));
  const current = Math.min(page, pages);
  const visible = rows.slice((current - 1) * PER_PAGE, current * PER_PAGE);
  const onSort = field => setSort(s => (s.field === field ? { field, dir: s.dir === 'asc' ? 'desc' : 'asc' } : { field, dir: 'asc' }));
  const filtered = q || category !== 'all' || view !== 'all';

  return (
    <>
      <PageHeader
        title="Products"
        subtitle={`${plural(rows.length, 'product')}${filtered ? ' match your filters' : ''}`}
        actions={
          <>
            <Button icon={Download} onClick={() => { exportProducts(rows); toast(`Exported ${plural(rows.length, 'product')} to CSV`); }}>Export CSV</Button>
            <Button variant="primary" icon={Plus} onClick={() => setEditing({})}>Add product</Button>
          </>
        }
      />

      <Tabs
        label="Product view"
        value={view}
        onChange={v => { setView(v); setPage(1); }}
        tabs={[{ value: 'all', label: 'All', count: counts.all }, { value: 'active', label: 'Active', count: counts.active }, { value: 'draft', label: 'Draft', count: counts.draft }, { value: 'low', label: 'Low stock', count: counts.low }]}
      />

      <div className="a-toolbar">
        <label className="a-searchfield">
          <Search size={17} aria-hidden="true" />
          <span className="a-vh">Search products</span>
          <input className="a-input" placeholder="Search by name, variant or SKU" value={q} onChange={e => update({ q: e.target.value })} />
          {q && <button type="button" aria-label="Clear search" onClick={() => update({ q: '' })}><X size={15} aria-hidden="true" /></button>}
        </label>
        <div className="a-chips" role="group" aria-label="Category">
          {['all', ...CATEGORIES].map(c => (
            <button key={c} type="button" className="a-chip" aria-pressed={category === c} onClick={() => update({ category: c })}>{c === 'all' ? 'All categories' : c}</button>
          ))}
        </div>
      </div>

      <div className="a-card">
        {visible.length === 0 ? (
          <EmptyState icon={Boxes} title="No products match" body="Try another category or search, or add a new product." action={<Button onClick={() => { setView('all'); update({ q: '', category: 'all' }); }}>Clear filters</Button>} />
        ) : (
          <div className="a-tablewrap" tabIndex={0} role="region" aria-label="Products">
            <table className="a-table">
              <thead>
                <tr>
                  <SortHead label="Product" field="name" sort={sort} onSort={onSort} />
                  <th scope="col">SKU</th>
                  <SortHead label="Category" field="category" sort={sort} onSort={onSort} />
                  <SortHead label="Price" field="price" sort={sort} onSort={onSort} align="right" />
                  <SortHead label="In stock" field="stock" sort={sort} onSort={onSort} align="right" />
                  <th scope="col">Status</th>
                  <th scope="col"><span className="a-vh">Actions</span></th>
                </tr>
              </thead>
              <tbody>
                {visible.map(p => (
                  <tr key={p.id}>
                    <td>
                      <div className="a-prod">
                        <Photo name={p.img} w={88} alt="" width={44} height={44} />
                        <div><button type="button" className="a-link a-linkbtn--plain" onClick={() => setEditing(p)}>{p.name}</button><span className="a-muted">{p.variant}</span></div>
                      </div>
                    </td>
                    <td className="a-muted">{p.sku}</td>
                    <td>{p.category}</td>
                    <td className="a-td--right">{peso(p.price)}</td>
                    <td className="a-td--right">
                      {p.stock === 0 ? <span className="a-stock a-stock--out"><TriangleAlert size={14} aria-hidden="true" />Out</span>
                        : p.stock <= threshold ? <span className="a-stock a-stock--low"><TriangleAlert size={14} aria-hidden="true" />{p.stock} left</span>
                          : p.stock}
                    </td>
                    <td><Badge tone={p.status === 'active' ? 'good' : 'neutral'}>{p.status === 'active' ? 'Active' : 'Draft'}</Badge></td>
                    <td className="a-td--right">
                      <ActionMenu
                        label={`Actions for ${productLabel(p)}`}
                        icon={Ellipsis}
                        items={[
                          { label: 'Edit', icon: Pencil, onClick: () => setEditing(p) },
                          { label: 'Restock', icon: Plus, onClick: () => setRestock(p) },
                          { label: 'Duplicate', icon: Copy, onClick: () => { dispatch({ type: 'product/duplicate', id: p.id }); toast(`Duplicated ${p.name} as a draft`); } },
                          { label: 'Delete', icon: Trash2, danger: true, onClick: () => setRemoving(p) },
                        ]}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <Pagination page={current} pages={pages} total={rows.length} perPage={PER_PAGE} onPage={setPage} />
      </div>

      {editing && <ProductDrawer product={editing} onClose={() => setEditing(null)} />}
      {restock && <RestockModal product={restock} onClose={() => setRestock(null)} />}
      {removing && (
        <ConfirmDialog
          danger
          title={`Delete ${removing.name}?`}
          body={`${productLabel(removing)} will be removed from the catalogue. Past orders keep their record of it.`}
          confirmLabel="Delete product"
          onConfirm={() => { dispatch({ type: 'product/delete', id: removing.id }); toast(`Deleted ${removing.name}`); }}
          onClose={() => setRemoving(null)}
        />
      )}
    </>
  );
}
