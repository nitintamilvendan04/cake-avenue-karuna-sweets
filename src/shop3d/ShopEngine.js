import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import gsap from 'gsap';
import { buildShopInterior } from './buildShop.js';
import { FirstPersonShopControls } from './controls.js';
import { isWebGLAvailable } from '../utils/webgl.js';

/**
 * Main Three.js engine for Page Two — the interactive 3D Karuna Sweets shop.
 * Features lazy initialization, Raycaster hover & selection, highlight glows,
 * smooth GSAP camera glide, rotating ceiling fans, and graceful WebGL fallback.
 */
export class ShopEngine {
  constructor(canvas, { onSelectProduct } = {}) {
    this.canvas = canvas;
    this.onSelectProduct = onSelectProduct;

    this.initialized = false;
    this.active = false;
    this.rafId = 0;
    this.clock = new THREE.Clock();
    this.raycaster = new THREE.Raycaster();
    this.pointerNDC = new THREE.Vector2(0, 0);

    this.hovered = null;
    this.interactables = [];
    this.hitMeshes = [];
    this.fans = [];
    this.zonePresets = {};
    this.cameraTween = null;

    this.reticleEl = document.getElementById('shop-reticle');
    this.hoverLabelEl = document.getElementById('shop-hover-label');
    this.hoverTagEl = document.getElementById('hover-tag');
    this.hoverNameEl = document.getElementById('hover-name');
    this.hudModeTextEl = document.getElementById('hud-mode-text');
    this.lockBtn = document.getElementById('btn-pointer-lock');
  }

  init() {
    if (this.initialized) return true;
    if (!isWebGLAvailable()) {
      const fb = document.getElementById('webgl-fallback');
      if (fb) fb.hidden = false;
      return false;
    }

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.02;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x161c26);
    this.scene.fog = new THREE.Fog(0x1c1b1d, 16, 32);

    // Real-time IBL studio reflections tuned for realistic contrast (not washed out)
    this.pmrem = new THREE.PMREMGenerator(this.renderer);
    this.envTex = this.pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environment = this.envTex;
    this.scene.environmentIntensity = 0.36;

    this.camera = new THREE.PerspectiveCamera(56, window.innerWidth / window.innerHeight, 0.08, 48);

    const built = buildShopInterior(this.scene);
    this.interactables = built.interactables;
    this.hitMeshes = built.interactables.map((entry) => entry.hitMesh);
    this.fans = built.fans;
    this.spinners = built.spinners || [];
    this.zonePresets = built.zonePresets;

    this.controls = new FirstPersonShopControls(this.camera, this.canvas, {
      onPointerLockChange: (locked) => {
        if (this.lockBtn) this.lockBtn.classList.toggle('is-active', locked);
        if (this.hudModeTextEl) {
          this.hudModeTextEl.textContent = locked
            ? 'Look Lock • WASD to walk • Esc to release'
            : 'WASD / Arrows to walk • Drag to look • Click item';
        }
      },
      onUserMove: () => {
        if (this.cameraTween) {
          this.cancelGlide();
        }
      },
    });

    this.bindUiEvents();
    this.initialized = true;
    return true;
  }

  bindUiEvents() {
    this._onResize = () => {
      if (!this.renderer || !this.camera) return;
      this.camera.aspect = window.innerWidth / window.innerHeight;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(window.innerWidth, window.innerHeight);
    };

    this._onPointerMove = (e) => {
      if (!this.active) return;
      if (this.controls?.isLocked) {
        this.pointerNDC.set(0, 0);
        return;
      }
      this.pointerNDC.x = (e.clientX / window.innerWidth) * 2 - 1;
      this.pointerNDC.y = -(e.clientY / window.innerHeight) * 2 + 1;

      if (this.hoverLabelEl && !this.hoverLabelEl.hidden) {
        this.hoverLabelEl.style.left = `${e.clientX}px`;
        this.hoverLabelEl.style.top = `${e.clientY}px`;
      }
    };

    this._onClick = () => {
      if (!this.active || !this.controls?.enabled) return;
      if (this.controls.dragMoved) {
        this.controls.dragMoved = false;
        return;
      }
      if (this.hovered) {
        this.focusAndInspect(this.hovered);
      }
    };

    window.addEventListener('resize', this._onResize);
    window.addEventListener('pointermove', this._onPointerMove, { passive: true });
    this.canvas.addEventListener('click', this._onClick);

    // Camera toolbar buttons
    document.getElementById('btn-pointer-lock')?.addEventListener('click', () => {
      this.controls?.togglePointerLock();
    });
    document.getElementById('btn-zoom-in')?.addEventListener('click', () => {
      this.controls?.zoomBy(-8);
    });
    document.getElementById('btn-zoom-out')?.addEventListener('click', () => {
      this.controls?.zoomBy(8);
    });
    document.getElementById('btn-reset-camera')?.addEventListener('click', () => {
      this.jumpToZone('entrance');
      this.controls?.resetZoom();
    });

    // Quick-jump zone buttons
    document.querySelectorAll('.zone-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const zone = btn.getAttribute('data-zone');
        document.querySelectorAll('.zone-btn').forEach((b) => b.classList.remove('is-active'));
        btn.classList.add('is-active');
        this.jumpToZone(zone);
      });
    });

    // Controls guide toggle
    const helpBtn = document.getElementById('btn-toggle-help');
    const guide = document.getElementById('controls-guide');
    if (helpBtn && guide) {
      helpBtn.addEventListener('click', () => {
        const show = guide.hidden;
        guide.hidden = !show;
        helpBtn.setAttribute('aria-expanded', String(show));
      });
    }
  }

  cancelGlide() {
    if (!this.cameraTween) return;
    this.cameraTween.kill();
    this.cameraTween = null;
    this.controls?.syncAnglesFromCamera();
    this.controls?.resetVelocity();
    if (this.controls) this.controls.enabled = true;
  }

  jumpToZone(zoneId) {
    const preset = this.zonePresets[zoneId];
    if (!preset || !this.camera) return;
    this.glideCameraTo(preset.pos, preset.look, 0.68);
  }

  glideCameraTo(pos, look, duration = 0.68, onComplete = null) {
    this.cameraTween?.kill();
    const startPos = this.camera.position.clone();
    const startQuat = this.camera.quaternion.clone();
    const tempCam = this.camera.clone();
    tempCam.position.copy(pos);
    tempCam.lookAt(look);
    const targetQuat = tempCam.quaternion.clone();

    const state = { t: 0 };
    this.controls.resetVelocity();
    this.controls.enabled = false;
    this.cameraTween = gsap.to(state, {
      t: 1,
      duration,
      ease: 'power3.inOut',
      onUpdate: () => {
        this.camera.position.lerpVectors(startPos, pos, state.t);
        this.camera.quaternion.slerpQuaternions(startQuat, targetQuat, state.t);
      },
      onComplete: () => {
        this.cameraTween = null;
        this.camera.position.copy(pos);
        this.camera.quaternion.copy(targetQuat);
        this.controls.syncAnglesFromCamera();
        this.controls.resetVelocity();
        this.controls.enabled = true;
        onComplete?.();
      },
    });
  }

  focusAndInspect(item) {
    if (document.pointerLockElement === this.canvas) {
      document.exitPointerLock?.();
    }
    this.hideHover();
    this.glideCameraTo(item.focusPos, item.focusLook, 0.85, () => {
      this.onSelectProduct?.(item.product);
    });
  }

  setControlsEnabled(enabled) {
    if (this.controls) {
      this.controls.enabled = enabled;
    }
  }

  setActive(isOn) {
    if (isOn && !this.initialized) {
      const ok = this.init();
      if (!ok) return;
    }
    if (this.active === isOn) return;
    this.active = isOn;
    if (isOn) {
      this.clock.start();
      this._onResize?.();
      this.loop();
    } else {
      cancelAnimationFrame(this.rafId);
      this.hideHover();
      if (document.pointerLockElement === this.canvas) {
        document.exitPointerLock?.();
      }
    }
  }

  setHighlight(item, active) {
    const mat = item?.highlightMesh?.material;
    if (!mat) return;
    gsap.to(mat, {
      emissiveIntensity: active ? 1.15 : 0,
      opacity: active ? 0.34 : 0,
      duration: 0.22,
      overwrite: 'auto',
    });
  }

  hideHover() {
    if (this.hovered) {
      this.setHighlight(this.hovered, false);
      this.hovered = null;
    }
    this.canvas?.classList.remove('is-hovering');
    this.reticleEl?.classList.remove('is-active');
    if (this.hoverLabelEl) this.hoverLabelEl.hidden = true;
  }

  updateRaycast() {
    if (!this.controls?.enabled) {
      this.hideHover();
      return;
    }
    this.raycaster.setFromCamera(this.pointerNDC, this.camera);
    const hits = this.raycaster.intersectObjects(this.hitMeshes, false);

    if (hits.length > 0 && hits[0].distance < 8.5) {
      const id = hits[0].object.userData.interactableId;
      const found = this.interactables.find((entry) => entry.id === id);
      if (found && found !== this.hovered) {
        if (this.hovered) this.setHighlight(this.hovered, false);
        this.hovered = found;
        this.setHighlight(found, true);

        if (this.hoverTagEl) this.hoverTagEl.textContent = found.product.tag;
        if (this.hoverNameEl) this.hoverNameEl.textContent = found.product.name;
        if (this.hoverLabelEl) {
          this.hoverLabelEl.hidden = false;
          if (this.controls.isLocked) {
            this.hoverLabelEl.style.left = `${window.innerWidth / 2}px`;
            this.hoverLabelEl.style.top = `${window.innerHeight / 2 - 22}px`;
          }
        }
      }
      this.canvas.classList.add('is-hovering');
      this.reticleEl?.classList.add('is-active');
    } else if (this.hovered) {
      this.hideHover();
    }
  }

  loop = () => {
    if (!this.active) return;
    const dt = Math.min(this.clock.getDelta(), 0.05);

    this.controls.update(dt);
    this.updateRaycast();

    // Smooth ceiling fan rotation
    for (const fan of this.fans) {
      fan.rotation.y += dt * 1.9;
    }
    // Gentle display spinners (e.g. countertop lollipop stand)
    for (const sp of this.spinners) {
      sp.rotation.y += dt * 0.42;
    }

    this.renderer.render(this.scene, this.camera);
    this.rafId = requestAnimationFrame(this.loop);
  };
}
