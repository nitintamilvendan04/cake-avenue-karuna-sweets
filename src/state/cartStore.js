import { SHOP_BRAND } from '../data/shopConfig.js';
import { formatOptionPrice } from '../data/products.js';

const STORAGE_KEY = 'karuna_sweets_cart_v1';

class CartStore {
  constructor() {
    this.items = this.load();
    this.listeners = new Set();
  }

  load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.items));
    } catch {
      // Storage unavailable (private mode, etc.)
    }
  }

  subscribe(fn) {
    this.listeners.add(fn);
    fn(this.getSnapshot());
    return () => this.listeners.delete(fn);
  }

  emit() {
    this.save();
    const snap = this.getSnapshot();
    this.listeners.forEach((fn) => fn(snap));
  }

  addItem(product, option, quantity = 1) {
    const qty = Math.max(1, Number(quantity) || 1);
    const key = `${product.id}__${option.id}`;
    const existing = this.items.find((entry) => entry.key === key);

    if (existing) {
      existing.quantity += qty;
    } else {
      this.items.push({
        key,
        productId: product.id,
        name: product.name,
        tag: product.tag,
        optionId: option.id,
        optionLabel: option.label,
        unitPrice: typeof option.price === 'number' ? option.price : null,
        color: product.color,
        imageUrl: product.imageUrl || null,
        quantity: qty,
      });
    }
    this.emit();
  }

  updateQuantity(key, delta) {
    const entry = this.items.find((item) => item.key === key);
    if (!entry) return;
    entry.quantity += delta;
    if (entry.quantity <= 0) {
      this.items = this.items.filter((item) => item.key !== key);
    }
    this.emit();
  }

  removeItem(key) {
    this.items = this.items.filter((item) => item.key !== key);
    this.emit();
  }

  clear() {
    this.items = [];
    this.emit();
  }

  getSnapshot() {
    let totalCount = 0;
    let pricedSubtotal = 0;
    let hasTbdItems = false;

    for (const item of this.items) {
      totalCount += item.quantity;
      if (typeof item.unitPrice === 'number' && Number.isFinite(item.unitPrice)) {
        pricedSubtotal += item.unitPrice * item.quantity;
      } else {
        hasTbdItems = true;
      }
    }

    return {
      items: [...this.items],
      totalCount,
      pricedSubtotal,
      hasTbdItems,
    };
  }

  buildWhatsAppMessage({ customerName = '', customerPhone = '', notes = '' } = {}) {
    const snap = this.getSnapshot();
    const lines = [
      `Hello *${SHOP_BRAND.name} / ${SHOP_BRAND.secondaryName}*!`,
      'I would like to place the following order:',
      '',
    ];

    snap.items.forEach((item, idx) => {
      const priceStr =
        typeof item.unitPrice === 'number'
          ? formatOptionPrice(item.unitPrice * item.quantity, SHOP_BRAND.currencySymbol)
          : 'Price TBD';
      lines.push(`${idx + 1}. *${item.name}* (${item.optionLabel}) × ${item.quantity} — ${priceStr}`);
    });

    lines.push('');
    if (snap.hasTbdItems && snap.pricedSubtotal === 0) {
      lines.push('*Total:* To be confirmed (placeholder prices)');
    } else if (snap.hasTbdItems) {
      lines.push(
        `*Priced Subtotal:* ${formatOptionPrice(snap.pricedSubtotal, SHOP_BRAND.currencySymbol)} + TBD items`
      );
    } else {
      lines.push(`*Total:* ${formatOptionPrice(snap.pricedSubtotal, SHOP_BRAND.currencySymbol)}`);
    }

    if (customerName.trim()) lines.push(`*Name:* ${customerName.trim()}`);
    if (customerPhone.trim()) lines.push(`*Phone:* ${customerPhone.trim()}`);
    if (notes.trim()) lines.push(`*Notes:* ${notes.trim()}`);

    return lines.join('\n');
  }
}

export const cartStore = new CartStore();
