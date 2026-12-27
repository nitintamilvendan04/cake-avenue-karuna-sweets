import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

const gltfLoader = new GLTFLoader();

/**
 * Loads an optional GLB/GLTF product model if `glbUrl` is provided in products.js.
 * Automatically centers and normalizes it to fit targetSize.
 */
export function loadOptionalGlb(glbUrl, targetSize = 0.45) {
  return new Promise((resolve, reject) => {
    if (!glbUrl) {
      reject(new Error('No GLB URL'));
      return;
    }
    gltfLoader.load(
      glbUrl,
      (gltf) => {
        const root = gltf.scene;
        const box = new THREE.Box3().setFromObject(root);
        const size = box.getSize(new THREE.Vector3());
        const center = box.getCenter(new THREE.Vector3());
        const maxDim = Math.max(size.x, size.y, size.z) || 1;
        const scale = targetSize / maxDim;
        root.position.sub(center);
        root.scale.setScalar(scale);
        resolve(root);
      },
      undefined,
      reject
    );
  });
}

function makeMat(hex, opts = {}) {
  if (opts.clearcoat) {
    return new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(hex),
      roughness: opts.roughness ?? 0.25,
      metalness: opts.metalness ?? 0.04,
      clearcoat: opts.clearcoat,
      clearcoatRoughness: opts.clearcoatRoughness ?? 0.14,
      emissive: opts.emissive ? new THREE.Color(opts.emissive) : new THREE.Color(0x000000),
      emissiveIntensity: opts.emissiveIntensity ?? 0,
    });
  }
  return new THREE.MeshStandardMaterial({
    color: new THREE.Color(hex),
    roughness: opts.roughness ?? 0.48,
    metalness: opts.metalness ?? 0.04,
    emissive: opts.emissive ? new THREE.Color(opts.emissive) : new THREE.Color(0x000000),
    emissiveIntensity: opts.emissiveIntensity ?? 0,
  });
}

/**
 * Builds a single recognizable procedural 3D piece for either:
 * - the floating landing page showcase
 * - the trays inside the glass display counters
 * - the 360° interactive inspection modal
 */
export function createSweetMesh(type, colorHex = '#e6a519', accentHex = '#f8cb53') {
  const group = new THREE.Group();

  switch (type) {
    case 'laddu': {
      const mainMat = makeMat(colorHex, { roughness: 0.68 });
      const speckMat = makeMat(accentHex, { roughness: 0.45 });
      const sphere = new THREE.Mesh(new THREE.IcosahedronGeometry(0.105, 3), mainMat);
      sphere.castShadow = true;
      group.add(sphere);
      // Dense textured boondi pearls
      const dotGeo = new THREE.SphereGeometry(0.017, 7, 7);
      for (let i = 0; i < 28; i++) {
        const phi = Math.acos(1 - (2 * (i + 0.5)) / 28);
        const theta = Math.PI * (1 + Math.sqrt(5)) * i;
        const dot = new THREE.Mesh(dotGeo, i % 4 === 0 ? makeMat('#b86d11', { roughness: 0.55 }) : speckMat);
        dot.position.set(
          Math.sin(phi) * Math.cos(theta) * 0.098,
          Math.cos(phi) * 0.098,
          Math.sin(phi) * Math.sin(theta) * 0.098
        );
        group.add(dot);
      }
      // Signature half-cashew garnish on crown (matching uploaded laddu.jpg!)
      const cashew = new THREE.Mesh(
        new THREE.TorusGeometry(0.026, 0.012, 8, 12, Math.PI * 1.15),
        makeMat('#f3e3c2', { roughness: 0.36 })
      );
      cashew.rotation.x = Math.PI / 2;
      cashew.rotation.z = 0.4;
      cashew.position.set(0, 0.104, 0);
      group.add(cashew);
      break;
    }

    case 'gulab-jamun': {
      const jamunMat = makeMat(colorHex, { roughness: 0.16, clearcoat: 0.92, clearcoatRoughness: 0.1 });
      const syrupRing = new THREE.Mesh(
        new THREE.CylinderGeometry(0.115, 0.13, 0.018, 22),
        new THREE.MeshPhysicalMaterial({
          color: '#d98a38',
          roughness: 0.06,
          transmission: 0.55,
          transparent: true,
          opacity: 0.62,
          clearcoat: 1,
        })
      );
      syrupRing.position.y = -0.078;
      group.add(syrupRing);
      const ball = new THREE.Mesh(new THREE.SphereGeometry(0.098, 28, 22), jamunMat);
      ball.scale.set(1.03, 0.93, 1.03);
      ball.castShadow = true;
      group.add(ball);
      // Fine almond slivers on top (matching uploaded gulab-jamun.jpg!)
      const sliverGeo = new THREE.BoxGeometry(0.032, 0.005, 0.01);
      const sliverMat = makeMat('#f5ecd9', { roughness: 0.45 });
      for (let i = 0; i < 3; i++) {
        const sl = new THREE.Mesh(sliverGeo, sliverMat);
        sl.position.set((i - 1) * 0.016, 0.091, (i % 2 === 0 ? 1 : -1) * 0.01);
        sl.rotation.y = i * 0.9;
        group.add(sl);
      }
      break;
    }

    case 'rasgulla': {
      const mat = makeMat(colorHex, { roughness: 0.42 });
      const ball = new THREE.Mesh(new THREE.SphereGeometry(0.102, 22, 18), mat);
      ball.scale.set(1.05, 0.92, 1.05);
      ball.castShadow = true;
      group.add(ball);
      // Tiny saffron strand on top
      const strand = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.008, 0.008), makeMat('#d96c1f', { roughness: 0.5 }));
      strand.position.set(0, 0.096, 0);
      strand.rotation.y = 0.6;
      group.add(strand);
      break;
    }

    case 'kaju-katli': {
      const shape = new THREE.Shape();
      shape.moveTo(0, 0.13);
      shape.lineTo(0.105, 0);
      shape.lineTo(0, -0.13);
      shape.lineTo(-0.105, 0);
      shape.closePath();

      const body = new THREE.Mesh(
        new THREE.ExtrudeGeometry(shape, { depth: 0.042, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.005, bevelSegments: 2 }),
        makeMat(colorHex, { roughness: 0.42 })
      );
      body.rotation.x = -Math.PI / 2;
      body.position.y = -0.02;
      body.castShadow = true;
      group.add(body);

      // Thin silver varq leaf top
      const varq = new THREE.Mesh(
        new THREE.ExtrudeGeometry(shape, { depth: 0.004, bevelEnabled: false }),
        makeMat(accentHex, { roughness: 0.18, metalness: 0.88 })
      );
      varq.rotation.x = -Math.PI / 2;
      varq.scale.setScalar(0.92);
      varq.position.y = 0.028;
      group.add(varq);
      break;
    }

    case 'mysore-pak': {
      const body = new THREE.Mesh(
        new THREE.BoxGeometry(0.19, 0.095, 0.13),
        makeMat(colorHex, { roughness: 0.78 })
      );
      body.castShadow = true;
      group.add(body);

      const stripe = new THREE.Mesh(
        new THREE.BoxGeometry(0.192, 0.028, 0.132),
        makeMat(accentHex, { roughness: 0.85 })
      );
      stripe.position.y = -0.01;
      group.add(stripe);
      break;
    }

    case 'milk-cake': {
      const top = new THREE.Mesh(new THREE.BoxGeometry(0.175, 0.055, 0.12), makeMat(colorHex, { roughness: 0.65 }));
      top.position.y = 0.03;
      const mid = new THREE.Mesh(new THREE.BoxGeometry(0.175, 0.048, 0.12), makeMat(accentHex, { roughness: 0.72 }));
      mid.position.y = -0.02;
      group.add(top, mid);
      break;
    }

    case 'barfi': {
      const slab = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.075, 0.16), makeMat(colorHex, { roughness: 0.48 }));
      slab.castShadow = true;
      group.add(slab);
      // Pistachio slivers
      const chipGeo = new THREE.BoxGeometry(0.03, 0.01, 0.016);
      const chipMat = makeMat(accentHex, { roughness: 0.55 });
      for (let i = 0; i < 4; i++) {
        const chip = new THREE.Mesh(chipGeo, chipMat);
        chip.position.set((i - 1.5) * 0.032, 0.042, (i % 2 === 0 ? 1 : -1) * 0.022);
        chip.rotation.y = i * 0.8;
        group.add(chip);
      }
      break;
    }

    case 'jalebi': {
      const pts = [];
      const turns = 2.6;
      const count = 48;
      for (let i = 0; i <= count; i++) {
        const t = i / count;
        const angle = t * turns * Math.PI * 2;
        const radius = 0.018 + t * 0.105;
        pts.push(new THREE.Vector3(Math.cos(angle) * radius, Math.sin(t * 9) * 0.008, Math.sin(angle) * radius));
      }
      const curve = new THREE.CatmullRomCurve3(pts);
      const tube = new THREE.Mesh(
        new THREE.TubeGeometry(curve, 52, 0.018, 10, false),
        makeMat(colorHex, { roughness: 0.2, metalness: 0.08, emissive: accentHex, emissiveIntensity: 0.08 })
      );
      tube.castShadow = true;
      group.add(tube);
      break;
    }

    case 'peda': {
      // Smooth lathed rounded peda disc with authentic pressed thumb-dimple in center
      const profile = [
        new THREE.Vector2(0, -0.032),
        new THREE.Vector2(0.082, -0.032),
        new THREE.Vector2(0.104, -0.014),
        new THREE.Vector2(0.102, 0.018),
        new THREE.Vector2(0.078, 0.036),
        new THREE.Vector2(0.042, 0.033),
        new THREE.Vector2(0.02, 0.022),
        new THREE.Vector2(0, 0.022),
      ];
      const disc = new THREE.Mesh(
        new THREE.LatheGeometry(profile, 28),
        makeMat(colorHex, { roughness: 0.44, clearcoat: 0.18, clearcoatRoughness: 0.45 })
      );
      disc.castShadow = true;
      group.add(disc);
      // Dark clove/cardamom/pistachio dot in center dimple (matches real counter pedas!)
      const dot = new THREE.Mesh(
        new THREE.SphereGeometry(0.024, 12, 10),
        makeMat(accentHex, { roughness: 0.42 })
      );
      dot.scale.set(1, 0.55, 1);
      dot.position.y = 0.026;
      group.add(dot);
      break;
    }

    case 'snack-pack': {
      const bag = new THREE.Mesh(
        new THREE.BoxGeometry(0.18, 0.25, 0.075),
        makeMat(colorHex, { roughness: 0.34, metalness: 0.22 })
      );
      const band = new THREE.Mesh(
        new THREE.BoxGeometry(0.184, 0.09, 0.078),
        makeMat(accentHex, { roughness: 0.32, metalness: 0.15 })
      );
      band.position.y = 0.02;
      group.add(bag, band);
      break;
    }

    case 'biscuit-box': {
      const box = new THREE.Mesh(
        new THREE.BoxGeometry(0.24, 0.16, 0.12),
        makeMat(colorHex, { roughness: 0.42 })
      );
      const ribbon = new THREE.Mesh(
        new THREE.BoxGeometry(0.244, 0.028, 0.124),
        makeMat(accentHex, { roughness: 0.28, metalness: 0.55 })
      );
      group.add(box, ribbon);
      break;
    }

    case 'bottle': {
      // Smooth contoured PET bottle profile using LatheGeometry
      const pts = [
        new THREE.Vector2(0, -0.14),
        new THREE.Vector2(0.052, -0.14),
        new THREE.Vector2(0.058, -0.11),
        new THREE.Vector2(0.055, -0.02),
        new THREE.Vector2(0.058, 0.05),
        new THREE.Vector2(0.044, 0.11),
        new THREE.Vector2(0.023, 0.16),
        new THREE.Vector2(0.023, 0.19),
      ];
      const body = new THREE.Mesh(
        new THREE.LatheGeometry(pts, 20),
        new THREE.MeshPhysicalMaterial({
          color: colorHex,
          roughness: 0.09,
          clearcoat: 0.9,
          clearcoatRoughness: 0.08,
          transparent: true,
          opacity: 0.88,
        })
      );
      const cap = new THREE.Mesh(
        new THREE.CylinderGeometry(0.026, 0.026, 0.03, 14),
        makeMat(accentHex, { roughness: 0.28 })
      );
      cap.position.y = 0.2;
      group.add(body, cap);
      break;
    }

    case 'cake': {
      // Gold cake board + layered frosted celebration cake + piped rosette ring
      const board = new THREE.Mesh(
        new THREE.CylinderGeometry(0.22, 0.225, 0.012, 32),
        makeMat('#e7d294', { roughness: 0.25, metalness: 0.72 })
      );
      board.position.y = -0.068;
      const base = new THREE.Mesh(
        new THREE.CylinderGeometry(0.18, 0.184, 0.125, 32),
        makeMat(colorHex, { roughness: 0.36, clearcoat: 0.28, clearcoatRoughness: 0.3 })
      );
      const trim = new THREE.Mesh(
        new THREE.TorusGeometry(0.179, 0.014, 10, 32),
        makeMat(accentHex, { roughness: 0.28 })
      );
      trim.rotation.x = Math.PI / 2;
      trim.position.y = -0.048;
      const icing = new THREE.Mesh(
        new THREE.CylinderGeometry(0.184, 0.18, 0.03, 32),
        makeMat('#fffaf2', { roughness: 0.32, clearcoat: 0.25 })
      );
      icing.position.y = 0.056;
      group.add(board, base, trim, icing);
      const dollopGeo = new THREE.SphereGeometry(0.024, 12, 10);
      const dollopMat = makeMat('#fffdf9', { roughness: 0.35 });
      const cherryGeo = new THREE.SphereGeometry(0.016, 12, 10);
      const cherryMat = makeMat(accentHex, { roughness: 0.16, clearcoat: 0.9 });
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const d = new THREE.Mesh(dollopGeo, dollopMat);
        d.scale.set(1, 0.72, 1);
        d.position.set(Math.cos(a) * 0.132, 0.078, Math.sin(a) * 0.132);
        const c = new THREE.Mesh(cherryGeo, cherryMat);
        c.position.set(Math.cos(a) * 0.132, 0.098, Math.sin(a) * 0.132);
        group.add(d, c);
      }
      break;
    }

    default: {
      const box = new THREE.Mesh(new THREE.SphereGeometry(0.1, 18, 18), makeMat(colorHex));
      group.add(box);
    }
  }

  return group;
}

/**
 * Fills a stainless steel display tray with a realistic mound of individual 3D sweet pieces.
 */
export function buildSweetTray(product, trayWidth = 0.72, trayDepth = 0.52) {
  const trayGroup = new THREE.Group();

  const steelMat = new THREE.MeshStandardMaterial({
    color: 0xd0d6dc,
    metalness: 0.86,
    roughness: 0.24,
  });

  // Base plate
  const base = new THREE.Mesh(new THREE.BoxGeometry(trayWidth, 0.022, trayDepth), steelMat);
  base.receiveShadow = true;
  trayGroup.add(base);

  // Raised steel rim
  const rimH = 0.055;
  const rimT = 0.02;
  const frontRim = new THREE.Mesh(new THREE.BoxGeometry(trayWidth, rimH, rimT), steelMat);
  frontRim.position.set(0, rimH / 2, trayDepth / 2 - rimT / 2);
  const backRim = frontRim.clone();
  backRim.position.z = -trayDepth / 2 + rimT / 2;
  const leftRim = new THREE.Mesh(new THREE.BoxGeometry(rimT, rimH, trayDepth), steelMat);
  leftRim.position.set(-trayWidth / 2 + rimT / 2, rimH / 2, 0);
  const rightRim = leftRim.clone();
  rightRim.position.x = trayWidth / 2 - rimT / 2;
  trayGroup.add(frontRim, backRim, leftRim, rightRim);

  // Wax parchment liner
  const liner = new THREE.Mesh(
    new THREE.BoxGeometry(trayWidth - 0.05, 0.008, trayDepth - 0.05),
    new THREE.MeshStandardMaterial({ color: 0xf7ebd2, roughness: 0.9 })
  );
  liner.position.y = 0.014;
  trayGroup.add(liner);

  // Tightly packed authentic Indian sweet shop rows (matches Yellow & White Peda rows in Photos 1 & 2!)
  const isRoundFlat = product.modelType === 'peda' || product.modelType === 'gulab-jamun' || product.modelType === 'rasgulla';
  const cols = isRoundFlat ? 5 : 4;
  const rows = isRoundFlat ? 4 : 3;
  const xSpan = trayWidth - 0.16;
  const zSpan = trayDepth - 0.14;
  const pScale = isRoundFlat ? 0.56 : 0.62;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const piece = createSweetMesh(product.modelType, product.color, product.accentColor);
      piece.scale.setScalar(pScale);
      const px = -xSpan / 2 + (c / Math.max(1, cols - 1)) * xSpan;
      const pz = -zSpan / 2 + (r / Math.max(1, rows - 1)) * zSpan;
      piece.position.set(px, 0.054, pz);
      piece.rotation.y = ((r * cols + c) * 0.45) % (Math.PI * 2);
      trayGroup.add(piece);
    }
  }
  // Second neat layer on top so trays feel generously stocked
  const topCols = Math.max(2, cols - 1);
  const topRows = Math.max(1, rows - 2);
  for (let r = 0; r < topRows; r++) {
    for (let c = 0; c < topCols; c++) {
      const piece = createSweetMesh(product.modelType, product.color, product.accentColor);
      piece.scale.setScalar(pScale * 0.96);
      const px = -xSpan * 0.34 + (c / Math.max(1, topCols - 1)) * (xSpan * 0.68);
      const pz = topRows === 1 ? 0 : -0.09 + r * 0.18;
      piece.position.set(px, isRoundFlat ? 0.098 : 0.125, pz);
      piece.rotation.y = (c * 0.7 + r) % (Math.PI * 2);
      trayGroup.add(piece);
    }
  }

  return trayGroup;
}
