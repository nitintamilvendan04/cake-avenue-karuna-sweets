import * as THREE from 'three';
import gsap from 'gsap';
import { createSweetMesh, loadOptionalGlb } from '../shop3d/sweetModels.js';
import { formatOptionPrice } from '../data/products.js';
import { SHOP_BRAND } from '../data/shopConfig.js';
import { cartStore } from '../state/cartStore.js';
import { isWebGLAvailable } from '../utils/webgl.js';

/**
 * Floating product inspection modal with:
 * - Interactive 360° drag-to-rotate & zoomable 3D model preview (supports GLB override)
 * - Automatic image fallback if product.imageUrl is supplied
 * - Weight/option selector with placeholder-safe pricing
 * - Quantity stepper & Add to Cart integration
 */
export class ProductPanel {
  constructor({ onOpenChange, onAdded } = {}) {
    this.onOpenChange = onOpenChange;
    this.onAdded = onAdded;

    this.modal = document.getElementById('product-modal');
    this.card = document.getElementById('pm-card');
    this.canvas = document.getElementById('pm-canvas');
    this.imageEl = document.getElementById('pm-image');
    this.titleEl = document.getElementById('pm-title');
    this.descEl = document.getElementById('pm-description');
    this.tagEl = document.getElementById('pm-tag');
    this.placeholderPill = document.getElementById('pm-placeholder-pill');
    this.weightsEl = document.getElementById('pm-weights');
    this.priceEl = document.getElementById('pm-price');
    this.qtyEl = document.getElementById('pm-qty-value');

    this.currentProduct = null;
    this.selectedOption = null;
    this.quantity = 1;

    // 360 preview renderer state
    this.previewReady = false;
    this.previewActive = false;
    this.previewModel = null;
    this.rotX = 0.25;
    this.rotY = 0;
    this.zoomDist = 1.65;
    this.isDragging = false;
    this.lastPt = { x: 0, y: 0 };
    this.rafId = 0;

    this.bindEvents();
  }

  initPreviewRenderer() {
    if (this.previewReady || !this.canvas || !isWebGLAvailable()) return;
    this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: true, alpha: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.25;

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(40, 1, 0.1, 20);
    this.camera.position.set(0, 0.2, this.zoomDist);

    const amb = new THREE.AmbientLight(0xffe9c7, 0.9);
    const key = new THREE.DirectionalLight(0xffe1a1, 2.3);
    key.position.set(2.5, 3.2, 3.5);
    const rim = new THREE.PointLight(0xff8e63, 7, 12);
    rim.position.set(-2.5, 1, -1.5);
    this.scene.add(amb, key, rim);

    // Pedestal ring
    const plate = new THREE.Mesh(
      new THREE.CylinderGeometry(0.42, 0.48, 0.04, 32),
      new THREE.MeshStandardMaterial({ color: 0x4e141c, metalness: 0.5, roughness: 0.35 })
    );
    plate.position.y = -0.34;
    const plateRim = new THREE.Mesh(
      new THREE.TorusGeometry(0.42, 0.012, 8, 36),
      new THREE.MeshStandardMaterial({ color: 0xf1cc6f, metalness: 0.85, roughness: 0.2 })
    );
    plateRim.rotation.x = Math.PI / 2;
    plateRim.position.y = -0.32;
    this.scene.add(plate, plateRim);

    this.pivot = new THREE.Group();
    this.scene.add(this.pivot);
    this.previewReady = true;
    this.resizePreview();
  }

  resizePreview() {
    if (!this.previewReady || !this.canvas) return;
    const rect = this.canvas.parentElement.getBoundingClientRect();
    const w = Math.max(240, rect.width);
    const h = Math.max(220, rect.height);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
  }

  bindEvents() {
    document.getElementById('pm-close')?.addEventListener('click', () => this.close());
    document.getElementById('pm-backdrop')?.addEventListener('click', () => this.close());

    document.getElementById('pm-qty-minus')?.addEventListener('click', () => {
      this.quantity = Math.max(1, this.quantity - 1);
      this.qtyEl.textContent = String(this.quantity);
    });
    document.getElementById('pm-qty-plus')?.addEventListener('click', () => {
      this.quantity += 1;
      this.qtyEl.textContent = String(this.quantity);
    });

    document.getElementById('pm-add-cart')?.addEventListener('click', () => {
      if (!this.currentProduct || !this.selectedOption) return;
      cartStore.addItem(this.currentProduct, this.selectedOption, this.quantity);
      this.onAdded?.(`${this.currentProduct.name} (${this.selectedOption.label}) added to your box`);
      this.close();
    });

    document.getElementById('pm-zoom-in')?.addEventListener('click', () => {
      this.zoomDist = THREE.MathUtils.clamp(this.zoomDist - 0.28, 0.95, 2.8);
    });
    document.getElementById('pm-zoom-out')?.addEventListener('click', () => {
      this.zoomDist = THREE.MathUtils.clamp(this.zoomDist + 0.28, 0.95, 2.8);
    });

    this.canvas?.addEventListener('pointerdown', (e) => {
      this.isDragging = true;
      this.lastPt = { x: e.clientX, y: e.clientY };
    });
    window.addEventListener('pointermove', (e) => {
      if (!this.isDragging || !this.previewActive) return;
      const dx = e.clientX - this.lastPt.x;
      const dy = e.clientY - this.lastPt.y;
      this.lastPt = { x: e.clientX, y: e.clientY };
      this.rotY += dx * 0.012;
      this.rotX = THREE.MathUtils.clamp(this.rotX + dy * 0.01, -0.5, 1.05);
    });
    window.addEventListener('pointerup', () => {
      this.isDragging = false;
    });
    this.canvas?.addEventListener(
      'wheel',
      (e) => {
        if (!this.previewActive) return;
        e.preventDefault();
        this.zoomDist = THREE.MathUtils.clamp(this.zoomDist + (e.deltaY > 0 ? 0.16 : -0.16), 0.95, 2.8);
      },
      { passive: false }
    );

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !this.modal.hidden) this.close();
    });
    window.addEventListener('resize', () => {
      if (this.previewActive) this.resizePreview();
    });
  }

  open(product) {
    if (!product) return;
    this.currentProduct = product;
    this.selectedOption = product.options[0];
    this.quantity = 1;

    this.titleEl.textContent = product.name;
    this.descEl.textContent = product.description;
    this.tagEl.textContent = product.tag || 'Showcase';
    this.placeholderPill.hidden = !product.placeholder;
    this.qtyEl.textContent = '1';

    this.renderWeights();
    this.updatePrice();

    this.modal.hidden = false;
    this.onOpenChange?.(true);

    // If a product photograph is provided and no GLB override is present, show the image
    if (product.imageUrl && !product.glbUrl) {
      this.canvas.hidden = true;
      this.imageEl.src = product.imageUrl;
      this.imageEl.alt = product.name;
      this.imageEl.hidden = false;
      this.previewActive = false;
    } else {
      this.imageEl.hidden = true;
      this.canvas.hidden = false;
      this.initPreviewRenderer();
      this.loadPreviewModel(product);
      if (this.previewReady) {
        this.resizePreview();
        this.previewActive = true;
        this.loop();
      }
    }

    gsap.fromTo(
      this.card,
      { opacity: 0, scale: 0.92, y: 24 },
      { opacity: 1, scale: 1, y: 0, duration: 0.36, ease: 'power3.out' }
    );
  }

  async loadPreviewModel(product) {
    if (!this.previewReady) return;
    while (this.pivot.children.length > 0) {
      this.pivot.remove(this.pivot.children[0]);
    }
    this.rotX = 0.28;
    this.rotY = 0;
    this.zoomDist = 1.6;

    // Immediate procedural sweet model
    const fallback = createSweetMesh(product.modelType, product.color, product.accentColor);
    fallback.scale.setScalar(2.25);
    this.pivot.add(fallback);

    // Swap with real GLB/GLTF if supplied
    if (product.glbUrl) {
      try {
        const glb = await loadOptionalGlb(product.glbUrl, 0.65);
        if (this.currentProduct?.id === product.id) {
          this.pivot.clear();
          this.pivot.add(glb);
        }
      } catch {
        // Keep procedural model if GLB isn't present yet
      }
    }
  }

  renderWeights() {
    this.weightsEl.innerHTML = '';
    this.currentProduct.options.forEach((opt) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `weight-pill${opt.id === this.selectedOption.id ? ' is-active' : ''}`;
      btn.textContent = opt.label;
      btn.addEventListener('click', () => {
        this.selectedOption = opt;
        this.weightsEl.querySelectorAll('.weight-pill').forEach((b) => b.classList.remove('is-active'));
        btn.classList.add('is-active');
        this.updatePrice();
      });
      this.weightsEl.appendChild(btn);
    });
  }

  updatePrice() {
    if (!this.selectedOption) return;
    this.priceEl.textContent = formatOptionPrice(this.selectedOption.price, SHOP_BRAND.currencySymbol);
  }

  close() {
    if (this.modal.hidden) return;
    this.previewActive = false;
    cancelAnimationFrame(this.rafId);
    gsap.to(this.card, {
      opacity: 0,
      scale: 0.94,
      y: 14,
      duration: 0.22,
      ease: 'power2.in',
      onComplete: () => {
        this.modal.hidden = true;
        this.onOpenChange?.(false);
      },
    });
  }

  loop = () => {
    if (!this.previewActive) return;
    if (!this.isDragging) {
      this.rotY += 0.008;
    }
    this.pivot.rotation.y = this.rotY;
    this.pivot.rotation.x = this.rotX;
    this.camera.position.z += (this.zoomDist - this.camera.position.z) * 0.14;
    this.camera.lookAt(0, 0, 0);
    this.renderer.render(this.scene, this.camera);
    this.rafId = requestAnimationFrame(this.loop);
  };
}
