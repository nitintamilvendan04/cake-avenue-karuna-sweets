import { LOGO_CONFIG } from '../data/shopConfig.js';

/**
 * Integrates animated cartoon eyes directly over the chef mascot's face in
 * the uploaded Karuna Cake & Sweets logo (public/assets/logo/karuna-logo.jpg):
 * - Smooth pupil/iris tracking of pointer coordinates (mouse & touch)
 * - Natural blinking + randomized double blinks
 * - Subtle 3D tilt/float response on the logo container
 */
export function initLogoEyes() {
  const card = document.getElementById('logo-card');
  const visual = document.getElementById('logo-visual');
  const eyesLayer = document.getElementById('logo-eyes-layer');
  const note = document.getElementById('logo-placeholder-note');
  if (!card || !visual || !eyesLayer) return () => {};

  const leftEye = eyesLayer.querySelector('[data-eye="left"]');
  const rightEye = eyesLayer.querySelector('[data-eye="right"]');

  const positionChefEyes = () => {
    const cfg = LOGO_CONFIG.eyes;
    if (leftEye && cfg.left) {
      leftEye.style.left = `${cfg.left.xPercent}%`;
      leftEye.style.top = `${cfg.left.yPercent}%`;
      leftEye.style.width = `${cfg.widthPercent}%`;
      leftEye.style.height = `${cfg.heightPercent}%`;
    }
    if (rightEye && cfg.right) {
      rightEye.style.left = `${cfg.right.xPercent}%`;
      rightEye.style.top = `${cfg.right.yPercent}%`;
      rightEye.style.width = `${cfg.widthPercent}%`;
      rightEye.style.height = `${cfg.heightPercent}%`;
    }
  };

  // Swap SVG fallback for real uploaded logo when available
  if (LOGO_CONFIG.src) {
    const img = document.createElement('img');
    img.src = LOGO_CONFIG.src;
    img.alt = LOGO_CONFIG.alt || 'Karuna Cake & Sweets logo';
    img.className = 'logo-uploaded-img';
    img.onload = () => {
      const existingSvg = visual.querySelector('.logo-emblem-svg');
      if (existingSvg) existingSvg.remove();
      visual.classList.add('has-real-logo');
      visual.insertBefore(img, eyesLayer);
      eyesLayer.classList.add('is-chef-mapped');
      positionChefEyes();
      if (note) note.hidden = true;
    };
    img.onerror = () => {
      // Keep SVG emblem fallback if file cannot load
    };
  }

  const eyeEls = Array.from(eyesLayer.querySelectorAll('.cartoon-eye'));
  const irisEls = eyeEls.map((el) => el.querySelector('.eye-iris')).filter(Boolean);

  let pointerX = window.innerWidth / 2;
  let pointerY = window.innerHeight / 2;
  let currentX = 0;
  let currentY = 0;
  let targetTiltX = 0;
  let targetTiltY = 0;
  let curTiltX = 0;
  let curTiltY = 0;
  let rafId = 0;
  let blinkTimer = 0;
  let destroyed = false;

  const onPointerMove = (e) => {
    const pt = e.touches ? e.touches[0] : e;
    if (!pt) return;
    pointerX = pt.clientX;
    pointerY = pt.clientY;
    const nx = (pointerX / window.innerWidth) * 2 - 1;
    const ny = (pointerY / window.innerHeight) * 2 - 1;
    targetTiltY = nx * 8;
    targetTiltX = -ny * 6;
  };

  window.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('touchmove', onPointerMove, { passive: true });

  const triggerBlink = (doubleBlink = false) => {
    if (destroyed) return;
    eyeEls.forEach((el) => el.classList.add('is-blinking'));
    window.setTimeout(() => {
      if (destroyed) return;
      eyeEls.forEach((el) => el.classList.remove('is-blinking'));
      if (doubleBlink) {
        window.setTimeout(() => triggerBlink(false), 140);
      }
    }, 115 + Math.random() * 45);
  };

  const scheduleNextBlink = () => {
    if (destroyed) return;
    const delay = 2200 + Math.random() * 3400;
    blinkTimer = window.setTimeout(() => {
      triggerBlink(Math.random() < 0.25);
      scheduleNextBlink();
    }, delay);
  };
  scheduleNextBlink();

  const animate = (time) => {
    if (destroyed) return;
    const rect = visual.getBoundingClientRect();
    const isChef = eyesLayer.classList.contains('is-chef-mapped');
    const centerX = rect.left + rect.width * (isChef ? 0.5 : 0.5);
    const centerY = rect.top + rect.height * (isChef ? 0.386 : 0.34);

    const dx = pointerX - centerX;
    const dy = pointerY - centerY;
    const angle = Math.atan2(dy, dx);
    const dist = Math.min(1, Math.hypot(dx, dy) / 260);
    // Keep pupil travel cleanly scaled inside the eye sclera
    const refEyeW = eyeEls[0]?.getBoundingClientRect().width || 24;
    const maxOffset = Math.max(2.2, refEyeW * 0.2);

    const targetX = Math.cos(angle) * dist * maxOffset;
    const targetY = Math.sin(angle) * dist * (maxOffset * 0.85);

    currentX += (targetX - currentX) * 0.16;
    currentY += (targetY - currentY) * 0.16;

    irisEls.forEach((iris) => {
      iris.style.transform = `translate3d(${currentX.toFixed(2)}px, ${currentY.toFixed(2)}px, 0)`;
    });

    const floatY = Math.sin(time * 0.0016) * 5;
    curTiltX += (targetTiltX - curTiltX) * 0.08;
    curTiltY += (targetTiltY - curTiltY) * 0.08;
    card.style.transform = `translate3d(0, ${floatY.toFixed(2)}px, 0) rotateX(${curTiltX.toFixed(2)}deg) rotateY(${curTiltY.toFixed(2)}deg)`;

    rafId = requestAnimationFrame(animate);
  };

  rafId = requestAnimationFrame(animate);

  return () => {
    destroyed = true;
    cancelAnimationFrame(rafId);
    clearTimeout(blinkTimer);
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('touchmove', onPointerMove);
  };
}
