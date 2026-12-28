import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import api from '../lib/api';
import { FALLBACK_INDUSTRIES } from '../config/industries';
import { resolveMediaUrl } from '../config/images';

/*
 * "Find Your Space" industries, edited in Admin > Find Your Space.
 * Starts with the built-in list from config/industries.js, then swaps in the saved industries
 * from the API, so the section never shows blanks even if the API is slow or offline.
 * `ready` turns true once the API has answered (or failed), so pages that depend on a
 * specific industry (e.g. /industries/:slug) can wait instead of showing "not found".
 */
const IndustriesContext = createContext(null);

// Fills in missing lists and turns uploaded image paths into full URLs.
function normalize(i) {
  return {
    ...i,
    iconName: i.iconName || 'Building2',
    image: resolveMediaUrl(i.image),
    slides: (i.slides || []).filter((s) => s?.image).map((s) => ({ ...s, image: resolveMediaUrl(s.image) })),
    cardServices: i.cardServices || [],
    groups: (i.groups || []).map((g) => ({ ...g, iconName: g.iconName || 'Cpu', image: resolveMediaUrl(g.image), items: g.items || [] })),
    defaultServices: i.defaultServices || [],
  };
}

const FALLBACK = FALLBACK_INDUSTRIES.map(normalize);

export function IndustriesProvider({ children }) {
  const [industries, setIndustries] = useState(FALLBACK);
  const [ready, setReady] = useState(false);

  const reload = useCallback(
    () =>
      api
        .get('/industries')
        .then((res) => {
          if (Array.isArray(res.data)) setIndustries(res.data.map(normalize));
        })
        .catch(() => {}) // keep the built-in list
        .finally(() => setReady(true)),
    []
  );

  useEffect(() => {
    reload();
  }, [reload]);

  const value = useMemo(
    () => ({
      industries,
      ready,
      reload,
      getIndustry: (slug) => (slug ? industries.find((i) => i.slug === slug) : undefined),
    }),
    [industries, ready, reload]
  );

  return <IndustriesContext.Provider value={value}>{children}</IndustriesContext.Provider>;
}

/** { industries, ready, reload, getIndustry(slug) }: published industries in display order. */
// eslint-disable-next-line react-refresh/only-export-components
export function useIndustries() {
  const ctx = useContext(IndustriesContext);
  if (!ctx) throw new Error('useIndustries must be used inside <IndustriesProvider>');
  return ctx;
}
