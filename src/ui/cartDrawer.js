import { cartStore } from '../state/cartStore.js';
import { formatOptionPrice } from '../data/products.js';
import { SHOP_BRAND } from '../data/shopConfig.js';

/**
 * Slide-over shopping cart drawer with automatic price totals (TBD-safe)
 * and WhatsApp order message composer.
 */
export class CartDrawer {
  constructor({ onOpenChange, onToast } = {}) {
    this.onOpenChange = onOpenChange;
    this.onToast = onToast;

    this.drawer = document.getElementById('cart-drawer');
    this.badge = document.getElementById('cart-badge');
    this.countEl = document.getElementById('cart-item-count');
    this.itemsEl = document.getElementById('cart-items');
    this.subtotalEl = document.getElementById('cart-subtotal');
    this.tbdNote = document.getElementById('cart-tbd-note');
    this.footer = document.getElementById('cart-footer');
    this.waFeedback = document.getElementById('wa-feedback');

    this.nameInput = document.getElementById('checkout-name');
    this.phoneInput = document.getElementById('checkout-phone');
    this.notesInput = document.getElementById('checkout-notes');

    this.bindEvents();
    cartStore.subscribe((snap) => this.render(snap));
  }

  bindEvents() {
    document.getElementById('cart-toggle-btn')?.addEventListener('click', () => this.open());
    document.getElementById('cart-close')?.addEventListener('click', () => this.close());
    document.getElementById('cart-backdrop')?.addEventListener('click', () => this.close());

    document.getElementById('btn-clear-cart')?.addEventListener('click', () => {
      cartStore.clear();
      this.waFeedback.hidden = true;
      this.onToast?.('Cart cleared');
    });

    document.getElementById('btn-whatsapp-order')?.addEventListener('click', () => {
      this.handleWhatsAppOrder();
    });
  }

  open() {
    if (!this.drawer) return;
    this.drawer.hidden = false;
    this.onOpenChange?.(true);
  }

  close() {
    if (!this.drawer || this.drawer.hidden) return;
    this.drawer.hidden = true;
    this.onOpenChange?.(false);
  }

  render(snap) {
    if (this.badge) this.badge.textContent = String(snap.totalCount);
    if (this.countEl) {
      this.countEl.textContent = `${snap.totalCount} ${snap.totalCount === 1 ? 'item' : 'items'} selected`;
    }

    if (!this.itemsEl) return;
    this.itemsEl.innerHTML = '';

    if (snap.items.length === 0) {
      this.itemsEl.innerHTML = `
        <div class="cart-empty">
          <p>Your sweet box is empty.</p>
          <small>Click any sweet tray, shelf item, cake, or drink to add it here.</small>
        </div>
      `;
      if (this.footer) this.footer.hidden = true;
      return;
    }

    if (this.footer) this.footer.hidden = false;

    snap.items.forEach((item) => {
      const row = document.createElement('div');
      row.className = 'cart-item';

      const swatch = document.createElement('div');
      swatch.className = 'cart-swatch';
      swatch.style.background = `radial-gradient(circle at 30% 30%, #fff4dc, ${item.color})`;

      const info = document.createElement('div');
      info.className = 'cart-item-info';
      const linePrice =
        typeof item.unitPrice === 'number'
          ? formatOptionPrice(item.unitPrice * item.quantity, SHOP_BRAND.currencySymbol)
          : 'Price TBD';
      info.innerHTML = `
        <strong>${item.name}</strong>
        <span class="cart-item-meta">${item.optionLabel} • ${linePrice}</span>
      `;

      const actions = document.createElement('div');
      actions.className = 'cart-item-actions';

      const qty = document.createElement('div');
      qty.className = 'cart-mini-qty';
      const minus = document.createElement('button');
      minus.type = 'button';
      minus.textContent = '−';
      minus.addEventListener('click', () => cartStore.updateQuantity(item.key, -1));
      const val = document.createElement('span');
      val.textContent = String(item.quantity);
      const plus = document.createElement('button');
      plus.type = 'button';
      plus.textContent = '+';
      plus.addEventListener('click', () => cartStore.updateQuantity(item.key, 1));
      qty.append(minus, val, plus);

      const rem = document.createElement('button');
      rem.type = 'button';
      rem.className = 'cart-remove-btn';
      rem.textContent = 'Remove';
      rem.addEventListener('click', () => cartStore.removeItem(item.key));

      actions.append(qty, rem);
      row.append(swatch, info, actions);
      this.itemsEl.appendChild(row);
    });

    if (this.subtotalEl) {
      if (snap.hasTbdItems && snap.pricedSubtotal === 0) {
        this.subtotalEl.textContent = 'Price TBD';
      } else if (snap.hasTbdItems) {
        this.subtotalEl.textContent = `${formatOptionPrice(snap.pricedSubtotal, SHOP_BRAND.currencySymbol)} + TBD`;
      } else {
        this.subtotalEl.textContent = formatOptionPrice(snap.pricedSubtotal, SHOP_BRAND.currencySymbol);
      }
    }
    if (this.tbdNote) this.tbdNote.hidden = !snap.hasTbdItems;
  }

  async handleWhatsAppOrder() {
    const snap = cartStore.getSnapshot();
    if (snap.items.length === 0) return;

    const msg = cartStore.buildWhatsAppMessage({
      customerName: this.nameInput?.value || '',
      customerPhone: this.phoneInput?.value || '',
      notes: this.notesInput?.value || '',
    });

    const cleanNumber = (SHOP_BRAND.whatsappNumber || '').replace(/\D/g, '');
    if (cleanNumber.length >= 10) {
      const url = `https://wa.me/${cleanNumber}?text=${encodeURIComponent(msg)}`;
      window.open(url, '_blank', 'noopener,noreferrer');
      this.waFeedback.hidden = false;
      this.waFeedback.textContent = 'Opening WhatsApp with your complete order message.';
      return;
    }

    // If owner hasn't supplied their WhatsApp number yet, copy the prepared order message cleanly
    try {
      await navigator.clipboard.writeText(msg);
      this.waFeedback.hidden = false;
      this.waFeedback.textContent =
        'Order message copied! Add your business WhatsApp number in src/data/shopConfig.js to launch WhatsApp directly.';
      this.onToast?.('WhatsApp order message copied to clipboard');
    } catch {
      this.waFeedback.hidden = false;
      this.waFeedback.textContent =
        'Set SHOP_BRAND.whatsappNumber in src/data/shopConfig.js to open WhatsApp directly. Message prepared below: ' +
        msg.replace(/\n/g, ' | ');
    }
  }
}
