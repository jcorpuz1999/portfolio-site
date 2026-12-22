import { useCallback, useMemo, useReducer } from 'react';
import { StoreContext } from './storeContext';
import { initialState, reducer } from './reducer';

let toastId = 0;

export default function StoreProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, undefined, initialState);

  const toast = useCallback((text, options = {}) => {
    toastId += 1;
    dispatch({ type: 'toast/push', toast: { id: toastId, text, tone: 'good', ...options } });
  }, []);

  // `at` is stamped here, in the handler, so the reducer stays pure.
  const act = useCallback((type, payload = {}) => dispatch({ type, at: Date.now(), ...payload }), []);

  const value = useMemo(() => ({ state, dispatch, act, toast }), [state, act, toast]);
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}
