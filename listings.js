import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { fetchListingsPage } from './api';
import { MEDIA_URL_REFRESH_MS, USE_API } from './config';
import { LISTINGS, TOTAL_FOUND } from './data';

// Listings of the Explore page ONLY (the other screens still use the demo data).
// USE_API = false (config.js): demo homes, no server needed. USE_API = true: real data; if the call fails, `error` holds the reason.
const Ctx = createContext(null);

const DEMO = { items: LISTINGS, total: TOTAL_FOUND, page: 0, last: true, loading: false, more: false, source: 'demo', error: null, status: null, reload: () => {}, loadMore: () => {} };

export function ListingsProvider({ children }) {
  return USE_API ? <ApiProvider>{children}</ApiProvider> : <Ctx.Provider value={DEMO}>{children}</Ctx.Provider>;
}

function ApiProvider({ children }) {
  const [st, setSt] = useState({ items: [], total: 0, page: 0, last: true, loading: true, more: false, source: 'api', error: null, at: 0, status: null });
  const pageRef = useRef(0);
  pageRef.current = st.page;

  const load = useCallback(async (upTo = 0) => { // (re)loads pages 0..upTo
    setSt((s) => ({ ...s, loading: true, error: null }));
    try {
      let items = []; let r = null;
      for (let p = 0; p <= upTo; p++) { r = await fetchListingsPage({ page: p }); items = items.concat(r.items); if (r.last) break; }
      setSt({ items, total: r.total, page: r.page, last: r.last, loading: false, more: false, source: 'api', error: null, at: Date.now(), status: r.status });
    } catch (e) {
      setSt((s) => ({ ...s, loading: false, error: String(e.message || e) }));
    }
  }, []);

  const loadMore = useCallback(async () => {
    if (st.last || st.more || st.source !== 'api') return;
    setSt((s) => ({ ...s, more: true }));
    try {
      const r = await fetchListingsPage({ page: st.page + 1 });
      setSt((s) => ({ ...s, items: [...s.items, ...r.items.filter((n) => !s.items.some((o) => o.id === n.id))], page: r.page, last: r.last, total: r.total, more: false }));
    } catch (e) { setSt((s) => ({ ...s, more: false, error: String(e.message || e) })); }
  }, [st.last, st.more, st.page, st.source]);

  useEffect(() => { load(0); }, [load]);
  // Media links are signed for 15 minutes: refresh them when the app comes back and every minute if it stays open.
  useEffect(() => {
    const stale = (s) => s.source === 'api' && Date.now() - s.at > MEDIA_URL_REFRESH_MS;
    const check = () => setSt((s) => { if (stale(s)) load(pageRef.current); return s; });
    const sub = AppState.addEventListener('change', (a) => { if (a === 'active') check(); });
    const id = setInterval(check, 60000);
    return () => { sub.remove(); clearInterval(id); };
  }, [load]);

  return <Ctx.Provider value={{ ...st, reload: () => load(0), loadMore }}>{children}</Ctx.Provider>;
}
export const useListings = () => useContext(Ctx);
