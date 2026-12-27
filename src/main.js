import './styles/simple.css';
import { CATEGORIES, PRODUCTS } from './data/products.js';
import { SHOP_BRAND } from './data/shopConfig.js';
import { initLogoEyes } from './landing/logoEyes.js';

const OFFER_CARDS = [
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

// Activate cursor-tracking, blinking cartoon eyes on the chef logo
initLogoEyes();

// Hydrate Contact Details, Address & Google Reviews links from shopConfig.js
const contact = SHOP_BRAND.contact || {};
const addrEl = document.getElementById('contact-address');
const phoneEl = document.getElementById('contact-phone');
const hoursEl = document.getElementById('contact-hours');
const mapsLink = document.getElementById('contact-maps-link');
const reviewsLink = document.getElementById('google-reviews-link');
const directionsBtn = document.getElementById('google-directions-link');
const mapIframe = document.getElementById('google-map-iframe');

if (addrEl) {
  const rawAddr = [contact.addressLine1, contact.addressLine2, contact.addressLine3].filter(Boolean).join(', ');
  addrEl.innerHTML = rawAddr.replace(/Vaniyambadi/g, '<strong>Vaniyambadi</strong>');
}
if (phoneEl) {
  if (contact.phone) {
    phoneEl.textContent = contact.phone;
    phoneEl.href = `tel:${contact.phoneHref || contact.phone.replace(/[^\d+]/g, '')}`;
  } else {
    phoneEl.textContent = 'Phone number coming soon — visit our counter';
    phoneEl.removeAttribute('href');
  }
}
if (hoursEl) {
  hoursEl.textContent = contact.hours || 'Opening hours will be updated soon';
}
const hoursNoteEl = document.getElementById('contact-hours-note');
if (hoursNoteEl && contact.hoursNote) {
  hoursNoteEl.textContent = contact.hoursNote;
  hoursNoteEl.hidden = false;
}
if (mapsLink && contact.mapsUrl) mapsLink.href = contact.mapsUrl;
if (directionsBtn && contact.mapsUrl) directionsBtn.href = contact.mapsUrl;
if (reviewsLink && contact.reviewsUrl) reviewsLink.href = contact.reviewsUrl;
if (mapIframe && contact.mapsEmbedUrl) mapIframe.src = contact.mapsEmbedUrl;

// Render verified Google Maps reviews from shopConfig.js
const ratingEl = document.getElementById('google-rating-num');
const countEl = document.getElementById('google-rating-count');
const reviewsListEl = document.getElementById('google-reviews-list');
const gData = SHOP_BRAND.googleReviews;
if (gData && reviewsListEl) {
  if (ratingEl) ratingEl.textContent = gData.rating.toFixed(1);
  if (countEl) countEl.textContent = `Based on ${gData.totalCount} Google reviews`;
  reviewsListEl.innerHTML = '';
  gData.items.forEach((rev) => {
    const card = document.createElement('article');
    card.className = 'review-card';
    const stars = '★'.repeat(rev.rating) + '☆'.repeat(Math.max(0, 5 - rev.rating));
    card.innerHTML = `
      <div class="review-card-head">
        <div>
          <strong>${rev.author}</strong>
          <small>${rev.meta}</small>
        </div>
        <span class="review-stars" aria-label="${rev.rating} out of 5 stars">${stars}</span>
      </div>
      <p class="${rev.ratingOnly ? 'is-muted' : ''}">${rev.ratingOnly ? rev.text : `&ldquo;${rev.text}&rdquo;`}</p>
    `;
    reviewsListEl.appendChild(card);
  });
}

let activeCategory = 'all';
let searchQuery = '';

const offerGrid = document.getElementById('offer-grid');
const chipsEl = document.getElementById('filter-chips');
const gridEl = document.getElementById('catalogue-grid');
const emptyEl = document.getElementById('catalogue-empty');
const searchInput = document.getElementById('catalogue-search');

// Preview modal elements (simple photo view — no 3D, no ordering)
const modal = document.getElementById('preview-modal');
const pmImg = document.getElementById('pm-img');
const pmOrb = document.getElementById('pm-orb');
const pmTag = document.getElementById('pm-tag');
const pmTitle = document.getElementById('pm-title');
const pmDesc = document.getElementById('pm-desc');
const pmSizes = document.getElementById('pm-sizes');

function openPreview(product) {
  if (!modal || !product) return;
  pmTitle.textContent = product.name;
  pmTag.textContent = product.tag || 'In Store';
  pmDesc.innerHTML = product.placeholder
    ? `${product.name} — available at ${SHOP_BRAND.name} (${SHOP_BRAND.addressPlaceholder.replace(/Vaniyambadi/g, '<strong>Vaniyambadi</strong>')}). Ask at the counter for today's fresh batch and pricing.`
    : product.description;

  const sizes = product.options.map((o) => o.label).join(' • ');
  pmSizes.textContent = `Available options: ${sizes}`;

  if (product.imageUrl) {
    pmImg.src = product.imageUrl;
    pmImg.alt = product.name;
    pmImg.hidden = false;
    pmOrb.hidden = true;
  } else {
    pmImg.hidden = true;
    pmOrb.hidden = false;
    pmOrb.style.background = `radial-gradient(circle at 30% 28%, ${product.accentColor}, ${product.color})`;
  }

  modal.hidden = false;
  document.body.style.overflow = 'hidden';
}

function closePreview() {
  if (!modal || modal.hidden) return;
  modal.hidden = true;
  document.body.style.overflow = '';
}

document.getElementById('pm-close')?.addEventListener('click', closePreview);
document.getElementById('pm-backdrop')?.addEventListener('click', closePreview);
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closePreview();
});

function setCategory(catId, scrollToCatalogue = false) {
  activeCategory = CATEGORIES.some((c) => c.id === catId) ? catId : 'all';
  if (chipsEl) {
    chipsEl.querySelectorAll('.filter-chip').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.cat === activeCategory);
    });
  }
  renderCatalogue();
  if (scrollToCatalogue) {
    document.getElementById('catalogue')?.scrollIntoView({ behavior: 'smooth' });
  }
}

function renderOffers() {
  if (!offerGrid) return;
  offerGrid.innerHTML = '';
  OFFER_CARDS.forEach((card) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'offer-card';
    btn.innerHTML = `
      <div class="offer-media">
        <img src="${card.image}" alt="${card.title}" loading="lazy" />
      </div>
      <div class="offer-body">
        <h3>${card.title}</h3>
        <p>${card.text}</p>
      </div>
    `;
    btn.addEventListener('click', () => setCategory(card.id, true));
    offerGrid.appendChild(btn);
  });
}

function renderChips() {
  if (!chipsEl) return;
  chipsEl.innerHTML = '';
  CATEGORIES.forEach((cat) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.dataset.cat = cat.id;
    btn.className = `filter-chip${cat.id === activeCategory ? ' is-active' : ''}`;
    btn.textContent = cat.label;
    btn.addEventListener('click', () => setCategory(cat.id, false));
    chipsEl.appendChild(btn);
  });
}

function renderCatalogue() {
  if (!gridEl) return;
  const filtered = PRODUCTS.filter((p) => {
    const matchCat = activeCategory === 'all' || p.category === activeCategory;
    const matchSearch =
      !searchQuery ||
      p.name.toLowerCase().includes(searchQuery) ||
      (p.tag || '').toLowerCase().includes(searchQuery) ||
      (p.category || '').toLowerCase().includes(searchQuery);
    return matchCat && matchSearch;
  });

  gridEl.innerHTML = '';
  if (emptyEl) emptyEl.hidden = filtered.length > 0;

  filtered.forEach((product) => {
    const card = document.createElement('article');
    card.className = 'item-card';
    card.tabIndex = 0;
    card.setAttribute('role', 'button');
    card.setAttribute('aria-label', `View ${product.name}`);

    const media = document.createElement('div');
    media.className = 'item-media';
    if (product.imageUrl) {
      const img = document.createElement('img');
      img.src = product.imageUrl;
      img.alt = product.name;
      img.loading = 'lazy';
      media.appendChild(img);
    } else {
      media.style.background = `radial-gradient(circle at 50% 45%, ${product.accentColor}44, #28060b 90%)`;
      const orb = document.createElement('div');
      orb.className = 'item-orb';
      orb.style.background = `radial-gradient(circle at 30% 28%, ${product.accentColor}, ${product.color})`;
      media.appendChild(orb);
    }
    const tag = document.createElement('span');
    tag.className = 'item-tag';
    tag.textContent = product.tag || 'Counter';
    media.appendChild(tag);

    const body = document.createElement('div');
    body.className = 'item-body';
    const title = document.createElement('h3');
    title.textContent = product.name;
    const desc = document.createElement('p');
    desc.innerHTML = product.placeholder
      ? `Available in-store at our ${product.tag.toLowerCase()} in ${SHOP_BRAND.addressPlaceholder.replace(/Vaniyambadi/g, '<strong>Vaniyambadi</strong>')}.`
      : product.description;

    const footer = document.createElement('div');
    footer.className = 'item-footer';
    const sizes = document.createElement('span');
    sizes.className = 'item-sizes';
    sizes.textContent = product.options.map((o) => o.label).join(' • ');
    const viewBtn = document.createElement('span');
    viewBtn.className = 'item-view-btn';
    viewBtn.textContent = 'View';
    footer.append(sizes, viewBtn);

    body.append(title, desc, footer);
    card.append(media, body);

    const open = () => openPreview(product);
    card.addEventListener('click', open);
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        open();
      }
    });

    gridEl.appendChild(card);
  });
}

searchInput?.addEventListener('input', (e) => {
  searchQuery = e.target.value.trim().toLowerCase();
  renderCatalogue();
});

renderOffers();
renderChips();
renderCatalogue();
