import * as THREE from 'three';
import { SHOP_LAYOUT, THEME_COLORS } from '../data/shopConfig.js';
import { PRODUCTS } from '../data/products.js';
import {
  createFloorTileTexture,
  createFloorRoughnessTexture,
  createShutterTexture,
  createHaierHeaderTexture,
  createLouverGrilleTexture,
  createBottleLabelTexture,
  createRedShelfTexture,
  createGranularFoodTexture,
  createPackLabelTexture,
  createQrStandeeTexture,
  createStreetBoardTexture,
  createWallPanelTexture,
  createTrayLabelTexture,
} from './textures.js';
import { buildSweetTray, createSweetMesh } from './sweetModels.js';

/**
 * High-accuracy 3D reconstruction of Karuna Cake & Sweets / Cake Avenue
 * (Bus Stand, Vaniyambadi) calibrated directly to the two real photographs:
 *   - Glossy diamond-inlay slate-green marble floor with roughness map
 *   - L-shaped recessed warm-white ceiling LED strip & refined ceiling fan
 *   - Corrugated metal shutter, exterior tin awning & white dome CCTV camera
 *   - Frameless glued-glass counter with green glass edge tint, chrome clamps,
 *     inner warm LED display lighting & dense yellow/white peda rows
 *   - Piled crispy onion pakoda mound + curry leaves & sloped hinged acrylic
 *     mixture/boondi/sev bins with red skirts & chrome handles
 *   - Red wall shelves stocked with clear ring-murukku bags, Dark Fantasy /
 *     Hide & Seek biscuit stacks, wafer rolls & labeled Mirinda / 7UP / Pepsi
 *   - Properly framed backlit Haier glass-door chiller fridge, louvered base,
 *     celebration cakes & shrink-wrapped 1L water bottle pack
 */
export function buildShopInterior(scene) {
  const { width, depth, height } = SHOP_LAYOUT;
  const halfW = width / 2;
  const halfD = depth / 2;

  const interactables = [];
  const fans = [];
  const spinners = [];

  const registerInteractable = (product, hitMesh, highlightMesh, focusPos, focusLook) => {
    if (!product) return;
    hitMesh.userData.interactableId = product.id;
    interactables.push({
      id: product.id,
      product,
      hitMesh,
      highlightMesh: highlightMesh || hitMesh,
      focusPos: new THREE.Vector3(...focusPos),
      focusLook: new THREE.Vector3(...focusLook),
    });
  };

  // ---- Shared PBR Materials ----
  const floorTex = createFloorTileTexture();
  const floorRoughTex = createFloorRoughnessTexture();
  const wallTex = createWallPanelTexture();
  const redShelfTex = createRedShelfTexture();
  const shutterTex = createShutterTexture();

  const floorMat = new THREE.MeshStandardMaterial({
    map: floorTex,
    roughnessMap: floorRoughTex,
    roughness: 0.72,
    metalness: 0.14,
  });
  const wallMat = new THREE.MeshStandardMaterial({
    map: wallTex,
    color: THEME_COLORS.creamWall,
    roughness: 0.78,
  });
  const ceilingMat = new THREE.MeshStandardMaterial({
    color: THEME_COLORS.creamCeiling,
    roughness: 0.9,
  });
  const redShelfMat = new THREE.MeshStandardMaterial({
    map: redShelfTex,
    roughness: 0.3,
    metalness: 0.08,
  });
  const graniteMat = new THREE.MeshPhysicalMaterial({
    color: THEME_COLORS.granite,
    roughness: 0.12,
    metalness: 0.25,
    clearcoat: 0.85,
    clearcoatRoughness: 0.08,
  });
  const steelMat = new THREE.MeshStandardMaterial({
    color: 0xd4dae0,
    metalness: 0.9,
    roughness: 0.18,
  });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xdff5f0,
    roughness: 0.04,
    metalness: 0.04,
    clearcoat: 0.95,
    clearcoatRoughness: 0.04,
    transparent: true,
    opacity: 0.18,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const glassEdgeMat = new THREE.MeshStandardMaterial({
    color: 0x5ea396,
    metalness: 0.12,
    roughness: 0.2,
    transparent: true,
    opacity: 0.55,
  });
  const acrylicMat = new THREE.MeshPhysicalMaterial({
    color: 0xfffdf8,
    roughness: 0.08,
    clearcoat: 0.9,
    clearcoatRoughness: 0.06,
    transparent: true,
    opacity: 0.26,
    side: THREE.DoubleSide,
    depthWrite: false,
  });

  // Labeled bottle wrap textures
  const mirindaLabel = createBottleLabelTexture('MIRINDA', '#ef6c00', '#fff8e1', '#1b8a3b');
  const sevenUpLabel = createBottleLabelTexture('7UP', '#1f8a42', '#ffffff', '#e53935');
  const pepsiLabel = createBottleLabelTexture('PEPSI', '#0d47a1', '#ffffff', '#c62828');
  const waterLabel = createBottleLabelTexture('BISLERI', '#00897b', '#ffffff', '#b2ebf2');

  const addLabeledBottle = (parent, x, y, z, bodyHex, capHex, labelTex, scale = 1) => {
    const b = createSweetMesh('bottle', bodyHex, capHex);
    const band = new THREE.Mesh(
      new THREE.CylinderGeometry(0.0565, 0.0565, 0.085, 20, 1, true),
      new THREE.MeshStandardMaterial({ map: labelTex, roughness: 0.3, side: THREE.DoubleSide })
    );
    band.position.y = 0.01;
    band.rotation.y = Math.PI * 0.5;
    b.add(band);
    b.scale.setScalar(scale);
    b.position.set(x, y + 0.14 * scale, z);
    parent.add(b);
  };

  // ---- Balanced Lighting matched to Real Photos (rich warmth, crisp shadows) ----
  const hemi = new THREE.HemisphereLight(0xfff1d8, 0x2c3633, 0.68);
  scene.add(hemi);

  // Warm linear LED strip fill lights down the walkway
  [
    [1.15, height - 0.22, 2.5, 3.6],
    [1.15, height - 0.22, 0.2, 3.8],
    [0.85, height - 0.22, -2.1, 3.4],
    [-0.78, 1.48, 0.2, 3.2], // Showcase fill directly on peda trays
  ].forEach(([x, y, z, intensity]) => {
    const pt = new THREE.PointLight(0xffebd0, intensity, 8.2, 1.5);
    pt.position.set(x, y, z);
    scene.add(pt);
  });

  // Cool blue-white glow from the Haier glass-door chiller
  const haierGlow = new THREE.PointLight(0x8edaff, 5.4, 5.2, 1.5);
  haierGlow.position.set(1.22, 1.25, -2.05);
  scene.add(haierGlow);

  // Soft shadow-casting overhead key
  const dirLight = new THREE.DirectionalLight(0xfff0d6, 0.72);
  dirLight.position.set(1.3, 3.8, 2.2);
  dirLight.castShadow = true;
  dirLight.shadow.mapSize.set(1024, 1024);
  dirLight.shadow.bias = -0.0005;
  scene.add(dirLight);

  // ---- Room Shell ----
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(width, depth), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(width, depth), ceilingMat);
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.y = height;
  scene.add(ceiling);

  const leftWall = new THREE.Mesh(new THREE.PlaneGeometry(depth, height), wallMat);
  leftWall.rotation.y = Math.PI / 2;
  leftWall.position.set(-halfW, height / 2, 0);
  leftWall.receiveShadow = true;
  scene.add(leftWall);

  const rightWall = new THREE.Mesh(new THREE.PlaneGeometry(depth, height), wallMat);
  rightWall.rotation.y = -Math.PI / 2;
  rightWall.position.set(halfW, height / 2, 0);
  rightWall.receiveShadow = true;
  scene.add(rightWall);

  // Right wall top cornice moulding + subtle framed brand poster using real karuna-logo.jpg
  const rightTrim = new THREE.Mesh(
    new THREE.BoxGeometry(0.1, 0.2, depth),
    new THREE.MeshStandardMaterial({ color: 0xe2d3ba, roughness: 0.65 })
  );
  rightTrim.position.set(halfW - 0.05, height - 0.1, 0);
  scene.add(rightTrim);

  // Framed Karuna Cake & Sweets logo sign on right cream wall (anchors the room visually!)
  const brandTexLoader = new THREE.TextureLoader();
  const brandTex = brandTexLoader.load('./assets/logo/karuna-logo.jpg');
  brandTex.colorSpace = THREE.SRGBColorSpace;
  const wallFrame = new THREE.Mesh(
    new THREE.BoxGeometry(0.04, 1.06, 1.06),
    new THREE.MeshStandardMaterial({ color: 0x5c1118, roughness: 0.38, metalness: 0.18 })
  );
  wallFrame.position.set(halfW - 0.025, 1.72, 0.25);
  const goldTrim = new THREE.Mesh(
    new THREE.BoxGeometry(0.044, 0.98, 0.98),
    new THREE.MeshStandardMaterial({ color: 0xd4a445, roughness: 0.28, metalness: 0.72 })
  );
  goldTrim.position.set(halfW - 0.027, 1.72, 0.25);
  const wallLogo = new THREE.Mesh(
    new THREE.PlaneGeometry(0.92, 0.92),
    new THREE.MeshStandardMaterial({ map: brandTex, roughness: 0.45 })
  );
  wallLogo.rotation.y = -Math.PI / 2;
  wallLogo.position.set(halfW - 0.052, 1.72, 0.25);
  scene.add(wallFrame, goldTrim, wallLogo);

  // Back recessed stairwell wall
  const backWall = new THREE.Mesh(
    new THREE.PlaneGeometry(width, height),
    new THREE.MeshStandardMaterial({ color: 0x3b362e, roughness: 0.92 })
  );
  backWall.position.set(0, height / 2, -halfD);
  scene.add(backWall);

  // ---- L-Shaped Continuous Recessed Linear Ceiling LED Strip (Photos 1 & 2!) ----
  const ledMat = new THREE.MeshBasicMaterial({ color: 0xfff8e6 });
  const channelMat = new THREE.MeshStandardMaterial({ color: 0xd0c9bc, roughness: 0.6 });
  const ledChannelMain = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.018, 7.75), channelMat);
  ledChannelMain.position.set(1.36, height - 0.008, 0.65);
  const ledStripMain = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.022, 7.72), ledMat);
  ledStripMain.position.set(1.36, height - 0.016, 0.65);

  const ledChannelBack = new THREE.Mesh(new THREE.BoxGeometry(3.48, 0.018, 0.095), channelMat);
  ledChannelBack.position.set(-0.34, height - 0.008, -3.18);
  const ledStripBack = new THREE.Mesh(new THREE.BoxGeometry(3.45, 0.022, 0.052), ledMat);
  ledStripBack.position.set(-0.34, height - 0.016, -3.18);
  scene.add(ledChannelMain, ledStripMain, ledChannelBack, ledStripBack);

  // Circular flush ceiling downlight trims
  [
    [-0.75, 2.8],
    [0.55, 2.6],
    [-0.65, 0.6],
    [0.65, 0.5],
    [-0.65, -1.6],
    [0.65, -1.6],
  ].forEach(([lx, lz]) => {
    const disc = new THREE.Mesh(
      new THREE.CylinderGeometry(0.145, 0.145, 0.018, 24),
      new THREE.MeshStandardMaterial({ color: 0xeeebe4, roughness: 0.55 })
    );
    disc.position.set(lx, height - 0.009, lz);
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.14, 0.162, 24),
      new THREE.MeshStandardMaterial({ color: 0xbcb5a8, roughness: 0.65, side: THREE.DoubleSide })
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.set(lx, height - 0.017, lz);
    scene.add(disc, ring);
  });

  // ---- CCTV Dome Camera (front-left corner beside shutter, Photo 1!) ----
  const cctvGroup = new THREE.Group();
  cctvGroup.position.set(-1.74, height - 0.11, 4.18);
  const cctvBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.09, 0.108, 0.075, 20),
    new THREE.MeshStandardMaterial({ color: 0xf2f0ea, roughness: 0.35 })
  );
  const cctvRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.068, 0.014, 10, 20),
    new THREE.MeshStandardMaterial({ color: 0xe6e3dc, roughness: 0.4 })
  );
  cctvRing.rotation.x = Math.PI / 2;
  cctvRing.position.y = -0.04;
  const cctvDome = new THREE.Mesh(
    new THREE.SphereGeometry(0.056, 18, 14),
    new THREE.MeshPhysicalMaterial({ color: 0x16181a, roughness: 0.08, metalness: 0.45, clearcoat: 1 })
  );
  cctvDome.position.set(0.018, -0.045, -0.018);
  cctvGroup.add(cctvBase, cctvRing, cctvDome);
  scene.add(cctvGroup);

  // ---- Upgraded Dark-Bronze 3-Blade Ceiling Fan (Photo 2!) ----
  const fanMount = new THREE.Group();
  fanMount.position.set(0.18, height - 0.01, -0.95);
  const fanMat = new THREE.MeshStandardMaterial({ color: 0x3b281f, metalness: 0.62, roughness: 0.28 });
  const fanTrimMat = new THREE.MeshStandardMaterial({ color: 0x8b6c3e, metalness: 0.78, roughness: 0.26 });

  const topCup = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.03, 0.075, 18), fanMat);
  topCup.position.y = -0.038;
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.44, 12), fanMat);
  rod.position.y = -0.25;
  fanMount.add(topCup, rod);

  const fanSpinner = new THREE.Group();
  fanSpinner.position.y = -0.47;
  const hubCup = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.085, 0.06, 20), fanMat);
  hubCup.position.y = 0.05;
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.135, 0.068, 28), fanMat);
  const hubRing = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.008, 8, 28), fanTrimMat);
  hubRing.rotation.x = Math.PI / 2;
  hubRing.position.y = -0.025;
  fanSpinner.add(hubCup, hub, hubRing);

  for (let i = 0; i < 3; i++) {
    const arm = new THREE.Group();
    arm.rotation.y = (i / 3) * Math.PI * 2;
    const shank = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.018, 0.06), fanMat);
    shank.position.set(0.18, 0, 0);
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.009, 0.118), fanMat);
    blade.position.set(0.54, 0.002, 0);
    blade.rotation.x = 0.085;
    arm.add(shank, blade);
    fanSpinner.add(arm);
  }
  fanMount.add(fanSpinner);
  scene.add(fanMount);
  fans.push(fanSpinner);

  // ---- Front Entrance: Partially Raised Corrugated Metal Shutter + Exterior Awning (Photo 1!) ----
  const shutterHeader = new THREE.Mesh(
    new THREE.BoxGeometry(width - 0.18, 0.9, 0.14),
    new THREE.MeshStandardMaterial({ map: shutterTex, roughness: 0.56, metalness: 0.52 })
  );
  shutterHeader.position.set(0, height - 0.45, halfD - 0.04);
  const shutterLip = new THREE.Mesh(
    new THREE.BoxGeometry(width - 0.18, 0.13, 0.18),
    new THREE.MeshStandardMaterial({ color: 0x67745d, roughness: 0.68, metalness: 0.35 })
  );
  shutterLip.position.set(0, height - 0.92, halfD - 0.05);
  scene.add(shutterHeader, shutterLip);

  // Slanted exterior corrugated awning outside entrance
  const awning = new THREE.Mesh(
    new THREE.BoxGeometry(width + 0.4, 0.04, 1.35),
    new THREE.MeshStandardMaterial({ color: 0x847e73, roughness: 0.65, metalness: 0.4 })
  );
  awning.position.set(0, height - 1.05, halfD + 0.62);
  awning.rotation.x = 0.18;
  scene.add(awning);

  const nightSky = new THREE.Mesh(
    new THREE.PlaneGeometry(width + 5, height + 2),
    new THREE.MeshBasicMaterial({ color: 0x0e1d35 })
  );
  nightSky.rotation.y = Math.PI;
  nightSky.position.set(0, height / 2, halfD + 3.0);
  scene.add(nightSky);

  const streetGlow = new THREE.Mesh(
    new THREE.PlaneGeometry(width + 5, 2.8),
    new THREE.MeshBasicMaterial({ color: 0x2c4a6e })
  );
  streetGlow.rotation.x = -Math.PI / 2;
  streetGlow.position.set(0, 0.01, halfD + 1.5);
  scene.add(streetGlow);

  const streetBoard = new THREE.Mesh(
    new THREE.PlaneGeometry(2.35, 1.08),
    new THREE.MeshBasicMaterial({ map: createStreetBoardTexture() })
  );
  streetBoard.rotation.y = Math.PI;
  streetBoard.position.set(0.45, 1.25, halfD + 2.82);
  scene.add(streetBoard);

  // ---- Concrete Back Staircase + Flush Stringer + Hanging Bare Bulb (Photo 2!) ----
  const stairGroup = new THREE.Group();
  stairGroup.position.set(-0.32, 0, -4.32);
  const concreteMat = new THREE.MeshStandardMaterial({ color: 0x625b50, roughness: 0.92 });
  const riserMat = new THREE.MeshStandardMaterial({ color: 0x453f36, roughness: 0.95 });
  for (let i = 0; i < 10; i++) {
    const step = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.22, 0.48), concreteMat);
    step.position.set(-0.88 + i * 0.22, 0.34 + i * 0.22, 0.02);
    const tread = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.04, 0.5), riserMat);
    tread.position.set(-0.88 + i * 0.22, 0.46 + i * 0.22, 0.02);
    stairGroup.add(step, tread);
  }
  // Grounded diagonal underside beam & painted stringer flush against stairs
  const stringer = new THREE.Mesh(
    new THREE.BoxGeometry(3.05, 0.14, 0.5),
    new THREE.MeshStandardMaterial({ color: 0x8a8172, roughness: 0.85 })
  );
  stringer.position.set(0.14, 1.32, 0.02);
  stringer.rotation.z = 0.785;
  stairGroup.add(stringer);

  // Hanging stairwell bulb on wire cord
  const bulbCord = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.48, 8), new THREE.MeshBasicMaterial({ color: 0x1c1c1c }));
  bulbCord.position.set(0.22, 2.74, 0.42);
  const stairBulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.048, 12, 12),
    new THREE.MeshBasicMaterial({ color: 0xfff3cb })
  );
  stairBulb.position.set(0.22, 2.48, 0.42);
  const stairLight = new THREE.PointLight(0xffdba0, 2.8, 4.6);
  stairLight.position.set(0.22, 2.38, 0.56);
  stairGroup.add(bulbCord, stairBulb, stairLight);
  scene.add(stairGroup);

  // ---- Left Wall Full-Height Red Display Shelves (Photos 1 & 2!) ----
  const shelfStartZ = -2.45;
  const shelfEndZ = 4.25;
  const shelfLen = shelfEndZ - shelfStartZ;
  const shelfCenterZ = (shelfStartZ + shelfEndZ) / 2;
  const shelfDepth = 0.38;
  const shelfBottom = 0.9;
  const shelfTop = 2.48;
  const shelfUnit = new THREE.Group();
  shelfUnit.position.set(-halfW + shelfDepth / 2 + 0.02, 0, shelfCenterZ);

  const backPanel = new THREE.Mesh(
    new THREE.BoxGeometry(0.04, shelfTop - shelfBottom, shelfLen),
    new THREE.MeshStandardMaterial({ color: 0xf4ede0, roughness: 0.62 })
  );
  backPanel.position.set(-shelfDepth / 2 + 0.02, (shelfBottom + shelfTop) / 2, 0);
  shelfUnit.add(backPanel);

  const bays = 6;
  const bayLen = shelfLen / bays;
  for (let i = 0; i <= bays; i++) {
    const pz = -shelfLen / 2 + i * bayLen;
    const div = new THREE.Mesh(new THREE.BoxGeometry(shelfDepth, shelfTop - shelfBottom, 0.045), redShelfMat);
    div.position.set(0, (shelfBottom + shelfTop) / 2, pz);
    shelfUnit.add(div);
  }

  [0.92, 1.38, 1.84, 2.32, 2.48].forEach((sy, idx) => {
    const plank = new THREE.Mesh(new THREE.BoxGeometry(shelfDepth, 0.036, shelfLen), redShelfMat);
    plank.position.set(0, sy, 0);
    shelfUnit.add(plank);
    if (idx < 4) {
      const inner = new THREE.Mesh(
        new THREE.BoxGeometry(shelfDepth - 0.04, 0.038, shelfLen - 0.02),
        new THREE.MeshStandardMaterial({ color: 0xefe7d9, roughness: 0.48 })
      );
      inner.position.set(-0.01, sy + 0.002, 0);
      shelfUnit.add(inner);
    }
  });

  // Electrical switchboard below front shelf (Photo 1!)
  const switchFrame = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.46, 0.52), new THREE.MeshStandardMaterial({ color: 0x262120 }));
  switchFrame.position.set(-0.07, 0.62, 2.08);
  const switchFace = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.42, 0.48), new THREE.MeshStandardMaterial({ color: 0xeee9df, roughness: 0.42 }));
  switchFace.position.set(-0.06, 0.62, 2.08);
  shelfUnit.add(switchFrame, switchFace);
  for (let r = 0; r < 2; r++) {
    for (let c = 0; c < 4; c++) {
      const sw = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.06, 0.05), new THREE.MeshStandardMaterial({ color: 0x3b3533 }));
      sw.position.set(0.015, 0.54 + r * 0.14, 1.94 + c * 0.09);
      shelfUnit.add(sw);
    }
  }

  // Labeled Mirinda, 7UP & Pepsi rows along the very top of the red shelves!
  for (let i = 0; i < 6; i++) addLabeledBottle(shelfUnit, 0.04, shelfTop + 0.02, 2.18 + i * 0.155, '#f27813', '#1e8a38', mirindaLabel, 0.96);
  for (let i = 0; i < 6; i++) addLabeledBottle(shelfUnit, 0.04, shelfTop + 0.02, 1.16 + i * 0.155, '#2b9c46', '#195e28', sevenUpLabel, 0.96);
  for (let i = 0; i < 7; i++) addLabeledBottle(shelfUnit, 0.04, shelfTop + 0.02, -3.1 + i * 0.155, '#191a2e', '#c9212a', pepsiLabel, 0.96);

  // Clear plastic murukku pillow bag helper (visible golden torus rings inside!)
  const ringMat = new THREE.MeshStandardMaterial({ color: 0xd9a74c, roughness: 0.62 });
  const bagPlasticMat = new THREE.MeshPhysicalMaterial({
    color: 0xfffaf0,
    roughness: 0.14,
    clearcoat: 0.75,
    transparent: true,
    opacity: 0.32,
  });
  const makeMurukkuBag = () => {
    const g = new THREE.Group();
    const wrap = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.23, 0.26), bagPlasticMat);
    g.add(wrap);
    for (let r = 0; r < 6; r++) {
      const mRing = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.017, 7, 14), ringMat);
      mRing.position.set(((r % 2) - 0.5) * 0.08, -0.05 + Math.floor(r / 2) * 0.06, ((r % 3) - 1) * 0.06);
      mRing.rotation.set(0.35 * r, 0.8 * r, 0.2);
      g.add(mRing);
    }
    return g;
  };

  const darkFantasyMat = new THREE.MeshStandardMaterial({ map: createPackLabelTexture('DARK', '#33110f', '#c92323', 'FANTASY'), roughness: 0.32 });
  const munchMat = new THREE.MeshStandardMaterial({ map: createPackLabelTexture('HIDE&SEEK', '#2a1c2e', '#b57b28', 'BISCUITS'), roughness: 0.34 });
  const waferMat = new THREE.MeshStandardMaterial({ map: createPackLabelTexture('ROLLS', '#c99b18', '#b82522', 'SPECIAL'), roughness: 0.28, metalness: 0.28 });
  const greenMat = new THREE.MeshStandardMaterial({ map: createPackLabelTexture('CREAM', '#288f38', '#d9f0c2', 'PACK'), roughness: 0.38 });
  const blueMat = new THREE.MeshStandardMaterial({ map: createPackLabelTexture('COOKIES', '#1e5ba6', '#e0f0ff', 'PACK'), roughness: 0.38 });

  // Bay 5 (closest to shutter)
  const b5Z = shelfLen / 2 - bayLen * 0.5;
  for (let i = 0; i < 6; i++) {
    const roll = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.39, 0.11), waferMat);
    roll.position.set(0.06, 2.08, b5Z - 0.34 + i * 0.12);
    shelfUnit.add(roll);
  }
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      const df = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.11, 0.19), darkFantasyMat);
      df.position.set(0.06, 1.92 + r * 0.12, b5Z - 1.2 + c * 0.22);
      shelfUnit.add(df);
    }
  }
  for (let i = 0; i < 4; i++) {
    const gBox = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.08, 0.24), greenMat);
    gBox.position.set(0.06, 1.44 + i * 0.088, b5Z - 0.1);
    const bBox = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.12, 0.22), blueMat);
    bBox.position.set(0.06, 1.02 + (i % 2) * 0.13, b5Z - 0.2 + i * 0.14);
    shelfUnit.add(gBox, bBox);
  }

  for (let b = 0; b < 5; b++) {
    const bz = -shelfLen / 2 + bayLen * (b + 0.5);
    if (b === 4) {
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 4; c++) {
          const box = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.11, 0.18), c % 2 === 0 ? darkFantasyMat : munchMat);
          box.position.set(0.07, 1.45 + r * 0.12, bz - 0.34 + c * 0.22);
          shelfUnit.add(box);
        }
      }
      for (let w = 0; w < 3; w++) {
        addLabeledBottle(shelfUnit, 0.06, 0.94, bz - 0.24 + w * 0.19, '#b8e2f8', '#0c7c7b', waterLabel, 0.94);
      }
    } else {
      // Varied authentic left-shelf stocking (murukku bags, biscuit stacks, jars, rusks!)
      for (let lvl = 0; lvl < 3; lvl++) {
        const sy = 1.07 + lvl * 0.45;
        if (b === 1 && lvl === 1) {
          // Stacked colorful biscuit boxes
          for (let r = 0; r < 3; r++) {
            for (let c = 0; c < 4; c++) {
              const bx = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.1, 0.2), c % 2 === 0 ? blueMat : greenMat);
              bx.position.set(0.06, sy - 0.08 + r * 0.11, bz - 0.34 + c * 0.22);
              shelfUnit.add(bx);
            }
          }
        } else if (b === 2 && lvl === 2) {
          // Clear candy/snack jars with red lids
          for (let j = 0; j < 3; j++) {
            const jar = new THREE.Mesh(
              new THREE.CylinderGeometry(0.085, 0.085, 0.26, 16),
              new THREE.MeshPhysicalMaterial({ color: j === 1 ? '#d98a2b' : '#b8422b', roughness: 0.22, clearcoat: 0.8 })
            );
            jar.position.set(0.06, sy, bz - 0.26 + j * 0.26);
            const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.045, 16), redShelfMat);
            lid.position.set(0.06, sy + 0.145, bz - 0.26 + j * 0.26);
            shelfUnit.add(jar, lid);
          }
        } else if (b === 0 && lvl !== 1) {
          // Wafer rolls & dark fantasy stacks near back corner
          for (let c = 0; c < 4; c++) {
            const box = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.22, 0.18), c % 2 === 0 ? darkFantasyMat : waferMat);
            box.position.set(0.06, sy - 0.01, bz - 0.32 + c * 0.22);
            shelfUnit.add(box);
          }
        } else {
          for (let k = 0; k < 3; k++) {
            const bag = makeMurukkuBag();
            bag.position.set(0.06, sy, bz - 0.28 + k * 0.28);
            bag.rotation.y = (k - 1) * 0.14;
            shelfUnit.add(bag);
          }
        }
      }
    }
  }
  scene.add(shelfUnit);

  const addShelfHitZone = (productId, zStart, zEnd, yCenter, focusZ) => {
    const product = PRODUCTS.find((p) => p.id === productId);
    const len = zEnd - zStart;
    const hit = new THREE.Mesh(
      new THREE.BoxGeometry(0.45, 1.52, len),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
    );
    hit.position.set(-halfW + 0.28, yCenter, (zStart + zEnd) / 2);
    const glow = new THREE.Mesh(
      new THREE.BoxGeometry(0.02, 1.48, len - 0.06),
      new THREE.MeshStandardMaterial({ color: THEME_COLORS.goldBright, emissive: THEME_COLORS.goldBright, emissiveIntensity: 0, transparent: true, opacity: 0 })
    );
    glow.position.set(-halfW + 0.44, yCenter, (zStart + zEnd) / 2);
    scene.add(hit, glow);
    registerInteractable(product, hit, glow, [0.48, 1.58, focusZ], [-halfW + 0.22, 1.58, (zStart + zEnd) / 2]);
  };
  addShelfHitZone('bakery-rusks', -2.4, -0.35, 1.68, -1.2);
  addShelfHitZone('murukku-packs', -0.35, 1.85, 1.68, 0.8);
  addShelfHitZone('dark-fantasy-biscuits', 1.85, 4.15, 1.68, 2.85);

  // ---- Front Black-Granite Entrance Counter End (Spinning Lollipop Stand + 2L Drinks, Photo 1!) ----
  const endCounter = new THREE.Group();
  endCounter.position.set(-1.12, 0, 3.05);
  const endBase = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.88, 1.15), redShelfMat);
  endBase.position.y = 0.44;
  const endTop = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.06, 1.2), graniteMat);
  endTop.position.y = 0.91;
  endCounter.add(endBase, endTop);

  // Slowly spinning lollipop rack!
  const standBase = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.03, 18), new THREE.MeshStandardMaterial({ color: 0xe33e62, roughness: 0.3 }));
  standBase.position.set(0.06, 0.955, 0.14);
  const standSpinner = new THREE.Group();
  standSpinner.position.set(0.06, 0.97, 0.14);
  const standPole = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.56, 12), steelMat);
  standPole.position.y = 0.28;
  const topSign = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.02, 22), new THREE.MeshStandardMaterial({ color: 0xff6f91, roughness: 0.35 }));
  topSign.rotation.z = Math.PI / 2;
  topSign.rotation.y = Math.PI / 2;
  topSign.position.y = 0.56;
  standSpinner.add(standPole, topSign);
  const popColors = ['#ff4e50', '#f9d423', '#49a078', '#2f80ed', '#ff6ec7', '#ffa726'];
  for (let l = 0; l < 24; l++) {
    const angle = (l / 8) * Math.PI * 2;
    const rowY = 0.14 + Math.floor(l / 8) * 0.11;
    const pop = new THREE.Mesh(
      new THREE.SphereGeometry(0.032, 12, 10),
      new THREE.MeshPhysicalMaterial({ color: popColors[l % popColors.length], roughness: 0.12, clearcoat: 0.9 })
    );
    pop.position.set(Math.cos(angle) * 0.075, rowY, Math.sin(angle) * 0.075);
    standSpinner.add(pop);
  }
  endCounter.add(standBase, standSpinner);
  spinners.push(standSpinner);

  addLabeledBottle(endCounter, -0.14, 0.94, -0.22, '#191a2e', '#c9212a', pepsiLabel, 1.32);
  addLabeledBottle(endCounter, -0.01, 0.94, -0.32, '#2b9c46', '#195e28', sevenUpLabel, 1.24);
  addLabeledBottle(endCounter, 0.12, 0.94, -0.22, '#f27813', '#1e8a38', mirindaLabel, 1.38);
  addLabeledBottle(endCounter, 0.24, 0.94, -0.36, '#b8e2f8', '#0c7c7b', waterLabel, 1.3);

  const dmBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 0.14, 0.2),
    new THREE.MeshStandardMaterial({ map: createPackLabelTexture('DAIRY', '#3b1764', '#f4c430', 'MILK'), roughness: 0.28 })
  );
  dmBox.position.set(-0.08, 1.01, -0.46);
  endCounter.add(dmBox);
  scene.add(endCounter);

  const lolliProduct = PRODUCTS.find((p) => p.id === 'lollipops-chocolates');
  const endHit = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.85, 1.22), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
  endHit.position.set(-1.12, 1.25, 3.05);
  const endGlow = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.03, 1.22), new THREE.MeshStandardMaterial({ color: THEME_COLORS.goldBright, emissive: THEME_COLORS.goldBright, emissiveIntensity: 0, transparent: true, opacity: 0 }));
  endGlow.position.set(-1.12, 0.95, 3.05);
  scene.add(endHit, endGlow);
  registerInteractable(lolliProduct, endHit, endGlow, [0.42, 1.56, 3.05], [-1.12, 1.18, 3.05]);

  // ---- Long Frameless Clear-Glass Sweet Display Counter (Center-Left, Photos 1 & 2!) ----
  const cStartZ = -2.2;
  const cEndZ = 2.45;
  const cLen = cEndZ - cStartZ;
  const cCenterZ = (cStartZ + cEndZ) / 2;
  const cDepth = 0.86;
  const cX = -0.78;
  const baseH = 0.24;
  const glassH = 0.82;
  const counterTopY = baseH + glassH;

  const counterGroup = new THREE.Group();
  counterGroup.position.set(cX, 0, cCenterZ);

  const skirt = new THREE.Mesh(new THREE.BoxGeometry(cDepth, baseH, cLen), redShelfMat);
  skirt.position.y = baseH / 2;
  const deck = new THREE.Mesh(new THREE.BoxGeometry(cDepth, 0.03, cLen), steelMat);
  deck.position.y = baseH + 0.015;
  deck.receiveShadow = true;
  const midShelf = new THREE.Mesh(new THREE.BoxGeometry(cDepth - 0.08, 0.018, cLen - 0.08), glassMat);
  midShelf.position.y = baseH + 0.42;
  counterGroup.add(skirt, deck, midShelf);

  // Inner showcase LED strip tucked underneath the top glass (illuminating peda rows!)
  const caseLed = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.016, cLen - 0.1), ledMat);
  caseLed.position.set(cDepth / 2 - 0.06, counterTopY - 0.014, 0);
  counterGroup.add(caseLed);

  const frontGlass = new THREE.Mesh(new THREE.PlaneGeometry(cLen, glassH), glassMat);
  frontGlass.rotation.y = Math.PI / 2;
  frontGlass.position.set(cDepth / 2, baseH + glassH / 2, 0);
  const topGlass = new THREE.Mesh(new THREE.PlaneGeometry(cDepth, cLen), glassMat);
  topGlass.rotation.x = -Math.PI / 2;
  topGlass.position.set(0, counterTopY, 0);
  const nearEndGlass = new THREE.Mesh(new THREE.PlaneGeometry(cDepth, glassH), glassMat);
  nearEndGlass.position.set(0, baseH + glassH / 2, cLen / 2);
  counterGroup.add(frontGlass, topGlass, nearEndGlass);

  // Green-tinted tempered glass corner seams + chrome corner clamp brackets!
  const frontTopSeam = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.016, cLen), glassEdgeMat);
  frontTopSeam.position.set(cDepth / 2, counterTopY, 0);
  const frontNearSeam = new THREE.Mesh(new THREE.BoxGeometry(0.016, glassH, 0.016), glassEdgeMat);
  frontNearSeam.position.set(cDepth / 2, baseH + glassH / 2, cLen / 2);
  counterGroup.add(frontTopSeam, frontNearSeam);

  [-cLen / 2 + 0.02, -cLen / 4, 0, cLen / 4, cLen / 2 - 0.02].forEach((cz) => {
    const clamp = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.042, 0.042), steelMat);
    clamp.position.set(cDepth / 2, counterTopY, cz);
    counterGroup.add(clamp);
  });

  // Populate 10 sweet trays (Yellow Peda & White Milk Peda prominently right up front!)
  const counterSweets = PRODUCTS.filter((p) => p.zone === 'counter-main');
  const trayCols = 5;
  const traySlotLen = (cLen - 0.36) / trayCols;
  counterSweets.forEach((product, idx) => {
    const col = idx % trayCols;
    const tier = Math.floor(idx / trayCols);
    const localZ = cLen / 2 - 0.48 - col * traySlotLen;
    const localY = tier === 0 ? baseH + 0.44 : baseH + 0.04;
    const localX = -0.02;

    const tray = buildSweetTray(product, Math.min(0.72, traySlotLen - 0.08), 0.58);
    tray.rotation.y = Math.PI / 2;
    tray.position.set(localX, localY, localZ);
    counterGroup.add(tray);

    const lTex = createTrayLabelTexture(product.name);
    const label = new THREE.Mesh(
      new THREE.BoxGeometry(0.012, 0.082, 0.34),
      new THREE.MeshStandardMaterial({ map: lTex, roughness: 0.36 })
    );
    label.position.set(cDepth / 2 - 0.045, localY + 0.082, localZ);
    counterGroup.add(label);

    const halo = new THREE.Mesh(
      new THREE.BoxGeometry(0.68, 0.025, Math.min(0.76, traySlotLen - 0.04)),
      new THREE.MeshStandardMaterial({ color: THEME_COLORS.goldBright, emissive: THEME_COLORS.goldBright, emissiveIntensity: 0, transparent: true, opacity: 0 })
    );
    halo.position.set(localX, localY - 0.01, localZ);
    counterGroup.add(halo);

    const hit = new THREE.Mesh(
      new THREE.BoxGeometry(0.72, 0.28, Math.min(0.76, traySlotLen - 0.04)),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
    );
    hit.position.set(localX, localY + 0.12, localZ);
    counterGroup.add(hit);

    const worldLook = new THREE.Vector3(cX + localX, localY + 0.08, cCenterZ + localZ);
    const worldFocus = new THREE.Vector3(cX + 1.24, localY + 0.56, cCenterZ + localZ + 0.22);
    registerInteractable(product, hit, halo, [worldFocus.x, worldFocus.y, worldFocus.z], [worldLook.x, worldLook.y, worldLook.z]);
  });

  // ---- On Top of Counter: Stainless Steel Crispy Onion Pakoda Pile + Curry Leaves (Photos 1 & 2!) ----
  const pakodaTex = createGranularFoodTexture('#8c4c1e', '#4d240b', '#be752b', 600);
  const pakodaMat = new THREE.MeshStandardMaterial({ map: pakodaTex, roughness: 0.86 });
  const curryLeafMat = new THREE.MeshStandardMaterial({ color: 0x2e6622, roughness: 0.62 });
  const pakodaGroup = new THREE.Group();
  const pakodaZ = cLen / 2 - 0.56;
  pakodaGroup.position.set(0.02, counterTopY + 0.02, pakodaZ);
  const pTray = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.036, 0.68), steelMat);
  pakodaGroup.add(pTray);
  // 42 crispy organic pakoda nuggets heaped high
  for (let i = 0; i < 42; i++) {
    const r = 0.038 + (i % 4) * 0.014;
    const nugget = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 0), pakodaMat);
    const ring = (i / 42);
    const angle = i * 2.39996;
    const rad = Math.sqrt(ring) * 0.24;
    const py = 0.04 + (1 - ring) * 0.14 + (i % 3) * 0.018;
    nugget.position.set(Math.cos(angle) * rad * 0.92, py, Math.sin(angle) * rad * 1.1);
    nugget.rotation.set(i * 0.7, i * 1.1, i * 0.4);
    nugget.scale.set(1.25, 0.68, 0.95);
    pakodaGroup.add(nugget);
  }
  // Crispy dark-green curry leaves scattered on top
  for (let l = 0; l < 14; l++) {
    const leaf = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.008, 0.022), curryLeafMat);
    const a = l * 2.2;
    leaf.position.set(Math.cos(a) * 0.14, 0.175 + (l % 3) * 0.015, Math.sin(a) * 0.16);
    leaf.rotation.set(0.2 * (l % 3), a, 0.18);
    pakodaGroup.add(leaf);
  }
  counterGroup.add(pakodaGroup);

  const pakodaProduct = PRODUCTS.find((p) => p.id === 'onion-pakoda');
  const pakodaHit = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.34, 0.72), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
  pakodaHit.position.set(0.02, counterTopY + 0.14, pakodaZ);
  const pakodaGlow = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.025, 0.72), new THREE.MeshStandardMaterial({ color: THEME_COLORS.goldBright, emissive: THEME_COLORS.goldBright, emissiveIntensity: 0, transparent: true, opacity: 0 }));
  pakodaGlow.position.set(0.02, counterTopY + 0.015, pakodaZ);
  counterGroup.add(pakodaHit, pakodaGlow);
  registerInteractable(pakodaProduct, pakodaHit, pakodaGlow, [cX + 1.22, counterTopY + 0.62, cCenterZ + pakodaZ + 0.32], [cX, counterTopY + 0.12, cCenterZ + pakodaZ]);

  // ---- On Top of Counter: 3 Sloped Clear Acrylic Hinged Bins with Red Base (Photos 1 & 2!) ----
  const binShape = new THREE.Shape();
  binShape.moveTo(-0.34, 0);
  binShape.lineTo(0.34, 0);
  binShape.lineTo(0.34, 0.13);
  binShape.lineTo(0.14, 0.3);
  binShape.lineTo(-0.34, 0.32);
  binShape.closePath();
  const binGeo = new THREE.ExtrudeGeometry(binShape, { depth: 0.62, bevelEnabled: false });
  binGeo.center();

  const binSpecs = [
    { id: 'omapodi-sev', z: 0.72, fill: '#ecc63e', fleckA: '#c99f18', fleckB: '#f7de68' },
    { id: 'kara-boondi', z: -0.02, fill: '#d88b1e', fleckA: '#8f3b14', fleckB: '#e8ae38' },
    { id: 'madras-mixture', z: -0.76, fill: '#d8a632', fleckA: '#2f6e27', fleckB: '#9e4419' },
  ];
  binSpecs.forEach((spec) => {
    const binGroup = new THREE.Group();
    binGroup.position.set(-0.02, counterTopY, spec.z);

    const redBase = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.11, 0.64), redShelfMat);
    redBase.position.y = 0.055;
    binGroup.add(redBase);

    const fillTex = createGranularFoodTexture(spec.fill, spec.fleckA, spec.fleckB, 640);
    const fillMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.6, 0.16, 0.56),
      new THREE.MeshStandardMaterial({ map: fillTex, roughness: 0.88 })
    );
    fillMesh.position.set(-0.01, 0.14, 0);
    fillMesh.rotation.z = -0.18;
    binGroup.add(fillMesh);

    const acrylicLid = new THREE.Mesh(binGeo, acrylicMat);
    acrylicLid.position.y = 0.16;
    const handle = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.02, 0.14), steelMat);
    handle.position.set(0.24, 0.22, 0);
    const hinge = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.42, 10), steelMat);
    hinge.rotation.x = Math.PI / 2;
    hinge.position.set(-0.31, 0.31, 0);
    binGroup.add(acrylicLid, handle, hinge);
    counterGroup.add(binGroup);

    const bProd = PRODUCTS.find((p) => p.id === spec.id);
    const bHit = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.38, 0.66), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
    bHit.position.set(-0.02, counterTopY + 0.18, spec.z);
    const bGlow = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.025, 0.66), new THREE.MeshStandardMaterial({ color: THEME_COLORS.goldBright, emissive: THEME_COLORS.goldBright, emissiveIntensity: 0, transparent: true, opacity: 0 }));
    bGlow.position.set(-0.02, counterTopY + 0.01, spec.z);
    counterGroup.add(bHit, bGlow);
    registerInteractable(bProd, bHit, bGlow, [cX + 1.24, counterTopY + 0.66, cCenterZ + spec.z + 0.24], [cX, counterTopY + 0.18, cCenterZ + spec.z]);
  });

  // Back of counter: UPI QR standee, digital weighing scale & stacked Bisleri bottles (Photo 2!)
  const qrStand = new THREE.Mesh(
    new THREE.BoxGeometry(0.025, 0.28, 0.2),
    new THREE.MeshStandardMaterial({ map: createQrStandeeTexture(), roughness: 0.36 })
  );
  qrStand.position.set(0.18, counterTopY + 0.14, -1.32);
  counterGroup.add(qrStand);

  const scaleBase = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.06, 0.3), new THREE.MeshStandardMaterial({ color: 0xe6e4de, roughness: 0.35 }));
  scaleBase.position.set(-0.05, counterTopY + 0.03, -1.72);
  const scalePlate = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.015, 0.28), steelMat);
  scalePlate.position.set(-0.05, counterTopY + 0.068, -1.72);
  const scalePole = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.34, 0.03), steelMat);
  scalePole.position.set(-0.18, counterTopY + 0.2, -1.72);
  const scaleScreen = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.12, 0.18), new THREE.MeshStandardMaterial({ color: 0x16241d, emissive: 0x185a30, emissiveIntensity: 0.4 }));
  scaleScreen.position.set(-0.18, counterTopY + 0.38, -1.72);
  counterGroup.add(scaleBase, scalePlate, scalePole, scaleScreen);

  for (let i = 0; i < 4; i++) {
    addLabeledBottle(counterGroup, -0.14, counterTopY, -1.96 - i * 0.13, '#b8e2f8', '#0c7c7b', waterLabel, 0.92);
  }
  scene.add(counterGroup);

  // ---- Upgraded Back-Right Illuminated Haier Glass-Door Chiller Fridge (Photo 2!) ----
  const fridgeGroup = new THREE.Group();
  fridgeGroup.position.set(1.22, 0, -3.1);

  const fW = 0.9;
  const fH = 2.04;
  const fD = 0.7;
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x2a2d32, metalness: 0.58, roughness: 0.28 });

  // Main rear body
  const fBody = new THREE.Mesh(new THREE.BoxGeometry(fW, fH, fD * 0.55), frameMat);
  fBody.position.set(0, fH / 2, -0.16);
  fridgeGroup.add(fBody);

  // Lower compressor housing with realistic louvered grille
  const fBase = new THREE.Mesh(new THREE.BoxGeometry(fW, 0.36, fD), frameMat);
  fBase.position.set(0, 0.18, 0.04);
  const grille = new THREE.Mesh(
    new THREE.PlaneGeometry(fW - 0.1, 0.26),
    new THREE.MeshStandardMaterial({ map: createLouverGrilleTexture(), roughness: 0.5 })
  );
  grille.position.set(0, 0.18, fD / 2 + 0.045);
  fridgeGroup.add(fBase, grille);

  // Bright backlit cool-blue interior wall
  const fInterior = new THREE.Mesh(
    new THREE.BoxGeometry(fW - 0.1, fH - 0.62, 0.04),
    new THREE.MeshStandardMaterial({ color: 0xe6f6ff, emissive: 0x72caff, emissiveIntensity: 0.85, roughness: 0.18 })
  );
  fInterior.position.set(0, 1.07, 0.05);
  fridgeGroup.add(fInterior);

  // Side vertical LED light tubes inside chiller
  const fLedMat = new THREE.MeshBasicMaterial({ color: 0xeaf8ff });
  [-fW / 2 + 0.06, fW / 2 - 0.06].forEach((lx) => {
    const tube = new THREE.Mesh(new THREE.BoxGeometry(0.02, fH - 0.68, 0.02), fLedMat);
    tube.position.set(lx, 1.08, 0.34);
    fridgeGroup.add(tube);
  });

  // Flush illuminated "Haier" top canopy header at front door plane!
  const canopyBox = new THREE.Mesh(new THREE.BoxGeometry(fW, 0.28, fD), frameMat);
  canopyBox.position.set(0, fH - 0.14, 0.04);
  const haierHeader = new THREE.Mesh(
    new THREE.PlaneGeometry(fW - 0.06, 0.22),
    new THREE.MeshStandardMaterial({ map: createHaierHeaderTexture(), emissive: 0x5ea8e5, emissiveIntensity: 0.45 })
  );
  haierHeader.position.set(0, fH - 0.14, fD / 2 + 0.045);
  fridgeGroup.add(canopyBox, haierHeader);

  // 4 chrome shelves with celebration cakes & labeled drinks
  const fShelves = [0.58, 0.96, 1.32, 1.62];
  fShelves.forEach((sy) => {
    const sh = new THREE.Mesh(new THREE.BoxGeometry(fW - 0.12, 0.018, 0.34), steelMat);
    sh.position.set(0, sy, 0.21);
    fridgeGroup.add(sh);
  });

  const cakeProd = PRODUCTS.find((p) => p.id === 'celebration-cake');
  const cake1 = createSweetMesh('cake', '#e3f1fa', '#1e78b4');
  cake1.scale.setScalar(0.68);
  cake1.position.set(-0.2, fShelves[1] + 0.06, 0.22);
  const cake2 = createSweetMesh('cake', '#f7f4f0', '#2b4f8c');
  cake2.scale.setScalar(0.66);
  cake2.position.set(0.2, fShelves[1] + 0.06, 0.22);
  const cake3 = createSweetMesh('cake', '#ebf5fc', '#1a689e');
  cake3.scale.setScalar(0.7);
  cake3.position.set(0, fShelves[2] + 0.062, 0.22);
  fridgeGroup.add(cake1, cake2, cake3);

  const drinkProd = PRODUCTS.find((p) => p.id === 'bottled-drinks');
  addLabeledBottle(fridgeGroup, -0.28, fShelves[0] + 0.01, 0.22, '#f27813', '#1e8a38', mirindaLabel, 0.98);
  addLabeledBottle(fridgeGroup, -0.1, fShelves[0] + 0.01, 0.22, '#2b9c46', '#195e28', sevenUpLabel, 0.98);
  addLabeledBottle(fridgeGroup, 0.08, fShelves[0] + 0.01, 0.22, '#191a2e', '#c9212a', pepsiLabel, 0.98);
  addLabeledBottle(fridgeGroup, 0.26, fShelves[0] + 0.01, 0.22, '#b8e2f8', '#0c7c7b', waterLabel, 0.98);

  // Full framed glass door + vertical chrome handle
  const doorZ = fD / 2 + 0.04;
  const fDoorGlass = new THREE.Mesh(new THREE.PlaneGeometry(fW - 0.1, fH - 0.68), glassMat);
  fDoorGlass.position.set(0, 1.06, doorZ);
  const fSideL = new THREE.Mesh(new THREE.BoxGeometry(0.05, fH - 0.64, 0.36), frameMat);
  fSideL.position.set(-fW / 2 + 0.025, 1.06, 0.22);
  const fSideR = fSideL.clone();
  fSideR.position.x = fW / 2 - 0.025;
  const fHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.68, 12), steelMat);
  fHandle.position.set(-fW / 2 + 0.045, 1.12, doorZ + 0.032);
  fridgeGroup.add(fDoorGlass, fSideL, fSideR, fHandle);

  const cakeHit = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.85, 0.45), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
  cakeHit.position.set(0, 1.32, 0.22);
  const cakeGlow = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.8, 0.02), new THREE.MeshStandardMaterial({ color: 0x9ce3ff, emissive: 0x56c7ff, emissiveIntensity: 0, transparent: true, opacity: 0 }));
  cakeGlow.position.set(0, 1.32, doorZ + 0.01);
  const drinkHit = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.65, 0.45), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
  drinkHit.position.set(0, 0.72, 0.22);
  const drinkGlow = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.6, 0.02), new THREE.MeshStandardMaterial({ color: 0x9ce3ff, emissive: 0x56c7ff, emissiveIntensity: 0, transparent: true, opacity: 0 }));
  drinkGlow.position.set(0, 0.72, doorZ + 0.01);
  fridgeGroup.add(cakeHit, cakeGlow, drinkHit, drinkGlow);

  registerInteractable(cakeProd, cakeHit, cakeGlow, [1.08, 1.36, -0.96], [1.22, 1.26, -2.75]);
  registerInteractable(drinkProd, drinkHit, drinkGlow, [1.08, 1.0, -0.96], [1.22, 0.72, -2.75]);
  scene.add(fridgeGroup);

  // ---- Printed Drink Carton, Rounded Green Tote Bag & Shrink-Wrapped Water Pack (Photo 2!) ----
  const cartonTex = createPackLabelTexture('COLD DRINKS', '#b21f26', '#f2ce74', '12 × 1L');
  const redCarton = new THREE.Mesh(
    new THREE.BoxGeometry(0.45, 0.56, 0.62),
    new THREE.MeshStandardMaterial({ map: cartonTex, roughness: 0.62 })
  );
  redCarton.position.set(halfW - 0.28, 0.28, -1.65);
  const tape = new THREE.Mesh(
    new THREE.BoxGeometry(0.455, 0.015, 0.08),
    new THREE.MeshStandardMaterial({ color: 0xc9a876, roughness: 0.55 })
  );
  tape.position.set(halfW - 0.28, 0.565, -1.65);

  const bagGroup = new THREE.Group();
  bagGroup.position.set(halfW - 0.28, 0.56, -1.65);
  const greenBagMat = new THREE.MeshStandardMaterial({ color: 0x1b6d41, roughness: 0.82 });
  const bagBody = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.21, 0.34, 16), greenBagMat);
  bagBody.scale.set(0.95, 1, 1.2);
  bagBody.position.y = 0.17;
  const strapGeo = new THREE.TorusGeometry(0.11, 0.014, 8, 16, Math.PI);
  const strap1 = new THREE.Mesh(strapGeo, greenBagMat);
  strap1.position.set(-0.07, 0.33, 0);
  strap1.rotation.y = Math.PI / 2;
  const strap2 = strap1.clone();
  strap2.position.x = 0.07;
  bagGroup.add(bagBody, strap1, strap2);
  scene.add(redCarton, tape, bagGroup);

  const waterPack = new THREE.Group();
  waterPack.position.set(halfW - 0.26, 0, -0.92);
  for (let r = 0; r < 2; r++) {
    for (let c = 0; c < 3; c++) {
      addLabeledBottle(waterPack, -0.08 + r * 0.14, 0.01, -0.14 + c * 0.14, '#cceeff', '#0e6ca8', waterLabel, 1.02);
    }
  }
  const shrinkWrap = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.31, 0.44),
    new THREE.MeshPhysicalMaterial({ color: 0xeef8ff, roughness: 0.1, transparent: true, opacity: 0.22, clearcoat: 0.8 })
  );
  shrinkWrap.position.y = 0.16;
  waterPack.add(shrinkWrap);
  scene.add(waterPack);

  // ---- Quick-Jump Camera Viewpoints ----
  const zonePresets = {
    entrance: { pos: new THREE.Vector3(0.92, 1.56, 3.65), look: new THREE.Vector3(-0.15, 1.22, -1.8) },
    'counter-main': { pos: new THREE.Vector3(0.88, 1.38, 1.72), look: new THREE.Vector3(-0.78, 0.9, 1.05) },
    'counter-top': { pos: new THREE.Vector3(1.18, 1.72, 2.38), look: new THREE.Vector3(-0.78, 1.22, 0.58) },
    'shelf-left': { pos: new THREE.Vector3(0.95, 1.62, 1.75), look: new THREE.Vector3(-2.0, 1.68, 1.45) },
    fridge: { pos: new THREE.Vector3(1.06, 1.44, -0.62), look: new THREE.Vector3(1.22, 1.15, -2.75) },
    'front-shutter': { pos: new THREE.Vector3(0.75, 1.56, -0.2), look: new THREE.Vector3(-0.75, 1.55, 3.85) },
  };

  return { interactables, fans, spinners, zonePresets };
}
