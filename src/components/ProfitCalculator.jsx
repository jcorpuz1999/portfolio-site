import { useId, useState } from 'react';
import { motion } from 'framer-motion';
import { value } from '../data/portfolio';
import RollingText from './RollingText';

const { calculator } = value;

const number = new Intl.NumberFormat('en', { maximumFractionDigits: 0 });

function toNumber(text) {
  const n = Number(text);
  return Number.isFinite(n) && n > 0 ? n : 0;
}

export default function ProfitCalculator() {
  const id = useId();
  const [visitors, setVisitors] = useState(String(calculator.defaults.visitors));
  const [conversion, setConversion] = useState(String(calculator.defaults.conversion));
  const [order, setOrder] = useState(String(calculator.defaults.order));
  const [lift, setLift] = useState(calculator.defaults.lift);
  const [currency, setCurrency] = useState(calculator.defaults.currency);

  const orders = toNumber(visitors) * (Math.min(toNumber(conversion), 100) / 100);
  const extraOrders = orders * (lift / 100);
  const extraMonth = extraOrders * toNumber(order);
  const extraYear = extraMonth * 12;
  const money = amount => `${currency}${number.format(Math.round(amount))}`;

  return (
    <motion.div
      className="calc panel"
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
    >
      <div>
        <h3 className="calc__title">{calculator.title}</h3>
        <p className="calc__lead">{calculator.lead}</p>

        <div className="calc__fields">
          <label className="field" htmlFor={`${id}-visitors`}>
            <span className="field__label">Visitors per month</span>
            <input
              id={`${id}-visitors`}
              className="input"
              type="number"
              inputMode="numeric"
              min="0"
              value={visitors}
              onChange={e => setVisitors(e.target.value)}
            />
          </label>

          <label className="field" htmlFor={`${id}-conversion`}>
            <span className="field__label">Visitors who buy (%)</span>
            <input
              id={`${id}-conversion`}
              className="input"
              type="number"
              inputMode="decimal"
              min="0"
              max="100"
              step="0.1"
              value={conversion}
              onChange={e => setConversion(e.target.value)}
            />
          </label>

          <div className="field field--wide">
            <label className="field__label" htmlFor={`${id}-order`}>Average order value</label>
            <div className="field__control">
              <select
                className="input"
                aria-label="Currency"
                value={currency}
                onChange={e => setCurrency(e.target.value)}
              >
                {calculator.currencies.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
              <input
                id={`${id}-order`}
                className="input"
                type="number"
                inputMode="decimal"
                min="0"
                value={order}
                onChange={e => setOrder(e.target.value)}
              />
            </div>
          </div>

          <label className="field field--wide" htmlFor={`${id}-lift`}>
            <span className="field__label">
              Sales lift from a better storefront
              <span className="field__value">{lift}%</span>
            </span>
            <input
              id={`${id}-lift`}
              className="range"
              type="range"
              min="1"
              max="35"
              value={lift}
              onChange={e => setLift(Number(e.target.value))}
            />
          </label>
        </div>
      </div>

      <div className="calc__out" role="status" aria-live="polite" aria-atomic="true">
        <p className="calc__big"><RollingText value={`+${money(extraMonth)}`} /></p>
        <p className="calc__cap">extra revenue per month at a {lift}% lift</p>

        <dl className="calc__facts">
          <div>
            <dt>Per year</dt>
            <dd><RollingText value={money(extraYear)} /></dd>
          </div>
          <div>
            <dt>Extra orders per month</dt>
            <dd><RollingText value={number.format(Math.round(extraOrders))} /></dd>
          </div>
        </dl>

        <p className="calc__wait">
          {extraMonth > 0
            ? <>Every month you wait costs you about <RollingText value={money(extraMonth)} />.</>
            : 'Enter your numbers to see what waiting costs you.'}
        </p>
        <p className="calc__note">
          {calculator.note}{' '}
          <a className="link" href={calculator.noteSource.url} target="_blank" rel="noopener noreferrer">
            {calculator.noteSource.label}
          </a>
        </p>
      </div>
    </motion.div>
  );
}
