import { PRODUCTS, formatOptionPrice } from '../data/products.js';
import { SHOP_BRAND } from '../data/shopConfig.js';

const CATEGORY_CARDS = [
  {
    id: 'sweets',
    title: 'Traditional Sweets',
    subtitle: 'Laddu, Mysore Pak, Gulab Jamun & Jalebi',
    gradient: 'linear-gradient(145deg, #7c1421 0%, #3d070e 100%)',
    photoUrl: './assets/products/honey-jamun.jpg',
    orbA: '#f8cb53',
    orbB: '#c87d14',
  },
  {
    id: 'milk-sweets',
    title: 'Pedas & Milk Sweets',
    subtitle: 'Yellow Peda, Milk Cake, Kaju Katli & Barfi',
    gradient: 'linear-gradient(145deg, #8e581b 0%, #442209 100%)',
    photoUrl: './assets/products/milk-cake.jpg',
    orbA: '#fff5da',
    orbB: '#dfb33c',
  },
  {
    id: 'savouries',
    title: 'Mixture & Pakoda',
    subtitle: 'Crispy Onion Pakoda, Special Mixture & Boondi',
    gradient: 'linear-gradient(145deg, #6e3513 0%, #2f1407 100%)',
    photoUrl: './assets/products/madras-mixture.jpg',
    orbA: '#f4c852',
    orbB: '#9e4716',
  },
  {
    id: 'snacks',
    title: 'Murukku & Snacks',
    subtitle: 'Ring & Kai Murukku packs, lollipops & treats',
    gradient: 'linear-gradient(145deg, #543716 0%, #231407 100%)',
    photoUrl: './assets/products/murukku.jpg',
    orbA: '#f2d896',
    orbB: '#a66b22',
  },
  {
    id: 'biscuits',
    title: 'Biscuits & Bakery',
    subtitle: 'Dark Fantasy, rusks & teatime biscuit packs',
    gradient: 'linear-gradient(145deg, #4b1525 0%, #1d060d 100%)',
    photoUrl: './assets/products/bakery-rusks.jpg',
    orbA: '#e88b55',
    orbB: '#511618',
  },
  {
    id: 'cakes',
    title: 'Cakes (Cake Avenue)',
    subtitle: 'Chilled celebration cakes & cold drinks',
    gradient: 'linear-gradient(145deg, #16496e 0%, #091d2e 100%)',
    photoUrl: './assets/products/celebration-cake.jpg',
    orbA: '#e7f5ff',
    orbB: '#1f70a8',
  },
];

function getLowestPriceText(product) {
  const numeric = product.options
    .map((o) => o.price)
    .filter((p) => typeof p === 'number' && Number.isFinite(p));
  if (numeric.length === 0) return 'Price TBD';
  const min = Math.min(...numeric);
  const formatted = formatOptionPrice(min, SHOP_BRAND.currencySymbol);
  return product.options.length > 1 ? `From ${formatted}` : formatted;
}

function buildShowcaseCard(product, onInspect) {
  const card = document.createElement('article');
  card.className = 'sf-product-card';
  card.tabIndex = 0;
  card.setAttribute('role', 'button');
  card.setAttribute('aria-label', `Inspect ${product.name}`);

  const media = document.createElement('div');
  media.className = 'sf-product-media';

  if (product.imageUrl) {
    const img = document.createElement('img');
    img.src = product.imageUrl;
    img.alt = product.name;
    img.loading = 'lazy';
    media.appendChild(img);
  } else {
    media.style.background = `radial-gradient(circle at 50% 42%, ${product.accentColor}44 0%, #24060b 88%)`;
    const plate = document.createElement('div');
    plate.className = 'sf-product-plate';
    const orb = document.createElement('div');
    orb.className = 'sf-product-orb';
    orb.style.background = `radial-gradient(circle at 30% 28%, ${product.accentColor}, ${product.color})`;
    plate.appendChild(orb);
    media.appendChild(plate);
  }

  const tag = document.createElement('span');
  tag.className = 'sf-product-tag';
  tag.textContent = product.tag;
  media.appendChild(tag);

  const info = document.createElement('div');
  info.className = 'sf-product-info';
  const title = document.createElement('h3');
  title.textContent = product.name;
  const bottomRow = document.createElement('div');
  bottomRow.className = 'sf-product-bottom';
  const price = document.createElement('p');
  price.className = 'sf-product-price';
  price.textContent = getLowestPriceText(product);
  const viewPill = document.createElement('span');
  viewPill.className = 'sf-product-view-btn';
  viewPill.textContent = 'View';
  bottomRow.append(price, viewPill);
  info.append(title, bottomRow);

  card.append(media, info);

  const open = () => onInspect?.(product);
  card.addEventListener('click', open);
  card.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      open();
    }
  });

  return card;
}

/**
 * Hydrates the Shree Mithai-inspired editorial storefront sections on Page One
 * (announcement bar, Best Sellers, Category 3x2 grid, and Savouries row) using
 * real Karuna Cake & Sweets / Cake Avenue products and TBD-safe pricing.
 */
export function initStorefront({ onInspectProduct, onOpenCategory, onNavigate } = {}) {
  // 1. Rotating deep-red top announcement bar
  const slides = Array.from(document.querySelectorAll('.announce-slide'));
  const prevBtn = document.getElementById('announce-prev');
  const nextBtn = document.getElementById('announce-next');
  let activeSlide = 0;

  const showSlide = (idx) => {
    if (slides.length === 0) return;
    activeSlide = (idx + slides.length) % slides.length;
    slides.forEach((el, i) => el.classList.toggle('is-active', i === activeSlide));
  };

  prevBtn?.addEventListener('click', () => showSlide(activeSlide - 1));
  nextBtn?.addEventListener('click', () => showSlide(activeSlide + 1));
  let announceTimer = 0;
  if (slides.length > 1) {
    announceTimer = window.setInterval(() => showSlide(activeSlide + 1), 5200);
  }

  // 2. Best Sellers / Counter Favorites (4-up x 2 rows -> 8 featured items)
  const bestEl = document.getElementById('sf-bestsellers-grid');
  if (bestEl) {
    bestEl.innerHTML = '';
    const featured = PRODUCTS.filter((p) => p.featured).slice(0, 8);
    featured.forEach((p) => bestEl.appendChild(buildShowcaseCard(p, onInspectProduct)));
  }

  // 3. Category 3x2 Grid
  const catEl = document.getElementById('sf-categories-grid');
  if (catEl) {
    catEl.innerHTML = '';
    CATEGORY_CARDS.forEach((cat) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'sf-cat-card';
      btn.style.background = cat.gradient;

      if (cat.photoUrl) {
        const thumb = document.createElement('img');
        thumb.className = 'sf-cat-thumb';
        thumb.src = cat.photoUrl;
        thumb.alt = cat.title;
        thumb.loading = 'lazy';
        btn.append(thumb);
      } else {
        const orb = document.createElement('span');
        orb.className = 'sf-cat-orb';
        orb.setAttribute('aria-hidden', 'true');
        orb.style.background = `radial-gradient(circle at 30% 28%, ${cat.orbA}, ${cat.orbB})`;
        btn.append(orb);
      }

      const text = document.createElement('span');
      text.className = 'sf-cat-text';
      const title = document.createElement('strong');
      title.textContent = cat.title;
      const sub = document.createElement('small');
      sub.textContent = cat.subtitle;
      text.append(title, sub);

      btn.append(text);
      btn.addEventListener('click', () => onOpenCategory?.(cat.id));
      catEl.appendChild(btn);
    });
  }

  // 4. Crispy Savouries / Namkeen 4-up row
  const savEl = document.getElementById('sf-savouries-grid');
  if (savEl) {
    savEl.innerHTML = '';
    const savouries = PRODUCTS.filter((p) => p.category === 'savouries').slice(0, 4);
    savouries.forEach((p) => savEl.appendChild(buildShowcaseCard(p, onInspectProduct)));
  }

  // 5. Wire any [data-category-jump] buttons across landing/header/footer
  document.querySelectorAll('[data-category-jump]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const catId = btn.getAttribute('data-category-jump');
      onOpenCategory?.(catId || 'all');
    });
  });

  // 6. Wire any [data-zone-jump] buttons (e.g., Cake Avenue banner -> Haier Chiller in 3D)
  document.querySelectorAll('[data-zone-jump]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const zone = btn.getAttribute('data-zone-jump');
      onNavigate?.('shop3d', { zone });
    });
  });

  // 7. Back-to-top button in footer
  document.getElementById('footer-top-btn')?.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  return () => {
    clearInterval(announceTimer);
  };
}
