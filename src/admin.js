import './styles/admin.css';
import {
  clearLocalOverrides,
  downloadSiteDataJson,
  loadActiveSiteData,
  loadPublishedSiteData,
  saveLocalOverrides,
} from './data/storeData.js';

let state = null;
let toastTimer = 0;

const statusEl = document.getElementById('save-status');
const toastEl = document.getElementById('admin-toast');

function showToast(msg) {
  if (!toastEl) return;
  toastEl.textContent = msg;
  toastEl.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    toastEl.hidden = true;
  }, 2600);
}

function setStatus(hasDraft, message) {
  if (!statusEl) return;
  statusEl.textContent = message || (hasDraft ? 'Unsaved / Local draft active' : 'Matches published data');
  statusEl.classList.toggle('is-draft', Boolean(hasDraft));
}

function bindTabs() {
  const btns = document.querySelectorAll('.tab-btn');
  const panels = document.querySelectorAll('[data-panel]');
  btns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.tab;
      btns.forEach((b) => b.classList.toggle('is-active', b === btn));
      panels.forEach((p) => {
        p.hidden = p.dataset.panel !== target;
      });
    });
  });
}

function val(id) {
  return document.getElementById(id)?.value ?? '';
}

function setVal(id, v) {
  const el = document.getElementById(id);
  if (el) el.value = v ?? '';
}

function fillContactAndHero() {
  setVal('f-brand-name', state.brand.name);
  setVal('f-brand-sub', state.brand.secondaryName);
  setVal('f-top-strip', state.brand.topStrip);
  setVal('f-hero-eyebrow', state.brand.heroEyebrow);
  setVal('f-hero-heading', state.brand.heroHeading);
  setVal('f-hero-lead', state.brand.heroLead);

  setVal('f-addr1', state.contact.addressLine1);
  setVal('f-addr2', state.contact.addressLine2);
  setVal('f-addr3', state.contact.addressLine3);
  setVal('f-phone', state.contact.phone);
  setVal('f-hours', state.contact.hours);
  setVal('f-hours-note', state.contact.hoursNote);
  setVal('f-maps-url', state.contact.mapsUrl);
  setVal('f-map-embed', state.contact.mapsEmbedUrl);

  setVal('f-rev-rating', state.googleReviews.rating);
  setVal('f-rev-count', state.googleReviews.totalCount);
}

function collectTopFields() {
  state.brand.name = val('f-brand-name').trim() || 'Cake Avenue Karuna Sweets';
  state.brand.secondaryName = val('f-brand-sub').trim();
  state.brand.topStrip = val('f-top-strip').trim();
  state.brand.heroEyebrow = val('f-hero-eyebrow').trim();
  state.brand.heroHeading = val('f-hero-heading').trim();
  state.brand.heroLead = val('f-hero-lead').trim();

  state.contact.addressLine1 = val('f-addr1').trim();
  state.contact.addressLine2 = val('f-addr2').trim();
  state.contact.addressLine3 = val('f-addr3').trim();
  state.contact.phone = val('f-phone').trim();
  state.contact.phoneHref = state.contact.phone
    ? `+91${state.contact.phone.replace(/\D/g, '').slice(-10)}`
    : '';
  state.contact.hours = val('f-hours').trim();
  state.contact.hoursNote = val('f-hours-note').trim();
  state.contact.mapsUrl = val('f-maps-url').trim();
  state.contact.reviewsUrl = state.contact.mapsUrl;
  state.contact.mapsEmbedUrl = val('f-map-embed').trim();

  const r = parseFloat(val('f-rev-rating'));
  const c = parseInt(val('f-rev-count'), 10);
  state.googleReviews.rating = Number.isFinite(r) ? Math.min(5, Math.max(0, r)) : 5.0;
  state.googleReviews.totalCount = Number.isFinite(c) ? Math.max(0, c) : state.googleReviews.items.length;
}

function renderGoodWords() {
  const list = document.getElementById('goodwords-list');
  if (!list) return;
  list.innerHTML = '';
  state.goodWords.forEach((card, idx) => {
    const el = document.createElement('div');
    el.className = 'edit-card';
    el.innerHTML = `
      <div class="edit-card-title" style="margin-bottom: 10px;">
        <strong>Card ${idx + 1}</strong>
      </div>
      <div class="form-grid">
        <div class="field full">
          <label>Title</label>
          <input type="text" data-gw-title="${idx}" value="${escapeAttr(card.title)}" />
        </div>
        <div class="field full">
          <label>Message</label>
          <textarea data-gw-text="${idx}">${escapeHtml(card.text)}</textarea>
        </div>
      </div>
    `;
    el.querySelector(`[data-gw-title="${idx}"]`).addEventListener('input', (e) => {
      state.goodWords[idx].title = e.target.value;
      setStatus(true, 'Unsaved changes');
    });
    el.querySelector(`[data-gw-text="${idx}"]`).addEventListener('input', (e) => {
      state.goodWords[idx].text = e.target.value;
      setStatus(true, 'Unsaved changes');
    });
    list.appendChild(el);
  });
}

function renderProducts() {
  const list = document.getElementById('products-list');
  if (!list) return;
  list.innerHTML = '';

  const catOptions = state.categories.filter((c) => c.id !== 'all');

  state.products.forEach((prod, idx) => {
    const el = document.createElement('div');
    el.className = 'edit-card';
    const sizesText = (prod.options || []).map((o) => o.label).join(', ');
    const imgHtml = prod.imageUrl
      ? `<img class="thumb-preview" src="${escapeAttr(prod.imageUrl)}" alt="" />`
      : `<span class="thumb-preview" style="display:inline-block;"></span>`;

    el.innerHTML = `
      <div class="edit-card-head">
        <div class="edit-card-title">
          ${imgHtml}
          <strong>${escapeHtml(prod.name)}</strong>
        </div>
        <button type="button" class="btn btn-danger" data-del-prod="${idx}">Delete</button>
      </div>
      <div class="form-grid">
        <div class="field">
          <label>Item Name</label>
          <input type="text" data-p="name" value="${escapeAttr(prod.name)}" />
        </div>
        <div class="field">
          <label>Category</label>
          <select data-p="category">
            ${catOptions
              .map(
                (c) =>
                  `<option value="${escapeAttr(c.id)}" ${c.id === prod.category ? 'selected' : ''}>${escapeHtml(c.label)}</option>`
              )
              .join('')}
          </select>
        </div>
        <div class="field">
          <label>Counter / Shelf Tag</label>
          <input type="text" data-p="tag" value="${escapeAttr(prod.tag || '')}" />
        </div>
        <div class="field">
          <label>Available Sizes (comma-separated)</label>
          <input type="text" data-p="sizes" value="${escapeAttr(sizesText)}" placeholder="250g, 500g, 1kg" />
        </div>
        <div class="field full">
          <label>Photo Path / URL (optional)</label>
          <input type="text" data-p="imageUrl" value="${escapeAttr(prod.imageUrl || '')}" placeholder="./assets/products/yellow-peda.jpg" />
          <small>Drop real photos in <code>public/assets/products/</code> and enter <code>./assets/products/filename.jpg</code>.</small>
        </div>
        <div class="field full">
          <label>Description</label>
          <textarea data-p="description">${escapeHtml(prod.description || '')}</textarea>
        </div>
      </div>
    `;

    el.querySelector('[data-del-prod]').addEventListener('click', () => {
      state.products.splice(idx, 1);
      renderProducts();
      setStatus(true, 'Item removed — click Save Preview');
    });

    el.querySelector('[data-p="name"]').addEventListener('input', (e) => {
      prod.name = e.target.value;
      el.querySelector('.edit-card-title strong').textContent = e.target.value || 'Untitled';
      setStatus(true, 'Unsaved changes');
    });
    el.querySelector('[data-p="category"]').addEventListener('change', (e) => {
      prod.category = e.target.value;
      setStatus(true, 'Unsaved changes');
    });
    el.querySelector('[data-p="tag"]').addEventListener('input', (e) => {
      prod.tag = e.target.value;
      setStatus(true, 'Unsaved changes');
    });
    el.querySelector('[data-p="sizes"]').addEventListener('input', (e) => {
      const labels = e.target.value
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      prod.options = labels.length
        ? labels.map((label) => ({
            id: label.toLowerCase().replace(/\s+/g, '-'),
            label,
            price: null,
          }))
        : [{ id: 'pack', label: '1 Pack', price: null }];
      setStatus(true, 'Unsaved changes');
    });
    el.querySelector('[data-p="imageUrl"]').addEventListener('input', (e) => {
      prod.imageUrl = e.target.value.trim() || null;
      const thumb = el.querySelector('.thumb-preview');
      if (thumb && thumb.tagName === 'IMG' && prod.imageUrl) {
        thumb.src = prod.imageUrl;
      }
      setStatus(true, 'Unsaved changes');
    });
    el.querySelector('[data-p="description"]').addEventListener('input', (e) => {
      prod.description = e.target.value;
      prod.placeholder = false;
      setStatus(true, 'Unsaved changes');
    });

    list.appendChild(el);
  });
}

function renderReviews() {
  const list = document.getElementById('reviews-list');
  if (!list) return;
  list.innerHTML = '';

  state.googleReviews.items.forEach((rev, idx) => {
    const el = document.createElement('div');
    el.className = 'edit-card';
    el.innerHTML = `
      <div class="edit-card-head">
        <strong>${escapeHtml(rev.author || 'Reviewer')}</strong>
        <button type="button" class="btn btn-danger" data-del-rev="${idx}">Delete</button>
      </div>
      <div class="form-grid">
        <div class="field">
          <label>Reviewer Name</label>
          <input type="text" data-r="author" value="${escapeAttr(rev.author || '')}" />
        </div>
        <div class="field">
          <label>Stars (1–5)</label>
          <input type="number" min="1" max="5" step="1" data-r="rating" value="${escapeAttr(String(rev.rating ?? 5))}" />
        </div>
        <div class="field full">
          <label>Reviewer Info / Badge</label>
          <input type="text" data-r="meta" value="${escapeAttr(rev.meta || 'Google Maps')}" />
        </div>
        <div class="field full">
          <label>Review Text</label>
          <textarea data-r="text">${escapeHtml(rev.text || '')}</textarea>
        </div>
      </div>
    `;

    el.querySelector('[data-del-rev]').addEventListener('click', () => {
      state.googleReviews.items.splice(idx, 1);
      renderReviews();
      setStatus(true, 'Review removed — click Save Preview');
    });
    el.querySelector('[data-r="author"]').addEventListener('input', (e) => {
      rev.author = e.target.value;
      el.querySelector('.edit-card-head strong').textContent = e.target.value || 'Reviewer';
      setStatus(true, 'Unsaved changes');
    });
    el.querySelector('[data-r="rating"]').addEventListener('input', (e) => {
      const n = parseInt(e.target.value, 10);
      rev.rating = Number.isFinite(n) ? Math.min(5, Math.max(1, n)) : 5;
      setStatus(true, 'Unsaved changes');
    });
    el.querySelector('[data-r="meta"]').addEventListener('input', (e) => {
      rev.meta = e.target.value;
      setStatus(true, 'Unsaved changes');
    });
    el.querySelector('[data-r="text"]').addEventListener('input', (e) => {
      rev.text = e.target.value;
      rev.ratingOnly = false;
      setStatus(true, 'Unsaved changes');
    });

    list.appendChild(el);
  });
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeAttr(str) {
  return escapeHtml(str).replace(/"/g, '&quot;');
}

function handleSave() {
  collectTopFields();
  saveLocalOverrides(state);
  setStatus(true, 'Preview saved in this browser');
  showToast('Saved! Open "View Website" to preview your changes.');
}

async function init() {
  bindTabs();
  const loaded = await loadActiveSiteData();
  state = loaded.data;
  setStatus(loaded.hasLocalOverrides, loaded.hasLocalOverrides ? 'Local draft active' : 'Matches published data');

  fillContactAndHero();
  renderGoodWords();
  renderProducts();
  renderReviews();

  document.querySelectorAll('input, textarea, select').forEach((el) => {
    if (el.id?.startsWith('f-')) {
      el.addEventListener('input', () => setStatus(true, 'Unsaved changes'));
    }
  });

  document.getElementById('btn-save-top')?.addEventListener('click', handleSave);
  document.querySelectorAll('[data-save]').forEach((btn) => btn.addEventListener('click', handleSave));

  document.getElementById('btn-add-product')?.addEventListener('click', () => {
    state.products.push({
      id: `item-${Date.now()}`,
      name: 'New Item',
      category: 'sweets',
      zone: 'counter-main',
      color: '#e6a519',
      accentColor: '#f8cb53',
      modelType: 'peda',
      glbUrl: null,
      imageUrl: null,
      description: 'Update description for this item.',
      options: [
        { id: '250g', label: '250g', price: null },
        { id: '500g', label: '500g', price: null },
        { id: '1kg', label: '1kg', price: null },
      ],
      featured: false,
      placeholder: false,
      tag: 'Glass Counter',
    });
    renderProducts();
    setStatus(true, 'New item added — click Save Preview');
    showToast('Added new item at the bottom of the list');
  });

  document.getElementById('btn-add-review')?.addEventListener('click', () => {
    state.googleReviews.items.push({
      author: 'Customer Name',
      meta: 'Google Maps',
      rating: 5,
      text: 'Paste the real Google review text here.',
      ratingOnly: false,
    });
    renderReviews();
    setStatus(true, 'New review added — click Save Preview');
  });

  document.getElementById('btn-download-json')?.addEventListener('click', () => {
    collectTopFields();
    downloadSiteDataJson(state);
    showToast('Downloaded site-data.json');
  });

  document.getElementById('btn-copy-json')?.addEventListener('click', async () => {
    collectTopFields();
    try {
      await navigator.clipboard.writeText(JSON.stringify(state, null, 2));
      showToast('Copied site-data.json to clipboard');
    } catch {
      showToast('Could not access clipboard — use Download JSON instead.');
    }
  });

  document.getElementById('input-import-json')?.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      state = { ...state, ...parsed };
      saveLocalOverrides(state);
      fillContactAndHero();
      renderGoodWords();
      renderProducts();
      renderReviews();
      setStatus(true, 'Imported JSON backup');
      showToast('Imported JSON backup and saved preview!');
    } catch {
      showToast('Invalid JSON file. Please choose a valid site-data.json.');
    }
    e.target.value = '';
  });

  document.getElementById('btn-reset-defaults')?.addEventListener('click', async () => {
    clearLocalOverrides();
    state = await loadPublishedSiteData();
    fillContactAndHero();
    renderGoodWords();
    renderProducts();
    renderReviews();
    setStatus(false, 'Reset to published site data');
    showToast('Local draft cleared — showing published data.');
  });
}

init();
