import { useState } from 'react';
import { Button, Field, Modal } from './ui';
import { useStore } from './useStore';
import { productLabel } from './format';

export default function RestockModal({ product, onClose }) {
  const { act, toast } = useStore();
  const [qty, setQty] = useState(24);
  const valid = Number.isInteger(qty) && qty >= 1;
  const submit = e => {
    e.preventDefault();
    if (!valid) return;
    act('product/restock', { id: product.id, qty });
    toast(`Added ${qty} to ${productLabel(product)}`);
    onClose();
  };
  return (
    <Modal
      title="Restock product"
      size="sm"
      onClose={onClose}
      footer={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button variant="primary" disabled={!valid} onClick={submit}>Add stock</Button>
        </>
      }
    >
      <form onSubmit={submit}>
        <p className="a-body"><strong>{productLabel(product)}</strong>. {product.stock} in stock now.</p>
        <Field label="Units received" error={valid ? '' : 'Enter a whole number of 1 or more.'}>
          {(id, aria) => <input id={id} {...aria} data-autofocus className="a-input" type="number" min="1" value={qty} onChange={e => setQty(Number(e.target.value))} />}
        </Field>
      </form>
    </Modal>
  );
}
