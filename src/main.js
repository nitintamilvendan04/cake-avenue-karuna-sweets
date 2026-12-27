import './styles/simple.css';
import { initLogoEyes } from './landing/logoEyes.js';
import { cloneDefaults, loadActiveSiteData } from './data/storeData.js';

let siteData = cloneDefaults();
let activeCategory = 'all';
let searchQuery = '';

const offerGrid = document.getElementById('offer-grid');
const goodWordsGrid = document.getElementById('goodwords-grid');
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

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function boldVaniyambadi(str) {
  return escapeHtml(str).replace(/Vaniyambadi/g, '<strong>Vaniyambadi</strong>');
}

function applyBrandAndContact() {
  const { brand, contact, googleReviews } = siteData;

  document.title = `${brand.name} — Vaniyambadi`;

  const topStrip = document.getElementById('top-strip');
  if (topStrip && brand.topStrip) topStrip.innerHTML = boldVaniyambadi(brand.topStrip);

  const headerStrong = document.getElementById('header-brand-name');
  const headerSub = document.getElementById('header-brand-sub');
  if (headerStrong) headerStrong.textContent = brand.name.replace(/ Karuna Sweets$/i, '').trim() || brand.name;
  if (headerSub) headerSub.textContent = /Karuna Sweets/i.test(brand.name) ? 'Karuna Sweets' : brand.secondaryName || '';

  const eyebrow = document.getElementById('hero-eyebrow');
  if (eyebrow && brand.heroEyebrow) eyebrow.innerHTML = boldVaniyambadi(brand.heroEyebrow);

  const heading = document.getElementById('hero-heading');
  if (heading && brand.heroHeading) {
    if (brand.heroHeading.startsWith('Welcome to ')) {
      heading.innerHTML = `Welcome to <span>${escapeHtml(brand.heroHeading.slice(11))}</span>`;
    } else {
      heading.textContent = brand.heroHeading;
    }
  }

  const lead = document.getElementById('hero-lead');
  if (lead && brand.heroLead) lead.innerHTML = boldVaniyambadi(brand.heroLead);

  const addrEl = document.getElementById('contact-address');
  const visitAddrEl = document.getElementById('visit-address');
  const visitPhoneEl = document.getElementById('visit-phone');
  const visitHoursEl = document.getElementById('visit-hours');
  const phoneEl = document.getElementById('contact-phone');
  const hoursEl = document.getElementById('contact-hours');
  const hoursNoteEl = document.getElementById('contact-hours-note');
  const mapsLink = document.getElementById('contact-maps-link');
  const reviewsLink = document.getElementById('google-reviews-link');
  const directionsBtn = document.getElementById('google-directions-link');
  const mapIframe = document.getElementById('google-map-iframe');

  const fullAddr = [contact.addressLine1, contact.addressLine2, contact.addressLine3].filter(Boolean).join(', ');
  if (addrEl && fullAddr) addrEl.innerHTML = boldVaniyambadi(fullAddr);
  if (visitAddrEl && fullAddr) visitAddrEl.innerHTML = boldVaniyambadi(fullAddr);

  if (phoneEl) {
    if (contact.phone) {
      phoneEl.textContent = contact.phone;
      phoneEl.href = `tel:${contact.phoneHref || contact.phone.replace(/[^\d+]/g, '')}`;
    } else {
      phoneEl.textContent = 'Phone number coming soon — visit our counter';
      phoneEl.removeAttribute('href');
    }
  }
  if (visitPhoneEl && contact.phone) {
    visitPhoneEl.textContent = contact.phone;
    visitPhoneEl.href = `tel:${contact.phoneHref || contact.phone.replace(/[^\d+]/g, '')}`;
  }
  if (hoursEl) hoursEl.textContent = contact.hours || 'Opening hours will be updated soon';
  if (visitHoursEl && contact.hours) visitHoursEl.textContent = contact.hours.replace(/\*$/, '');

  if (hoursNoteEl) {
    if (contact.hoursNote) {
      hoursNoteEl.textContent = contact.hoursNote;
      hoursNoteEl.hidden = false;
    } else {
      hoursNoteEl.hidden = true;
    }
  }
  if (mapsLink && contact.mapsUrl) mapsLink.href = contact.mapsUrl;
  if (directionsBtn && contact.mapsUrl) directionsBtn.href = contact.mapsUrl;
  if (reviewsLink && (contact.reviewsUrl || contact.mapsUrl)) {
    reviewsLink.href = contact.reviewsUrl || contact.mapsUrl;
  }
  if (mapIframe && contact.mapsEmbedUrl) mapIframe.src = contact.mapsEmbedUrl;

  // Google Reviews
  const ratingEl = document.getElementById('google-rating-num');
  const countEl = document.getElementById('google-rating-count');
  const reviewsListEl = document.getElementById('google-reviews-list');
  if (googleReviews && reviewsListEl) {
    if (ratingEl) ratingEl.textContent = Number(googleReviews.rating || 0).toFixed(1);
    if (countEl) countEl.textContent = `Based on ${googleReviews.totalCount ?? googleReviews.items.length} Google reviews`;
    reviewsListEl.innerHTML = '';
    googleReviews.items.forEach((rev) => {
      const card = document.createElement('article');
      card.className = 'review-card';
      const r = Math.min(5, Math.max(1, parseInt(rev.rating, 10) || 5));
      const stars = '★'.repeat(r) + '☆'.repeat(5 - r);
      card.innerHTML = `
        <div class="review-card-head">
          <div>
            <strong>${escapeHtml(rev.author || 'Customer')}</strong>
            <small>${escapeHtml(rev.meta || 'Google Maps')}</small>
          </div>
          <span class="review-stars" aria-label="${r} out of 5 stars">${stars}</span>
        </div>
        <p class="${rev.ratingOnly ? 'is-muted' : ''}">${rev.ratingOnly ? escapeHtml(rev.text) : `&ldquo;${escapeHtml(rev.text)}&rdquo;`}</p>
      `;
      reviewsListEl.appendChild(card);
    });
  }
}

function renderGoodWords() {
  if (!goodWordsGrid) return;
  goodWordsGrid.innerHTML = '';
  siteData.goodWords.forEach((item) => {
    const card = document.createElement('article');
    card.className = 'quote-card';
    card.innerHTML = `
      <span class="quote-accent" aria-hidden="true">&ldquo;</span>
      <h3>${escapeHtml(item.title)}</h3>
      <p>${boldVaniyambadi(item.text)}</p>
    `;
    goodWordsGrid.appendChild(card);
  });
}

function openPreview(product) {
  if (!modal || !product) return;
  pmTitle.textContent = product.name;
  pmTag.textContent = product.tag || 'In Store';
  pmDesc.innerHTML = product.placeholder
    ? `${escapeHtml(product.name)} — available at ${escapeHtml(siteData.brand.name)} (${boldVaniyambadi(siteData.contact.addressLine2 || 'Bus Stand, Vaniyambadi')}). Ask at the counter for today's fresh batch and pricing.`
    : boldVaniyambadi(product.description || '');

  const sizes = (product.options || []).map((o) => o.label).join(' • ');
  pmSizes.textContent = `Available options: ${sizes}`;

  if (product.imageUrl) {
    pmImg.src = product.imageUrl;
    pmImg.alt = product.name;
    pmImg.hidden = false;
    pmOrb.hidden = true;
  } else {
    pmImg.hidden = true;
    pmOrb.hidden = false;
    pmOrb.style.background = `radial-gradient(circle at 30% 28%, ${product.accentColor || '#f8cb53'}, ${product.color || '#e6a519'})`;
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
  activeCategory = siteData.categories.some((c) => c.id === catId) ? catId : 'all';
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
  siteData.offerCards.forEach((card) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'offer-card';
    btn.innerHTML = `
      <div class="offer-media">
        <img src="${escapeHtml(card.image)}" alt="${escapeHtml(card.title)}" loading="lazy" />
      </div>
      <div class="offer-body">
        <h3>${escapeHtml(card.title)}</h3>
        <p>${boldVaniyambadi(card.text)}</p>
      </div>
    `;
    btn.addEventListener('click', () => setCategory(card.id, true));
    offerGrid.appendChild(btn);
  });
}

function renderChips() {
  if (!chipsEl) return;
  chipsEl.innerHTML = '';
  siteData.categories.forEach((cat) => {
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
  const filtered = siteData.products.filter((p) => {
    const matchCat = activeCategory === 'all' || p.category === activeCategory;
    const matchSearch =
      !searchQuery ||
      (p.name || '').toLowerCase().includes(searchQuery) ||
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
      media.style.background = `radial-gradient(circle at 50% 45%, ${(product.accentColor || '#f8cb53')}44, #28060b 90%)`;
      const orb = document.createElement('div');
      orb.className = 'item-orb';
      orb.style.background = `radial-gradient(circle at 30% 28%, ${product.accentColor || '#f8cb53'}, ${product.color || '#e6a519'})`;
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
      ? `Available in-store at our ${escapeHtml((product.tag || 'counter').toLowerCase())} in ${boldVaniyambadi(siteData.contact.addressLine2 || 'Bus Stand, Vaniyambadi')}.`
      : boldVaniyambadi(product.description || '');

    const footer = document.createElement('div');
    footer.className = 'item-footer';
    const sizes = document.createElement('span');
    sizes.className = 'item-sizes';
    sizes.textContent = (product.options || []).map((o) => o.label).join(' • ');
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

function renderAll() {
  applyBrandAndContact();
  renderOffers();
  renderGoodWords();
  renderChips();
  renderCatalogue();
}

// Immediate render with defaults, then hydrate published/local admin overrides
initLogoEyes();
renderAll();
loadActiveSiteData().then(({ data }) => {
  siteData = data;
  renderAll();
});
