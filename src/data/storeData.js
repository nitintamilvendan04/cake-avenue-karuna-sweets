import { CATEGORIES, PRODUCTS } from './products.js';
import { LOGO_CONFIG, SHOP_BRAND } from './shopConfig.js';

export const OVERRIDES_KEY = 'cake_avenue_site_data_v1';

export const DEFAULT_OFFER_CARDS = [
  {
    id: 'cakes',
    title: 'Cake Avenue Cakes',
    text: 'Chilled celebration cakes, pastries, and fresh bakery rusks for every occasion.',
    image: './assets/products/celebration-cake.jpg',
  },
  {
    id: 'sweets',
    title: 'Traditional Sweets',
    text: 'Classic Indian sweets including Laddu, Mysore Pak, Gulab Jamun, Rasgulla, and Jalebi.',
    image: './assets/products/gulab-jamun.jpg',
  },
  {
    id: 'milk-sweets',
    title: 'Pedas & Milk Sweets',
    text: 'Smooth Yellow Peda, White Milk Peda, Milk Cake, Kaju Katli, and Pista / Milk Barfi.',
    image: './assets/products/yellow-peda.jpg',
  },
  {
    id: 'savouries',
    title: 'Mixture, Pakoda & Snacks',
    text: 'Crispy Onion Pakoda, Special Mixture, Kara Boondi, Omapodi / Sev, and Murukku packs.',
    image: './assets/products/madras-mixture.jpg',
  },
];

export const DEFAULT_GOOD_WORDS = [
  {
    title: 'Sweetness for Every Moment',
    text: 'From traditional laddus, Mysore pak, and gulab jamun to rich pedas and barfi — classic flavors brought together for festivals, gifts, and family gatherings.',
  },
  {
    title: 'Crunchy Tea-Time Companions',
    text: 'Golden mixture, spiced kara boondi, onion pakoda, ring murukku, and bakery rusks ready at our counter whenever evening tea calls for a crispy bite.',
  },
  {
    title: 'Cake Avenue Celebrations',
    text: 'Birthdays, milestones, or simple surprises — chilled celebration cakes ready right at our Bus Stand, Vaniyambadi counter.',
  },
];

export function cloneDefaults() {
  return structuredClone({
    brand: {
      name: SHOP_BRAND.name,
      secondaryName: SHOP_BRAND.secondaryName,
      topStrip: 'Cake Avenue Karuna Sweets • Bus Stand, Vaniyambadi',
      heroEyebrow: 'Bus Stand, Vaniyambadi',
      heroHeading: 'Welcome to Cake Avenue Karuna Sweets',
      heroLead:
        'A warm neighborhood cake and sweet counter at Bus Stand, Vaniyambadi, bringing together celebration cakes, classic Indian sweets, milk pedas, crispy mixture & pakoda, murukku, and bakery rusks.',
      logoSrc: LOGO_CONFIG.src,
    },
    contact: {
      ...SHOP_BRAND.contact,
    },
    googleReviews: {
      rating: SHOP_BRAND.googleReviews?.rating ?? 5.0,
      totalCount: SHOP_BRAND.googleReviews?.totalCount ?? 0,
      items: SHOP_BRAND.googleReviews?.items ?? [],
    },
    offerCards: DEFAULT_OFFER_CARDS,
    goodWords: DEFAULT_GOOD_WORDS,
    categories: CATEGORIES,
    products: PRODUCTS,
  });
}

function mergeSiteData(base, override) {
  if (!override || typeof override !== 'object') return base;
  return {
    ...base,
    ...override,
    brand: { ...base.brand, ...(override.brand || {}) },
    contact: { ...base.contact, ...(override.contact || {}) },
    googleReviews: {
      ...base.googleReviews,
      ...(override.googleReviews || {}),
      items: Array.isArray(override.googleReviews?.items)
        ? override.googleReviews.items
        : base.googleReviews.items,
    },
    offerCards: Array.isArray(override.offerCards) ? override.offerCards : base.offerCards,
    goodWords: Array.isArray(override.goodWords) ? override.goodWords : base.goodWords,
    categories: Array.isArray(override.categories) ? override.categories : base.categories,
    products: Array.isArray(override.products) ? override.products : base.products,
  };
}

export async function loadPublishedSiteData() {
  let data = cloneDefaults();
  try {
    const res = await fetch('./data/site-data.json', { cache: 'no-store' });
    if (res.ok) {
      const published = await res.json();
      data = mergeSiteData(data, published);
    }
  } catch {
    // No published site-data.json override present — use built-in defaults
  }
  return data;
}

export function loadLocalOverrides() {
  try {
    const raw = localStorage.getItem(OVERRIDES_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export async function loadActiveSiteData() {
  const base = await loadPublishedSiteData();
  const local = loadLocalOverrides();
  return {
    data: mergeSiteData(base, local),
    hasLocalOverrides: Boolean(local),
  };
}

export function saveLocalOverrides(data) {
  localStorage.setItem(OVERRIDES_KEY, JSON.stringify(data));
}

export function clearLocalOverrides() {
  localStorage.removeItem(OVERRIDES_KEY);
}

export function downloadSiteDataJson(data) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'site-data.json';
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
