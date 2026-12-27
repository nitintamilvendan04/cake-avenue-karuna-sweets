import { CATEGORIES, PRODUCTS, formatOptionPrice } from '../data/products.js';
import { SHOP_BRAND } from '../data/shopConfig.js';
import { cartStore } from '../state/cartStore.js';

/**
 * Page Three — Traditional Product Catalogue view with live search,
 * category filter pills, weight selectors, 3D modal inspection trigger,
 * and direct Add to Cart.
 */
export class CatalogueView {
  constructor({ onInspectProduct, onAdded } = {}) {
    this.onInspectProduct = onInspectProduct;
    this.onAdded = onAdded;

    this.chipsEl = document.getElementById('category-chips');
    this.gridEl = document.getElementById('catalogue-grid');
    this.emptyEl = document.getElementById('catalogue-empty');
    this.searchEl = document.getElementById('catalogue-search');

    this.activeCategory = 'all';
    this.query = '';
    this.selectedOptionMap = new Map();

    PRODUCTS.forEach((p) => this.selectedOptionMap.set(p.id, p.options[0]));

    this.renderChips();
    this.renderGrid();

    this.searchEl?.addEventListener('input', (e) => {
      this.query = e.target.value.trim().toLowerCase();
      this.renderGrid();
    });
  }

  setCategory(categoryId = 'all') {
    this.activeCategory = CATEGORIES.some((c) => c.id === categoryId) ? categoryId : 'all';
    if (this.chipsEl) {
      this.chipsEl.querySelectorAll('.cat-chip').forEach((b) => {
        b.classList.toggle('is-active', b.dataset.categoryId === this.activeCategory);
      });
    }
    this.renderGrid();
  }

  focusSearch() {
    if (!this.searchEl) return;
    window.setTimeout(() => {
      this.searchEl.focus({ preventScroll: true });
      this.searchEl.select?.();
    }, 120);
  }

  renderChips() {
    if (!this.chipsEl) return;
    this.chipsEl.innerHTML = '';
    CATEGORIES.forEach((cat) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.dataset.categoryId = cat.id;
      btn.className = `cat-chip${cat.id === this.activeCategory ? ' is-active' : ''}`;
      btn.textContent = cat.label;
      btn.addEventListener('click', () => {
        this.setCategory(cat.id);
      });
      this.chipsEl.appendChild(btn);
    });
  }

  renderGrid() {
    if (!this.gridEl) return;
    const filtered = PRODUCTS.filter((p) => {
      const matchCat = this.activeCategory === 'all' || p.category === this.activeCategory;
      const matchQ =
        !this.query ||
        p.name.toLowerCase().includes(this.query) ||
        p.description.toLowerCase().includes(this.query) ||
        p.tag.toLowerCase().includes(this.query);
      return matchCat && matchQ;
    });

    this.gridEl.innerHTML = '';
    if (this.emptyEl) this.emptyEl.hidden = filtered.length > 0;

    filtered.forEach((product) => {
      const selectedOpt = this.selectedOptionMap.get(product.id) || product.options[0];
      const card = document.createElement('article');
      card.className = 'product-card';

      const visual = document.createElement('div');
      visual.className = 'pc-visual';
      visual.title = 'Click to inspect in 3D';
      if (product.imageUrl) {
        const img = document.createElement('img');
        img.src = product.imageUrl;
        img.alt = product.name;
        visual.appendChild(img);
      } else {
        const orb = document.createElement('div');
        orb.className = 'pc-orb';
        orb.style.background = `radial-gradient(circle at 30% 28%, ${product.accentColor}, ${product.color})`;
        visual.appendChild(orb);
      }
      const tag = document.createElement('span');
      tag.className = 'pc-tag';
      tag.textContent = product.tag;
      const hint = document.createElement('span');
      hint.className = 'pc-inspect-hint';
      hint.textContent = '360° Preview';
      visual.append(tag, hint);
      visual.addEventListener('click', () => this.onInspectProduct?.(product));

      const body = document.createElement('div');
      body.className = 'pc-body';

      const title = document.createElement('h3');
      title.textContent = product.name;

      const desc = document.createElement('p');
      desc.textContent = product.description;

      const weights = document.createElement('div');
      weights.className = 'pc-weights';

      const footer = document.createElement('div');
      footer.className = 'pc-footer';
      const priceEl = document.createElement('strong');
      priceEl.className = 'pc-price';
      priceEl.textContent = formatOptionPrice(selectedOpt.price, SHOP_BRAND.currencySymbol);

      product.options.forEach((opt) => {
        const wBtn = document.createElement('button');
        wBtn.type = 'button';
        wBtn.className = `pc-weight-btn${opt.id === selectedOpt.id ? ' is-active' : ''}`;
        wBtn.textContent = opt.label;
        wBtn.addEventListener('click', () => {
          this.selectedOptionMap.set(product.id, opt);
          weights.querySelectorAll('.pc-weight-btn').forEach((b) => b.classList.remove('is-active'));
          wBtn.classList.add('is-active');
          priceEl.textContent = formatOptionPrice(opt.price, SHOP_BRAND.currencySymbol);
        });
        weights.appendChild(wBtn);
      });

      const addBtn = document.createElement('button');
      addBtn.type = 'button';
      addBtn.className = 'pc-add-btn';
      addBtn.textContent = 'Add to Cart';
      addBtn.addEventListener('click', () => {
        const currentOpt = this.selectedOptionMap.get(product.id) || product.options[0];
        cartStore.addItem(product, currentOpt, 1);
        this.onAdded?.(`${product.name} (${currentOpt.label}) added to your box`);
      });

      footer.append(priceEl, addBtn);
      body.append(title, desc, weights, footer);
      card.append(visual, body);
      this.gridEl.appendChild(card);
    });
  }
}
