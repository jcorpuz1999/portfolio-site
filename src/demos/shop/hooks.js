import { useContext, useEffect, useRef, useState } from 'react';
import { ShopContext, ToastContext, UiContext } from './contexts';

export const useShop = () => useContext(ShopContext);
export const useUi = () => useContext(UiContext);
export const useToast = () => useContext(ToastContext).toast;

export const reducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Esc closes, focus moves in, Tab stays inside, focus returns when it closes. */
export function useDialog(onClose) {
  const ref = useRef(null);
  const closeRef = useRef(onClose);
  useEffect(() => { closeRef.current = onClose; });

  useEffect(() => {
    const node = ref.current;
    const previous = document.activeElement;
    (node?.querySelector('[data-autofocus]') || node)?.focus();
    const onKey = e => {
      if (e.key === 'Escape') { e.stopPropagation(); closeRef.current(); return; }
      if (e.key !== 'Tab' || !node) return;
      const items = [...node.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')]
        .filter(el => el.offsetParent !== null);
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && (document.activeElement === first || document.activeElement === node)) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', onKey, true);
    return () => {
      document.removeEventListener('keydown', onKey, true);
      if (previous && document.contains(previous)) previous.focus();
    };
  }, []);
  return ref;
}

export function useOutside(onOutside) {
  const ref = useRef(null);
  const cb = useRef(onOutside);
  useEffect(() => { cb.current = onOutside; });
  useEffect(() => {
    const onDown = e => { if (ref.current && !ref.current.contains(e.target)) cb.current(); };
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  }, []);
  return ref;
}

/* True once the element has been at least partly on screen. Stays true. */
export function useInView(threshold = 0.15) {
  const ref = useRef(null);
  const [seen, setSeen] = useState(() => typeof IntersectionObserver === 'undefined');
  useEffect(() => {
    const el = ref.current;
    if (!el || seen) return undefined;
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setSeen(true); io.disconnect(); }
    }, { threshold });
    io.observe(el);
    return () => io.disconnect();
  }, [seen, threshold]);
  return [ref, seen];
}

/* True while the element is on screen (and false again once it scrolls away). */
export function useVisible() {
  const ref = useRef(null);
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;
    const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return [ref, visible];
}

/* A number that counts to its new value, so a changed price is seen to change. */
export function useAnimatedNumber(value, ms = 380) {
  const [shown, setShown] = useState(value);
  const from = useRef(value);
  useEffect(() => {
    const start = from.current;
    if (start === value) return undefined;
    let raf;
    const t0 = performance.now();
    const tick = now => {
      const k = Math.min(1, (now - t0) / ms);
      const eased = 1 - (1 - k) ** 3;
      const v = k === 1 ? value : start + (value - start) * eased;
      from.current = v;
      setShown(v);
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    // With reduced motion the loop finishes on its first frame.
    raf = requestAnimationFrame(now => tick(reducedMotion() ? t0 + ms : now));
    return () => cancelAnimationFrame(raf);
  }, [value, ms]);
  return shown;
}

export function useMedia(query) {
  const [match, setMatch] = useState(() => typeof window !== 'undefined' && window.matchMedia(query).matches);
  useEffect(() => {
    const m = window.matchMedia(query);
    const on = () => setMatch(m.matches);
    m.addEventListener('change', on);
    return () => m.removeEventListener('change', on);
  }, [query]);
  return match;
}

/* Sets the browser tab title for a page and puts the old one back when it leaves. */
export function useTitle(title) {
  useEffect(() => {
    const before = document.title;
    document.title = title ? `${title} · Alon Goods` : 'Alon Goods';
    return () => { document.title = before; };
  }, [title]);
}
