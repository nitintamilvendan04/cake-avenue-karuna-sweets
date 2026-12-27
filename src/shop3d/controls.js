import * as THREE from 'three';
import { SHOP_LAYOUT } from '../data/shopConfig.js';
import { isTouchDevice } from '../utils/webgl.js';

/**
 * First-person eye-level customer controls supporting:
 * - WASD & Arrow keys walking with collision bounds
 * - Pointer Lock mouse look (toggle button) OR effortless click-and-drag look
 * - Wheel & button zoom (smooth FOV adjustment)
 * - Reset camera helper
 * - Mobile virtual joystick (movement) + touch swipe look
 */
export class FirstPersonShopControls {
  constructor(camera, domElement, { onLookStart, onPointerLockChange, onUserMove } = {}) {
    this.camera = camera;
    this.domElement = domElement;
    this.onLookStart = onLookStart;
    this.onPointerLockChange = onPointerLockChange;
    this.onUserMove = onUserMove;

    this.yaw = SHOP_LAYOUT.spawnYaw;
    this.pitch = SHOP_LAYOUT.spawnPitch;
    this.targetFov = 58;
    this.enabled = true;
    this.isLocked = false;
    this.isDragging = false;
    this.dragMoved = false;

    this.keys = new Set();
    this.joyVec = { x: 0, y: 0 };
    this.lastPointer = { x: 0, y: 0 };
    this.lookTouchId = null;

    this.camera.rotation.order = 'YXZ';
    this.camera.position.set(
      SHOP_LAYOUT.spawnPosition.x,
      SHOP_LAYOUT.spawnPosition.y,
      SHOP_LAYOUT.spawnPosition.z
    );
    this.applyRotation();

    this._forward = new THREE.Vector3();
    this._right = new THREE.Vector3();
    this._move = new THREE.Vector3();
    this._vel = new THREE.Vector3();
    this._walkPhase = 0;

    this.bindEvents();
    this.initJoystick();
  }

  bindEvents() {
    this._onKeyDown = (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
      const k = e.key?.toLowerCase();
      const isMoveKey =
        e.code === 'KeyW' || e.code === 'KeyA' || e.code === 'KeyS' || e.code === 'KeyD' ||
        e.code === 'ArrowUp' || e.code === 'ArrowDown' || e.code === 'ArrowLeft' || e.code === 'ArrowRight' ||
        k === 'w' || k === 'a' || k === 's' || k === 'd';
      if (isMoveKey) {
        if (document.body.dataset.view === 'shop3d') {
          if (e.code?.startsWith('Arrow') || e.code === 'Space') e.preventDefault();
          // Immediately cancel any camera glide tween so walking always feels responsive
          this.onUserMove?.();
        }
        this.keys.add(e.code);
        if (k === 'w') this.keys.add('KeyW');
        if (k === 'a') this.keys.add('KeyA');
        if (k === 's') this.keys.add('KeyS');
        if (k === 'd') this.keys.add('KeyD');
      }
    };
    this._onKeyUp = (e) => {
      this.keys.delete(e.code);
      const k = e.key?.toLowerCase();
      if (k === 'w') this.keys.delete('KeyW');
      if (k === 'a') this.keys.delete('KeyA');
      if (k === 's') this.keys.delete('KeyS');
      if (k === 'd') this.keys.delete('KeyD');
    };
    this._onBlur = () => {
      this.keys.clear();
      this.isDragging = false;
    };

    this._onPointerDown = (e) => {
      if (document.body.dataset.view === 'shop3d') {
        this.domElement.focus?.({ preventScroll: true });
      }
      if (!this.enabled) {
        // Let dragging cancel an in-progress glide instead of feeling locked
        this.onUserMove?.();
        if (!this.enabled) return;
      }
      if (e.pointerType === 'touch') {
        if (this.lookTouchId === null) {
          this.lookTouchId = e.pointerId;
          this.lastPointer = { x: e.clientX, y: e.clientY };
          this.isDragging = true;
          this.dragMoved = false;
        }
        return;
      }
      if (this.isLocked || e.button !== 0) return;
      this.isDragging = true;
      this.dragMoved = false;
      this.lastPointer = { x: e.clientX, y: e.clientY };
    };

    this._onPointerMove = (e) => {
      if (!this.enabled) return;
      if (this.isLocked) {
        this.yaw -= e.movementX * 0.0024;
        this.pitch = THREE.MathUtils.clamp(this.pitch - e.movementY * 0.0022, -0.78, 0.72);
        this.applyRotation();
        return;
      }
      if (!this.isDragging) return;
      if (e.pointerType === 'touch' && e.pointerId !== this.lookTouchId) return;

      const dx = e.clientX - this.lastPointer.x;
      const dy = e.clientY - this.lastPointer.y;
      if (Math.hypot(dx, dy) > 2) {
        this.dragMoved = true;
        this.onLookStart?.();
      }
      this.lastPointer = { x: e.clientX, y: e.clientY };
      this.yaw -= dx * 0.0046;
      this.pitch = THREE.MathUtils.clamp(this.pitch - dy * 0.004, -0.78, 0.72);
      this.applyRotation();
    };

    this._onPointerUp = (e) => {
      if (e.pointerType === 'touch' && e.pointerId === this.lookTouchId) {
        this.lookTouchId = null;
      }
      this.isDragging = false;
    };

    this._onWheel = (e) => {
      if (!this.enabled) return;
      e.preventDefault();
      this.zoomBy(e.deltaY > 0 ? 4 : -4);
    };

    this._onLockChange = () => {
      this.isLocked = document.pointerLockElement === this.domElement;
      this.onPointerLockChange?.(this.isLocked);
    };

    window.addEventListener('keydown', this._onKeyDown);
    window.addEventListener('keyup', this._onKeyUp);
    window.addEventListener('blur', this._onBlur);
    this.domElement.addEventListener('pointerdown', this._onPointerDown);
    window.addEventListener('pointermove', this._onPointerMove);
    window.addEventListener('pointerup', this._onPointerUp);
    this.domElement.addEventListener('wheel', this._onWheel, { passive: false });
    document.addEventListener('pointerlockchange', this._onLockChange);
  }

  initJoystick() {
    const container = document.getElementById('mobile-joystick');
    const base = document.getElementById('joystick-base');
    const knob = document.getElementById('joystick-knob');
    if (!container || !base || !knob) return;

    if (isTouchDevice() || window.innerWidth <= 820) {
      container.classList.add('is-visible');
    }

    let activeTouchId = null;
    const maxDist = 32;

    const reset = () => {
      activeTouchId = null;
      this.joyVec.x = 0;
      this.joyVec.y = 0;
      knob.style.transform = 'translate3d(0, 0, 0)';
    };

    const handleMove = (clientX, clientY) => {
      const rect = base.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      let dx = clientX - cx;
      let dy = clientY - cy;
      const dist = Math.hypot(dx, dy);
      if (dist > maxDist) {
        dx = (dx / dist) * maxDist;
        dy = (dy / dist) * maxDist;
      }
      knob.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
      this.joyVec.x = dx / maxDist;
      this.joyVec.y = dy / maxDist;
    };

    base.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      activeTouchId = e.pointerId;
      base.setPointerCapture?.(e.pointerId);
      handleMove(e.clientX, e.clientY);
    });
    base.addEventListener('pointermove', (e) => {
      if (e.pointerId !== activeTouchId) return;
      e.stopPropagation();
      handleMove(e.clientX, e.clientY);
    });
    base.addEventListener('pointerup', (e) => {
      if (e.pointerId !== activeTouchId) return;
      reset();
    });
    base.addEventListener('pointercancel', reset);
  }

  applyRotation() {
    this.camera.rotation.y = this.yaw;
    this.camera.rotation.x = this.pitch;
  }

  syncAnglesFromCamera() {
    const euler = new THREE.Euler().setFromQuaternion(this.camera.quaternion, 'YXZ');
    this.yaw = euler.y;
    this.pitch = THREE.MathUtils.clamp(euler.x, -0.78, 0.72);
  }

  togglePointerLock() {
    if (document.pointerLockElement === this.domElement) {
      document.exitPointerLock?.();
    } else {
      this.domElement.requestPointerLock?.();
    }
  }

  zoomBy(deltaFov) {
    this.targetFov = THREE.MathUtils.clamp(this.targetFov + deltaFov, 34, 72);
  }

  resetZoom() {
    this.targetFov = 58;
  }

  resetVelocity() {
    this._vel.set(0, 0, 0);
  }

  collides(x, z) {
    const b = SHOP_LAYOUT.walkBounds;
    if (x < b.minX || x > b.maxX || z < b.minZ || z > b.maxZ) return true;
    const pad = 0.24;
    for (const obs of SHOP_LAYOUT.obstacles) {
      if (
        x > obs.minX - pad &&
        x < obs.maxX + pad &&
        z > obs.minZ - pad &&
        z < obs.maxZ + pad
      ) {
        return true;
      }
    }
    return false;
  }

  update(dt) {
    // Smooth FOV zoom
    if (Math.abs(this.camera.fov - this.targetFov) > 0.05) {
      this.camera.fov += (this.targetFov - this.camera.fov) * Math.min(1, dt * 8);
      this.camera.updateProjectionMatrix();
    }

    if (!this.enabled) return;

    let forwardInput = 0;
    let rightInput = 0;

    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) forwardInput += 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) forwardInput -= 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) rightInput += 1;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) rightInput -= 1;

    forwardInput -= this.joyVec.y;
    rightInput += this.joyVec.x;

    const maxSpeed = 2.65;
    this._forward.set(-Math.sin(this.yaw), 0, -Math.cos(this.yaw)).normalize();
    this._right.set(Math.cos(this.yaw), 0, -Math.sin(this.yaw)).normalize();

    this._move.set(0, 0, 0);
    if (Math.abs(forwardInput) >= 0.02 || Math.abs(rightInput) >= 0.02) {
      this._move.addScaledVector(this._forward, forwardInput);
      this._move.addScaledVector(this._right, rightInput);
      if (this._move.lengthSq() > 1) this._move.normalize();
      this._move.multiplyScalar(maxSpeed);
    }

    // Smooth damped walking inertia (natural acceleration & stop)
    const damping = Math.min(1, dt * 8.5);
    this._vel.lerp(this._move, damping);

    const speed = this._vel.length();
    if (speed > 0.01) {
      const curX = this.camera.position.x;
      const curZ = this.camera.position.z;
      const trapped = this.collides(curX, curZ);
      const nextX = curX + this._vel.x * dt;
      const nextZ = curZ + this._vel.z * dt;
      // If somehow placed inside an obstacle by a transition, allow walking out freely
      if (trapped || !this.collides(nextX, curZ)) {
        this.camera.position.x = THREE.MathUtils.clamp(
          nextX,
          SHOP_LAYOUT.walkBounds.minX,
          SHOP_LAYOUT.walkBounds.maxX
        );
      } else {
        this._vel.x = 0;
      }
      if (trapped || !this.collides(this.camera.position.x, nextZ)) {
        this.camera.position.z = THREE.MathUtils.clamp(
          nextZ,
          SHOP_LAYOUT.walkBounds.minZ,
          SHOP_LAYOUT.walkBounds.maxZ
        );
      } else {
        this._vel.z = 0;
      }
      // Subtle realistic walking head-bob
      this._walkPhase += dt * (4.2 + speed * 2.1);
      const bob = Math.sin(this._walkPhase) * 0.016 * Math.min(1, speed / maxSpeed);
      this.camera.position.y = SHOP_LAYOUT.eyeHeight + bob;
    } else {
      this.camera.position.y += (SHOP_LAYOUT.eyeHeight - this.camera.position.y) * Math.min(1, dt * 8);
    }
  }

  dispose() {
    window.removeEventListener('keydown', this._onKeyDown);
    window.removeEventListener('keyup', this._onKeyUp);
    window.removeEventListener('blur', this._onBlur);
    this.domElement.removeEventListener('pointerdown', this._onPointerDown);
    window.removeEventListener('pointermove', this._onPointerMove);
    window.removeEventListener('pointerup', this._onPointerUp);
    this.domElement.removeEventListener('wheel', this._onWheel);
    document.removeEventListener('pointerlockchange', this._onLockChange);
  }
}
