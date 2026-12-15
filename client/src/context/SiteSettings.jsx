import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import api from '../lib/api';
import { SITE } from '../config/site';
import { HERO_IMAGE, resolveMediaUrl } from '../config/images';

/*
 * Live website settings (hero, offices, phones, email, hours) edited in Admin > Site Settings.
 * Starts with the built-in defaults from config/site.js, then swaps in the saved values from the API,
 * so the site never shows blanks even if the API is slow or offline.
 */
const DEFAULTS = {
  heroHeadline: 'Spaces that respond\nto the way you live.',
  heroHighlight: 'respond',
  heroImage: '',
  offices: [{ label: 'Head Office, Vesu', address: SITE.address }],
  phones: SITE.phones.map((p) => p.label),
  email: SITE.email,
  hours: SITE.hours,
  whatsappNumber: '919099000575',
  whatsappMessage: 'Hello Autocon Solutions, I would like to inquire about Smart Home & AV Automation solutions.',
  isWhatsappEnabled: true,
};

const telHref = (phone) => `tel:${String(phone).replace(/[^\d+]/g, '')}`;

const SiteSettingsContext = createContext(null);

export function SiteSettingsProvider({ children }) {
  const [raw, setRaw] = useState(DEFAULTS);

  const reload = useCallback(
    () =>
      api
        .get('/settings')
        .then((res) => setRaw({ ...DEFAULTS, ...res.data }))
        .catch(() => {}), // keep defaults
    []
  );

  useEffect(() => {
    reload();
  }, [reload]);

  const value = useMemo(() => {
    const phones = (raw.phones?.length ? raw.phones : DEFAULTS.phones).map((label) => ({ label, href: telHref(label) }));
    const offices = raw.offices?.length ? raw.offices : DEFAULTS.offices;
    return {
      raw,
      reload,
      site: {
        ...SITE,
        heroHeadline: raw.heroHeadline || DEFAULTS.heroHeadline,
        heroHighlight: raw.heroHighlight || '',
        heroImage: resolveMediaUrl(raw.heroImage) || HERO_IMAGE,
        offices,
        address: offices[0].address,
        phones,
        phone: phones[0].label,
        phoneHref: phones[0].href,
        email: raw.email || DEFAULTS.email,
        hours: raw.hours || DEFAULTS.hours,
        whatsapp: {
          enabled: raw.isWhatsappEnabled !== false,
          number: String(raw.whatsappNumber || DEFAULTS.whatsappNumber).replace(/\D/g, ''),
          message: raw.whatsappMessage ?? DEFAULTS.whatsappMessage,
        },
      },
    };
  }, [raw, reload]);

  return <SiteSettingsContext.Provider value={value}>{children}</SiteSettingsContext.Provider>;
}

/** Merged site info for public pages: SITE constants + live settings. */
// eslint-disable-next-line react-refresh/only-export-components
export function useSite() {
  const ctx = useContext(SiteSettingsContext);
  if (!ctx) throw new Error('useSite must be used inside <SiteSettingsProvider>');
  return ctx.site;
}

/** For the admin Settings tab: the raw saved values plus reload() to refresh the live site after saving. */
// eslint-disable-next-line react-refresh/only-export-components
export function useSiteSettings() {
  const ctx = useContext(SiteSettingsContext);
  if (!ctx) throw new Error('useSiteSettings must be used inside <SiteSettingsProvider>');
  return ctx;
}
