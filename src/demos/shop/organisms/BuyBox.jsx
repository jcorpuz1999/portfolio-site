import { useState } from 'react';
import { Link } from 'react-router-dom';
import { BellRing, Check, MapPin, PackageCheck, RotateCcw, Truck } from 'lucide-react';
import { useShop, useToast } from '../hooks';
import { deliveryRange, formatRange, isMetro } from '../lib/delivery';
import * as v from '../lib/validate';
import { FREE_SHIPPING_AT } from '../lib/pricing';
import { peso } from '../../admin/format';
import { to } from '../paths';
import Price from '../atoms/Price';
import Rating from '../atoms/Rating';
import Badge from '../atoms/Badge';
import { Input } from '../atoms/Fields';
import Button from '../atoms/Button';
import SwatchGroup from '../molecules/SwatchGroup';
import QuantityStepper from '../molecules/QuantityStepper';
import AddToCartButton from '../molecules/AddToCartButton';
import WishlistButton from '../molecules/WishlistButton';
import Accordion from '../molecules/Accordion';
import FormField from '../molecules/FormField';

function Stock({ variant, inCart }) {
  if (!variant.available) return <p className="s-stock is-out"><span /> Sold out</p>;
  const left = variant.stock - inCart;
  if (variant.low) return <p className="s-stock is-low"><span /> Only {variant.stock} left{inCart ? `, ${inCart} in your cart` : ''}</p>;
  return <p className="s-stock is-in"><span /> In stock{left < variant.stock ? `, ${inCart} in your cart` : ''}</p>;
}

function Delivery({ now }) {
  const [postal, setPostal] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const standard = formatRange(deliveryRange('standard', now));
  const express = formatRange(deliveryRange('express', now));

  const check = e => {
    e.preventDefault();
    const err = v.postal(postal);
    setError(err);
    setResult(err ? null : { metro: isMetro('', postal.trim()), code: postal.trim() });
  };

  return (
    <div className="s-delivery">
      <p className="s-delivery__line"><Truck size={18} aria-hidden="true" /><span>Standard delivery <strong>{standard}</strong>. Free over {peso(FREE_SHIPPING_AT)}.</span></p>
      <form onSubmit={check} noValidate className="s-delivery__form">
        <FormField label="Check delivery to your area" error={error} hint={!error && !result ? 'Try 1100 for Quezon City or 4100 for Cavite.' : undefined}>
          {props => (
            <div className="s-promo__row">
              <Input {...props} inputMode="numeric" maxLength={4} value={postal} onChange={e => { setPostal(e.target.value.replace(/\D/g, '')); setError(''); }} placeholder="Postal code" autoComplete="postal-code" />
              <Button type="submit" variant="soft">Check</Button>
            </div>
          )}
        </FormField>
      </form>
      {result && (
        <p className="s-delivery__result" role="status">
          <MapPin size={18} aria-hidden="true" />
          <span>
            {result.metro
              ? <>To {result.code}: Express <strong>{express}</strong> for {peso(250)}, or standard <strong>{standard}</strong>.</>
              : <>To {result.code}: standard delivery <strong>{standard}</strong>. Express is only offered in Metro Manila.</>}
          </span>
        </p>
      )}
    </div>
  );
}

function Notify({ name }) {
  const toast = useToast();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);
  const submit = e => {
    e.preventDefault();
    const err = v.email(email);
    setError(err);
    if (!err) { setDone(true); toast(`We will email ${email.trim()} when ${name} is back.`); }
  };
  if (done) return <p className="s-notify__done"><Check size={18} aria-hidden="true" /> We will email you when it is back.</p>;
  return (
    <form className="s-notify" onSubmit={submit} noValidate>
      <FormField label="Get an email when it is back" error={error}>
        {props => (
          <div className="s-promo__row">
            <Input {...props} type="email" value={email} onChange={e => { setEmail(e.target.value); setError(''); }} placeholder="you@example.com" autoComplete="email" />
            <Button type="submit" variant="soft"><BellRing size={16} aria-hidden="true" /> Notify me</Button>
          </div>
        )}
      </FormField>
    </form>
  );
}

export default function BuyBox({ product, variant, onVariant, qty, onQty, flyRef, buyRef, onSeeReviews, now }) {
  const shop = useShop();
  const inCart = shop.inCart(variant.sku);
  const max = Math.max(1, Math.min(10, variant.stock) - inCart);
  const safeQty = Math.min(qty, max);
  const other = product.variants.find(x => x.sku !== variant.sku && x.available);

  return (
    <div className="s-buybox">
      <div className="s-buybox__top">
        <p className="s-xs s-muted"><Link to={`${to('/shop')}?category=${product.category}`}>{product.category}</Link></p>
        <h1 className="s-h1">{product.name}</h1>
        <Rating value={product.rating} count={product.reviews} onCount={onSeeReviews} />
        <p className="s-buybox__price"><Price value={variant.price} size="lg" /> {product.badge && <Badge tone={product.badge === 'New' ? 'new' : 'best'}>{product.badge}</Badge>}</p>
        <p className="s-buybox__lede">{product.description}</p>
      </div>

      {product.options > 0 && (
        <div className="s-buybox__opt">
          <p className="s-optlabel">Colour: <strong>{variant.label}</strong></p>
          <SwatchGroup label="Colour" options={product.variants} value={variant.sku} onChange={o => { onVariant(o); onQty(1); }} />
        </div>
      )}

      <Stock variant={variant} inCart={inCart} />

      {variant.available ? (
        <div className="s-buybox__buy" ref={buyRef}>
          <QuantityStepper value={safeQty} onChange={onQty} max={max} label={product.name} />
          <AddToCartButton product={product} variant={variant} qty={safeQty} getFlyEl={() => flyRef.current} />
          <WishlistButton product={product} variant="text" />
        </div>
      ) : (
        <div className="s-buybox__sold">
          {other && <p className="s-small">Also available in <button type="button" className="s-link" onClick={() => onVariant(other)}>{other.label}</button>.</p>}
          <Notify name={product.name} />
          <WishlistButton product={product} variant="text" />
        </div>
      )}

      <Delivery now={now} />

      <ul className="s-trust">
        <li><PackageCheck size={18} aria-hidden="true" /> Packed in recycled paper, no plastic fill</li>
        <li><RotateCcw size={18} aria-hidden="true" /> 14-day returns on unused items</li>
      </ul>

      <Accordion items={[
        { title: 'Details', body: <ul>{product.details.map(d => <li key={d}>{d}</li>)}</ul> },
        { title: 'Care', body: <ul>{product.care.map(d => <li key={d}>{d}</li>)}</ul> },
        { title: 'Shipping and returns', body: <p>Orders ship Monday to Saturday. Standard delivery takes 3 to 5 business days, express (Metro Manila) arrives the next business day. Unused items can be returned within 14 days. <Link className="s-link" to={to('/help/returns')}>Read the returns policy</Link>.</p> },
      ]} />
    </div>
  );
}

