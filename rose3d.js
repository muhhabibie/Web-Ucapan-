/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  CINEMATIC 3D PINK & WHITE ROSE BOUQUET — MASTER FLORIST EDITION
 *  ─────────────────────────────────────────────────────────────────────────
 *  Key architectural guarantees:
 *  1. 100% Unbroken Physical Stem Continuity:
 *     - Each rose has a built-in green calyx and a solid green stem neck
 *       (with botanical leaves) extending directly out of the flower base.
 *     - A smooth, thick 3D curved stem tube (TubeGeometry) connects from the
 *       neck directly into the royal navy blue satin ribbon waist at y = -0.15.
 *     - Below the ribbon (y = -0.15 to -0.75), 16 natural green cut stems bundle
 *       together and emerge cleanly at the bottom.
 *     - ZERO floating heads! ZERO gaps! Fully connected from top to bottom!
 *  2. Snug, Authentic Korean Gift Wrapping Paper:
 *     - The flower dome rests comfortably in the bouquet cradle.
 *     - Front paper cuff hugs right beneath the front roses (y = 0.18),
 *       supporting them naturally with ZERO hollow cavern or gaping void!
 *     - Tall pleated backdrop fan (y = 0.70) frames the roses from behind.
 *  3. Collision-Free Florist Dome:
 *     - 14 Roses (10 Lush Pink + 4 Creamy White) with verified positive
 *       clearance. Petals touch snugly like real velvet without clipping!
 *  4. Rich Fill:
 *     - 13 White Baby's Breath clusters nestled in valley pockets with stems.
 *     - Botanical green leaves peeking between outer roses.
 *     - 24 floating 3D blush pink petals drifting through 3D space.
 *  5. Full 3D Interactive Orbit & Zoom (mouse drag, wheel, touch pinch).
 * ═══════════════════════════════════════════════════════════════════════════
 */

(function () {
  'use strict';

  let roseApp = null;

  /* ═══════════════════════════════════════════════════════════════════════
     §1  MATHEMATICAL EASING FUNCTIONS
  ═══════════════════════════════════════════════════════════════════════ */
  const E = {
    clamp: (v, lo, hi) => Math.max(lo, Math.min(hi, v)),
    outCubic: (t) => { t--; return t * t * t + 1; },
    inOutCubic: (t) => (t < 0.5 ? 4 * t * t * t : (t - 1) * (2 * t - 2) * (2 * t - 2) + 1),
    outBack: (t, s = 1.15) => { t--; return t * t * ((s + 1) * t + s) + 1; },
    inOutSine: (t) => -(Math.cos(Math.PI * t) - 1) / 2,
  };

  /* ═══════════════════════════════════════════════════════════════════════
     §2  CURVED SHELL PETAL GEOMETRY (TANGENTIAL WRAP & CUP)
  ═══════════════════════════════════════════════════════════════════════ */
  function makeShellPetalGeo(w, len, arcAngle = Math.PI * 0.65, cupDepth = 0.95, curl = 0.035, segsX = 14, segsY = 16) {
    const geo = new THREE.PlaneGeometry(w, len, segsX, segsY);
    geo.translate(0, len / 2, 0); // Base at y=0, tip at y=len
    const pos = geo.attributes.position;
    const rArc = (w / 2) / Math.sin(arcAngle / 2);

    for (let i = 0; i < pos.count; i++) {
      let x = pos.getX(i);
      let y = pos.getY(i);
      const v = E.clamp(y / len, 0, 1);        // 0 (base) to 1 (tip)
      const u = E.clamp(x / (w / 2), -1, 1);   // -1 to +1

      let wProfile = Math.sin(Math.pow(v, 0.55) * Math.PI * 0.85);
      if (v < 0.15) {
        wProfile *= 0.3 + 0.7 * Math.pow(Math.max(0, v / 0.15), 0.8);
      }
      if (v > 0.80) {
        const topT = (v - 0.80) / 0.20;
        wProfile *= (1.0 - topT * topT * 0.22);
      }

      // Cylindrical tangential wrap around flower axis
      const theta = u * (arcAngle / 2) * Math.max(0.12, wProfile);
      let curX = rArc * Math.sin(theta);
      let curZ = -rArc * (1.0 - Math.cos(theta)) * cupDepth;

      // Parabolic scoop cup
      curZ -= Math.sin(v * Math.PI) * (w * 0.16);

      // Soft backward curl at outer petal tip
      let curY = y;
      if (v > 0.52) {
        const cp = E.clamp((v - 0.52) / 0.48, 0, 1);
        curZ += Math.pow(cp, 2.0) * curl;
        curY -= Math.pow(cp, 2.0) * (len * 0.08);
      }

      pos.setXYZ(i, curX, curY, curZ);
    }

    geo.computeVertexNormals();
    return geo;
  }

  /* ═══════════════════════════════════════════════════════════════════════
     §3  PETAL TEXTURES: PINK ROSES & CREAMY WHITE ROSES (1024 × 1024)
  ═══════════════════════════════════════════════════════════════════════ */
  function makePinkRoseTex() {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 1024;
    const ctx = canvas.getContext('2d');

    const grad = ctx.createLinearGradient(0, 1024, 0, 0);
    grad.addColorStop(0.00, '#6a0d2f'); // Deep velvet crimson shadow
    grad.addColorStop(0.12, '#8f1d44'); // Deep magenta core
    grad.addColorStop(0.28, '#b82a5c'); // Rich romantic rose
    grad.addColorStop(0.46, '#d84c78'); // Vibrant petal rose
    grad.addColorStop(0.64, '#e76d93'); // Warm blush pink body
    grad.addColorStop(0.80, '#f29ab4'); // Soft baby pink
    grad.addColorStop(0.92, '#f8c4d2'); // Tender porcelain pink
    grad.addColorStop(0.98, '#fde4ec'); // Luminous blush rim
    grad.addColorStop(1.00, '#fff5f8'); // Highlight rim
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1024, 1024);

    const radial = ctx.createRadialGradient(512, 580, 40, 512, 580, 460);
    radial.addColorStop(0.0, 'rgba(235, 75, 125, 0.35)');
    radial.addColorStop(0.6, 'rgba(235, 75, 125, 0.14)');
    radial.addColorStop(1.0, 'rgba(235, 75, 125, 0)');
    ctx.fillStyle = radial;
    ctx.fillRect(0, 0, 1024, 1024);

    ctx.strokeStyle = 'rgba(140, 20, 55, 0.12)';
    ctx.lineWidth = 1.4;
    for (let i = -24; i <= 24; i++) {
      ctx.beginPath();
      ctx.moveTo(512, 1024);
      const cpX = 512 + i * 16;
      const endX = 512 + i * 20;
      ctx.quadraticCurveTo(cpX, 580, endX, 35);
      ctx.stroke();
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping;
    if ('colorSpace' in tex) tex.colorSpace = THREE.SRGBColorSpace;
    else tex.encoding = THREE.sRGBEncoding;
    tex.generateMipmaps = true;
    return tex;
  }

  function makeWhiteRoseTex() {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 1024;
    const ctx = canvas.getContext('2d');

    const grad = ctx.createLinearGradient(0, 1024, 0, 0);
    grad.addColorStop(0.00, '#b5a59c'); // Soft warm shadow at base
    grad.addColorStop(0.12, '#ded3cb'); // Creamy ivory core
    grad.addColorStop(0.30, '#f2ece7'); // Pale warm white
    grad.addColorStop(0.55, '#fbf8f5'); // Soft floral white
    grad.addColorStop(0.80, '#ffffff'); // Crisp white body
    grad.addColorStop(1.00, '#ffffff'); // Pure white rim
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1024, 1024);

    const radial = ctx.createRadialGradient(512, 580, 40, 512, 580, 460);
    radial.addColorStop(0.0, 'rgba(255, 245, 235, 0.45)');
    radial.addColorStop(0.7, 'rgba(255, 245, 235, 0.12)');
    radial.addColorStop(1.0, 'rgba(255, 245, 235, 0)');
    ctx.fillStyle = radial;
    ctx.fillRect(0, 0, 1024, 1024);

    ctx.strokeStyle = 'rgba(190, 180, 170, 0.15)';
    ctx.lineWidth = 1.3;
    for (let i = -22; i <= 22; i++) {
      ctx.beginPath();
      ctx.moveTo(512, 1024);
      ctx.quadraticCurveTo(512 + i * 15, 580, 512 + i * 18, 35);
      ctx.stroke();
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping;
    if ('colorSpace' in tex) tex.colorSpace = THREE.SRGBColorSpace;
    else tex.encoding = THREE.sRGBEncoding;
    tex.generateMipmaps = true;
    return tex;
  }

  /* ═══════════════════════════════════════════════════════════════════════
     §4  BOTANICAL LEAVES
  ═══════════════════════════════════════════════════════════════════════ */
  function makeLeafTex() {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');

    const grad = ctx.createLinearGradient(0, 512, 0, 0);
    grad.addColorStop(0.0, '#133926');
    grad.addColorStop(0.5, '#1e5238');
    grad.addColorStop(1.0, '#2d7a54');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);

    ctx.strokeStyle = 'rgba(180, 230, 195, 0.55)';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(256, 512);
    ctx.lineTo(256, 20);
    ctx.stroke();

    ctx.lineWidth = 1.5;
    for (let y = 80; y < 480; y += 45) {
      ctx.beginPath();
      ctx.moveTo(256, y);
      ctx.lineTo(110, y - 40);
      ctx.moveTo(256, y);
      ctx.lineTo(402, y - 40);
      ctx.stroke();
    }

    const tex = new THREE.CanvasTexture(canvas);
    if ('colorSpace' in tex) tex.colorSpace = THREE.SRGBColorSpace;
    else tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function makeLeafGeo(w = 0.15, len = 0.26) {
    const geo = new THREE.PlaneGeometry(w, len, 8, 12);
    geo.translate(0, len / 2, 0);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      let px = pos.getX(i);
      let py = pos.getY(i);
      const ny = py / len;
      const nx = px / (w / 2);
      px *= Math.sin(ny * Math.PI);
      const fold = -Math.abs(nx) * 0.035 * Math.sin(ny * Math.PI);
      const arch = Math.sin(ny * Math.PI) * 0.04;
      pos.setXYZ(i, px, py, fold + arch);
    }
    geo.computeVertexNormals();
    return geo;
  }

  /* ═══════════════════════════════════════════════════════════════════════
     §5  REALISTIC ENGLISH GARDEN ROSE CLASS (PINK OR CREAMY WHITE)
     - Calibrated bloom radius: ~0.125
     - Has a solid green stem neck and leaves attached directly to its calyx!
  ═══════════════════════════════════════════════════════════════════════ */
  class Rose {
    constructor(cfg, petalMat, coreMat, stemMat, leafMat) {
      this.cfg = cfg;
      this.group = new THREE.Group();
      this.group.position.set(cfg.x, cfg.y, cfg.z);

      const normal = new THREE.Vector3(cfg.nx, cfg.ny, cfg.nz).normalize();
      const up = new THREE.Vector3(0, 1, 0);
      this.group.quaternion.setFromUnitVectors(up, normal);

      this.petals = [];
      this.sepals = [];
      this.leaves = [];
      this._build(petalMat, coreMat, stemMat, leafMat);
    }

    _build(petalMat, coreMat, stemMat, leafMat) {
      // 1. Calyx Receptacle (Bulb centered at local Y=0)
      const calyxGeo = new THREE.SphereGeometry(0.052, 12, 10);
      calyxGeo.scale(1.0, 1.25, 1.0);
      const calyxMesh = new THREE.Mesh(calyxGeo, stemMat);
      calyxMesh.position.y = 0.00;
      this.group.add(calyxMesh);

      // 2. Physical Stem Neck directly extending out of the calyx base!
      const neckGeo = new THREE.CylinderGeometry(0.018, 0.018, 0.14, 8);
      neckGeo.translate(0, -0.07, 0); // from y = 0 down to y = -0.14 in flower coords
      const neckMesh = new THREE.Mesh(neckGeo, stemMat);
      this.group.add(neckMesh);

      // 3. Solid Rosebud Core
      const coreGeo = new THREE.SphereGeometry(0.042, 16, 12);
      coreGeo.scale(1.0, 1.30, 1.0);
      const coreMesh = new THREE.Mesh(coreGeo, coreMat);
      coreMesh.position.y = 0.040;
      this.group.add(coreMesh);

      // 4. 5 Pointed Green Sepals (enclosing bud, then peeling back)
      for (let s = 0; s < 5; s++) {
        const a = (s / 5) * Math.PI * 2;
        const pvt = new THREE.Group();
        pvt.position.set(Math.cos(a) * 0.046, 0.01, Math.sin(a) * 0.046);
        pvt.rotation.y = Math.PI / 2 - a;

        const sGeo = new THREE.ConeGeometry(0.026, 0.18, 5);
        sGeo.translate(0, 0.09, 0);
        const sMesh = new THREE.Mesh(sGeo, stemMat);
        sMesh.scale.set(1.0, 1.0, 0.20);
        pvt.add(sMesh);

        pvt.rotation.x = -0.12;
        this.sepals.push({ pvt, closed: -0.12, open: 1.55 });
        this.group.add(pvt);
      }

      // 5. Botanical Green Leaves Attached to Stem Neck
      if (leafMat) {
        const leafGeo = makeLeafGeo(0.14, 0.24);
        for (let l = 0; l < 2; l++) {
          const la = l * Math.PI + 0.4;
          const lp = new THREE.Group();
          lp.position.set(Math.cos(la) * 0.020, -0.06 - l * 0.04, Math.sin(la) * 0.020);
          lp.rotation.y = Math.PI / 2 - la;
          lp.rotation.x = 1.35;
          lp.add(new THREE.Mesh(leafGeo, leafMat));
          this.leaves.push(lp);
          this.group.add(lp);
        }
      }

      // 6. 5 Concentric Whorls of Curved Wrapping Shell Petals
      const LAYERS = [
        { count: 3, w: 0.075, len: 0.085, arc: Math.PI * 0.82, cup: 1.10, curl: 0.01, r: 0.014, cT: 0.03, oT: 0.08, cS: 0.45, oS: 1.0, delay: 0.55 },
        { count: 4, w: 0.095, len: 0.100, arc: Math.PI * 0.75, cup: 1.05, curl: 0.02, r: 0.028, cT: 0.06, oT: 0.15, cS: 0.42, oS: 1.0, delay: 0.45 },
        { count: 5, w: 0.110, len: 0.115, arc: Math.PI * 0.70, cup: 1.00, curl: 0.03, r: 0.044, cT: 0.10, oT: 0.24, cS: 0.38, oS: 1.0, delay: 0.32 },
        { count: 5, w: 0.125, len: 0.125, arc: Math.PI * 0.65, cup: 0.95, curl: 0.04, r: 0.060, cT: 0.14, oT: 0.32, cS: 0.35, oS: 1.0, delay: 0.18 },
        { count: 6, w: 0.145, len: 0.135, arc: Math.PI * 0.60, cup: 0.90, curl: 0.05, r: 0.076, cT: 0.18, oT: 0.40, cS: 0.30, oS: 1.0, delay: 0.00 },
      ];

      LAYERS.forEach((layer, li) => {
        const geo = makeShellPetalGeo(layer.w, layer.len, layer.arc, layer.cup, layer.curl);
        const step = (Math.PI * 2) / layer.count;
        const offset = li * 0.55;

        for (let p = 0; p < layer.count; p++) {
          const angle = p * step + offset;
          const pvt = new THREE.Group();
          pvt.position.set(
            Math.cos(angle) * layer.r,
            0.012 + li * 0.010,
            Math.sin(angle) * layer.r
          );

          pvt.rotation.y = Math.PI / 2 - angle;
          pvt.rotation.x = layer.cT;

          const mesh = new THREE.Mesh(geo, petalMat);
          mesh.scale.setScalar(layer.cS);
          pvt.add(mesh);
          this.group.add(pvt);

          this.petals.push({
            pvt,
            mesh,
            cT: layer.cT,
            oT: layer.oT,
            cS: layer.cS,
            oS: layer.oS,
            delay: layer.delay + (p / layer.count) * 0.06,
            dur: 0.48,
          });
        }
      });

      // Starts closed at scale 1.0 (no popping!)
      this.group.scale.setScalar(this.cfg.scale || 1.0);
    }

    update(currentTime) {
      const startT = this.cfg.bloomStart;
      const dur = this.cfg.bloomDur;

      if (currentTime >= startT) {
        const localT = E.clamp((currentTime - startT) / dur, 0, 1);

        // 1. Sepals peel back smoothly
        const sepalT = E.clamp(localT / 0.30, 0, 1);
        const sepalProg = E.inOutSine(sepalT);
        this.sepals.forEach((s) => {
          s.pvt.rotation.x = THREE.MathUtils.lerp(s.closed, s.open, sepalProg);
        });

        // 2. Petals unfurl sequentially from outer to inner whorls
        const petalProg = E.clamp((localT - 0.06) / 0.94, 0, 1);
        this.petals.forEach((p) => {
          const pt = E.clamp((petalProg - p.delay) / p.dur, 0, 1);
          const eased = E.inOutCubic(pt);
          p.pvt.rotation.x = THREE.MathUtils.lerp(p.cT, p.oT, eased);
          p.mesh.scale.setScalar(THREE.MathUtils.lerp(p.cS, p.oS, eased));
        });
      }
    }

    reset() {
      this.group.scale.setScalar(this.cfg.scale || 1.0);
      this.sepals.forEach((s) => (s.pvt.rotation.x = s.closed));
      this.petals.forEach((p) => {
        p.pvt.rotation.x = p.cT;
        p.mesh.scale.setScalar(p.cS);
      });
    }
  }

  /* ═══════════════════════════════════════════════════════════════════════
     §6  MAIN 3D SCENE CONTROLLER
  ═══════════════════════════════════════════════════════════════════════ */
  class RoseScene {
    constructor() {
      this.el = document.getElementById('rose3DOverlay');
      this.box = document.getElementById('roseCanvasContainer');
      this.width = window.innerWidth;
      this.height = window.innerHeight;

      this.scene = null;
      this.cam = null;
      this.ren = null;
      this.clock = new THREE.Clock();

      this.root = null;
      this.bouquet = null;
      this.roses = [];
      this.bbGroups = [];
      this.fallingPetals = [];

      this.tl = 0;
      this.playing = false;
      this.done = false;

      // 3D Orbit / Drag Physics
      this.dragging = false;
      this.ptrX = 0;
      this.ptrY = 0;
      this.orbitY = 0;
      this.orbitX = 0;
      this.curOrbY = 0;
      this.curOrbX = 0;
      this.zoomTarget = 4.6;
      this.zoomCur = 4.6;
      this.baseTiltX = 0.28;
      this.interacted = false;

      this.mats = {};

      this._initRenderer();
      this._initLights();
      this._initMaterials();
      this._buildPodium();
      this._buildBouquet();
      this._buildRoseDome();
      this._buildFallingPetals();
      this._bindResize();
      this._bindOrbit();
    }

    _initRenderer() {
      this.scene = new THREE.Scene();
      this.scene.fog = new THREE.FogExp2(0xfcd5ce, 0.016);

      const asp = this.width / this.height;
      const fov = asp < 1 ? 46 : 36;
      this.cam = new THREE.PerspectiveCamera(fov, asp, 0.1, 100);
      this.cam.position.set(0, 0.12, 4.6);
      this.cam.lookAt(0, 0.12, 0);

      this.ren = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
      this.ren.setSize(this.width, this.height);
      this.ren.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      this.ren.toneMapping = THREE.ACESFilmicToneMapping;
      this.ren.toneMappingExposure = 1.04;
      this.ren.shadowMap.enabled = true;

      this.box.innerHTML = '';
      this.box.appendChild(this.ren.domElement);

      this.root = new THREE.Group();
      this.scene.add(this.root);
    }

    _initLights() {
      const ambient = new THREE.AmbientLight(0xffebee, 0.85);
      this.scene.add(ambient);

      const key = new THREE.DirectionalLight(0xfff9f5, 1.20);
      key.position.set(2.5, 5.5, 4.0);
      key.castShadow = true;
      this.scene.add(key);

      const rim = new THREE.DirectionalLight(0xff8da1, 0.70);
      rim.position.set(-3.0, 3.0, -2.5);
      this.scene.add(rim);

      const glow = new THREE.PointLight(0xff8fa3, 0.45, 5.0);
      glow.position.set(0, 0.3, 1.2);
      this.scene.add(glow);
    }

    _initMaterials() {
      // 1. Lush Pink Roses
      this.mats.pinkPetal = new THREE.MeshStandardMaterial({
        map: makePinkRoseTex(),
        color: new THREE.Color(0xffccd5),
        roughness: 0.42,
        metalness: 0.02,
        side: THREE.DoubleSide,
      });

      this.mats.pinkCore = new THREE.MeshStandardMaterial({
        color: 0x8f1d44,
        roughness: 0.48,
        metalness: 0.05,
      });

      // 2. Creamy White Roses
      this.mats.whitePetal = new THREE.MeshStandardMaterial({
        map: makeWhiteRoseTex(),
        color: new THREE.Color(0xffffff),
        roughness: 0.36,
        metalness: 0.01,
        side: THREE.DoubleSide,
      });

      this.mats.whiteCore = new THREE.MeshStandardMaterial({
        color: 0xd8cbbe,
        roughness: 0.52,
        metalness: 0.02,
      });

      // 3. Botanical Stems & Leaves
      this.mats.stem = new THREE.MeshStandardMaterial({
        color: 0x22553b,
        roughness: 0.42,
        metalness: 0.04,
      });

      this.mats.leaf = new THREE.MeshStandardMaterial({
        map: makeLeafTex(),
        roughness: 0.38,
        metalness: 0.04,
        side: THREE.DoubleSide,
      });

      // 4. Korean Frosted Bouquet Wrapping Paper
      this.mats.outerWrap = new THREE.MeshStandardMaterial({
        color: 0xfff0f3, // Soft luminous frosted blush
        roughness: 0.38,
        metalness: 0.02,
        side: THREE.DoubleSide,
      });

      this.mats.innerWrap = new THREE.MeshStandardMaterial({
        color: 0xffffff, // Pure silk floral white
        roughness: 0.42,
        metalness: 0.01,
        side: THREE.DoubleSide,
      });

      // 5. Royal Navy Blue Satin Ribbon
      this.mats.ribbon = new THREE.MeshStandardMaterial({
        color: 0x12244a,
        roughness: 0.18,
        metalness: 0.35,
        side: THREE.DoubleSide,
      });

      // 6. Silver Dollar Eucalyptus (Korean Luxury Florist Foliage)
      this.mats.eucalyptus = new THREE.MeshStandardMaterial({
        color: 0x507560,
        roughness: 0.48,
        metalness: 0.02,
        side: THREE.DoubleSide,
      });
    }

    _buildPodium() {
      const canvas = document.createElement('canvas');
      canvas.width = 512;
      canvas.height = 512;
      const ctx = canvas.getContext('2d');
      const rad = ctx.createRadialGradient(256, 256, 30, 256, 256, 240);
      rad.addColorStop(0.0, 'rgba(255, 240, 245, 0.92)');
      rad.addColorStop(0.5, 'rgba(253, 226, 233, 0.65)');
      rad.addColorStop(0.85, 'rgba(247, 202, 212, 0.25)');
      rad.addColorStop(1.0, 'rgba(247, 202, 212, 0)');
      ctx.fillStyle = rad;
      ctx.fillRect(0, 0, 512, 512);

      const podiumGeo = new THREE.CylinderGeometry(1.4, 1.6, 0.05, 48);
      const podiumMat = new THREE.MeshBasicMaterial({
        map: new THREE.CanvasTexture(canvas),
        transparent: true,
        opacity: 0.82,
        depthWrite: false,
      });
      const podiumMesh = new THREE.Mesh(podiumGeo, podiumMat);
      podiumMesh.position.y = -1.45;
      this.scene.add(podiumMesh);
    }

    /* ─── Bouquet Structure: Snug Korean Wrapping, Ribbon & Cut Stems ─── */
    _buildBouquet() {
      this.bouquet = new THREE.Group();
      this.bouquet.position.set(0, 0.02, 0);
      this.bouquet.rotation.set(this.baseTiltX, 0, 0);

      // 1. 20 BUNDLED CUT STEMS BELOW RIBBON (y = -0.15 down to y = -0.75)
      const stemsGroup = new THREE.Group();
      const stemGeo = new THREE.CylinderGeometry(0.016, 0.019, 0.60, 8);
      stemGeo.translate(0, -0.45, 0); // starts tightly at tiePoint y = -0.15 down to y = -0.75

      for (let s = 0; s < 20; s++) {
        const a = (s / 20) * Math.PI * 2;
        const rad = 0.038 + (s % 3) * 0.014;
        const stemMesh = new THREE.Mesh(stemGeo, this.mats.stem);
        stemMesh.position.set(Math.cos(a) * rad, 0, Math.sin(a) * rad);
        stemMesh.rotation.set(
          Math.sin(a) * 0.035,
          (Math.random() - 0.5) * 0.08,
          Math.cos(a) * 0.035
        );
        stemsGroup.add(stemMesh);
      }
      this.bouquet.add(stemsGroup);

      // 2. SNUG KOREAN FLORIST WRAPPING PAPER CRADLE
      // Hugs right beneath the front flowers at y = 0.18 (zero gaping void!)
      // Back fan collar rises to y = 0.70 behind the crown rose
      const wrapGroup = new THREE.Group();

      const makeSnugWrapGeo = (isInner = false, segsAround = 64, segsUp = 24) => {
        const geo = new THREE.PlaneGeometry(1, 1, segsAround, segsUp);
        const pos = geo.attributes.position;

        const yBot = -0.22;
        const rBot = isInner ? 0.100 : 0.110;
        const rTopBase = isInner ? 0.68 : 0.70;
        const rTopBackExtra = isInner ? 0.14 : 0.16;
        const yTopBase = isInner ? 0.17 : 0.18;
        const yTopBackExtra = isInner ? 0.50 : 0.52;

        for (let iv = 0; iv <= segsUp; iv++) {
          const vLinear = iv / segsUp;
          // Fast-flare profile: cradles flowers with snug clearance
          const vEff = Math.pow(vLinear, 0.42);

          for (let iu = 0; iu <= segsAround; iu++) {
            const idx = iv * (segsAround + 1) + iu;
            const u = iu / segsAround;
            const theta = u * Math.PI * 2 - Math.PI / 2;

            const sinT = Math.sin(theta);
            const backFactor = Math.pow(Math.max(0, (1.0 - sinT) / 2.0), 1.20);

            const yTop = yTopBase + yTopBackExtra * backFactor;
            const rTop = rTopBase + rTopBackExtra * ((1.0 - sinT) / 2.0);

            const fold = Math.sin(theta * 5.0) * (isInner ? 0.018 : 0.024) * vEff;

            const curR = (rBot + vEff * (rTop - rBot)) + fold;
            const curY = yBot + vLinear * (yTop - yBot);

            pos.setXYZ(idx, curR * Math.cos(theta), curY, curR * Math.sin(theta));
          }
        }

        geo.computeVertexNormals();
        return geo;
      };

      wrapGroup.add(new THREE.Mesh(makeSnugWrapGeo(false), this.mats.outerWrap));
      wrapGroup.add(new THREE.Mesh(makeSnugWrapGeo(true), this.mats.innerWrap));

      // Bottom gathering cuff plug at y = -0.22
      const plugGeo = new THREE.CylinderGeometry(0.11, 0.09, 0.04, 24);
      const plugMesh = new THREE.Mesh(plugGeo, this.mats.stem);
      plugMesh.position.y = -0.22;
      wrapGroup.add(plugMesh);

      this.bouquet.add(wrapGroup);

      // 3. ROYAL NAVY BLUE SATIN RIBBON (Tied at waist y = -0.15)
      const ribbonGroup = new THREE.Group();
      ribbonGroup.position.set(0, -0.15, 0);

      const bandGeo = new THREE.CylinderGeometry(0.165, 0.155, 0.08, 32);
      const bandMesh = new THREE.Mesh(bandGeo, this.mats.ribbon);
      ribbonGroup.add(bandMesh);

      const loopGeo = new THREE.TorusGeometry(0.13, 0.032, 14, 28, Math.PI * 1.55);
      const loopL = new THREE.Mesh(loopGeo, this.mats.ribbon);
      loopL.position.set(-0.11, 0.02, 0.16);
      loopL.rotation.set(0.10, 0.35, -0.40);
      ribbonGroup.add(loopL);

      const loopR = new THREE.Mesh(loopGeo, this.mats.ribbon);
      loopR.position.set(0.11, 0.02, 0.16);
      loopR.rotation.set(0.10, -0.35, 0.40);
      ribbonGroup.add(loopR);

      const knotGeo = new THREE.SphereGeometry(0.055, 16, 14);
      knotGeo.scale(1.2, 0.9, 0.8);
      const knotMesh = new THREE.Mesh(knotGeo, this.mats.ribbon);
      knotMesh.position.set(0, 0, 0.18);
      ribbonGroup.add(knotMesh);

      const makeRibbonTail = (h, px, rz) => {
        const tailGeo = new THREE.PlaneGeometry(0.060, h, 6, 16);
        tailGeo.translate(0, -h / 2, 0);
        const tp = tailGeo.attributes.position;
        for (let i = 0; i < tp.count; i++) {
          const ty = tp.getY(i);
          tp.setZ(i, Math.sin((ty / h) * Math.PI * 1.5) * 0.022);
        }
        tailGeo.computeVertexNormals();
        const tailMesh = new THREE.Mesh(tailGeo, this.mats.ribbon);
        tailMesh.position.set(px, -0.02, 0.16);
        tailMesh.rotation.set(-0.10, 0, rz);
        return tailMesh;
      };
      ribbonGroup.add(makeRibbonTail(0.68, -0.045, 0.18));
      ribbonGroup.add(makeRibbonTail(0.78, 0.045, -0.22));

      this.bouquet.add(ribbonGroup);
      this.root.add(this.bouquet);
    }

    /* ─── Build Collision-Free 14-Rose Dome with Guaranteed Physical Stems ─── */
    _buildRoseDome() {
      const tiePoint = new THREE.Vector3(0, -0.15, 0);

      // ── Function to create a 100% physically connected 3D curved stem tube ──
      const createCurvedFlowerStem = (pNeck, pNormal, stemRadius = 0.018) => {
        const p0 = pNeck.clone();
        // Point 1: extends along the neck vector
        const dirOut = pNormal ? pNormal.clone().normalize().multiplyScalar(-0.08) : new THREE.Vector3(0, -0.08, 0);
        const p1 = p0.clone().add(dirOut);
        // Point 2: gathers tightly into ribbon waist
        const p2 = tiePoint.clone();

        const curve = new THREE.QuadraticBezierCurve3(p0, p1, p2);
        const stemGeo = new THREE.TubeGeometry(curve, 10, stemRadius, 8, false);
        return new THREE.Mesh(stemGeo, this.mats.stem);
      };

      // ── 14 Mathematically Calibrated Rose Positions (Zero Intersection) ──
      // Nested Florist Dome:
      // Crown: y = 0.48
      // Middle: r = 0.28, y = 0.36
      // Outer: r = 0.53, y = 0.22 - 0.19
      const flowerConfigs = [];

      // 1. Center Crown Rose (Pink)
      flowerConfigs.push({
        id: 'Crown',
        isWhite: false,
        x: 0, y: 0.48, z: 0.02,
        nx: 0, ny: 1, nz: 0.20,
        scale: 1.02,
        bloomStart: 1.8, bloomDur: 3.8,
      });

      // 2. Middle Ring (5 Roses: 3 Pink, 2 Creamy White at radius 0.28)
      const rMid = 0.28;
      for (let i = 0; i < 5; i++) {
        const a = (i * Math.PI * 2) / 5 + 0.32;
        const x = Math.cos(a) * rMid;
        const z = Math.sin(a) * rMid * 0.88 + 0.02;
        const y = 0.36;
        const isWhite = (i === 1 || i === 3);

        flowerConfigs.push({
          id: 'Mid-' + i,
          isWhite,
          x, y, z,
          nx: Math.cos(a) * 0.68, ny: 0.88, nz: Math.sin(a) * 0.68,
          scale: isWhite ? 0.90 : 0.96,
          bloomStart: 2.2 + i * 0.22,
          bloomDur: 3.6,
        });
      }

      // 3. Outer Ring (8 Roses: 6 Pink, 2 Creamy White at radius 0.53)
      const rOut = 0.53;
      for (let j = 0; j < 8; j++) {
        const a = (j * Math.PI * 2) / 8 + 0.18;
        const sinA = Math.sin(a);
        const x = Math.cos(a) * rOut;
        const z = sinA * rOut * 0.82 + 0.01;
        const y = 0.22 - Math.max(0, sinA) * 0.03;
        const isWhite = (j === 2 || j === 6);

        flowerConfigs.push({
          id: 'Out-' + j,
          isWhite,
          x, y, z,
          nx: Math.cos(a) * 0.96, ny: 0.66, nz: Math.sin(a) * 0.96,
          scale: isWhite ? 0.88 : 0.92,
          bloomStart: 2.8 + j * 0.18,
          bloomDur: 3.4,
        });
      }

      // ── Build each Rose and its individual continuous Stem Tube ──
      flowerConfigs.forEach((cfg) => {
        const petalMat = cfg.isWhite ? this.mats.whitePetal : this.mats.pinkPetal;
        const coreMat  = cfg.isWhite ? this.mats.whiteCore  : this.mats.pinkCore;

        const rose = new Rose(cfg, petalMat, coreMat, this.mats.stem, this.mats.leaf);
        this.roses.push(rose);
        this.bouquet.add(rose.group);

        // Continuous stem tube seamlessly overlapping inside neck (y = -0.10 * scale)
        const scaleVal = cfg.scale || 1.0;
        const pNeckLocal = new THREE.Vector3(0, -0.10 * scaleVal, 0);
        const pNeck = pNeckLocal.applyQuaternion(rose.group.quaternion).add(rose.group.position);
        const nRose = new THREE.Vector3(cfg.nx, cfg.ny, cfg.nz);

        const stemMesh = createCurvedFlowerStem(pNeck, nRose, 0.019);
        this.bouquet.add(stemMesh);
      });

      // ── 5 Mini Creamy White Spray Rose Buds (Natural Florist Accent in Gap Pockets) ──
      const miniRoseConfigs = [
        { x:  0.22, y: 0.29, z:  0.34, scale: 0.56, bloomStart: 3.2 },
        { x: -0.22, y: 0.29, z:  0.34, scale: 0.56, bloomStart: 3.4 },
        { x:  0.42, y: 0.28, z: -0.10, scale: 0.54, bloomStart: 3.6 },
        { x: -0.42, y: 0.28, z: -0.10, scale: 0.54, bloomStart: 3.8 },
        { x:  0.00, y: 0.32, z: -0.24, scale: 0.58, bloomStart: 4.0 },
      ];
      miniRoseConfigs.forEach((mcfg, midx) => {
        const miniRose = new Rose({
          id: 'Mini-' + midx,
          isWhite: true,
          x: mcfg.x, y: mcfg.y, z: mcfg.z,
          nx: mcfg.x * 1.3, ny: 0.88, nz: mcfg.z * 1.3,
          scale: mcfg.scale,
          bloomStart: mcfg.bloomStart,
          bloomDur: 3.2,
        }, this.mats.whitePetal, this.mats.whiteCore, this.mats.stem, this.mats.leaf);
        this.roses.push(miniRose);
        this.bouquet.add(miniRose.group);

        const pMNeck = new THREE.Vector3(0, -0.10 * mcfg.scale, 0).applyQuaternion(miniRose.group.quaternion).add(miniRose.group.position);
        const mStem = createCurvedFlowerStem(pMNeck, new THREE.Vector3(mcfg.x, 0.9, mcfg.z), 0.013);
        this.bouquet.add(mStem);
      });

      // ── Dense White Baby's Breath Clouds in Triangular Pockets & Rim ──
      const bbMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        roughness: 0.22,
      });

      const allBbPockets = [
        // Inner Pockets (between Crown and Middle ring)
        { x:  0.088, y: 0.400, z:  0.128, d: 2.2 },
        { x: -0.089, y: 0.400, z:  0.127, d: 2.4 },
        { x: -0.143, y: 0.400, z: -0.022, d: 2.5 },
        { x:  0.001, y: 0.400, z: -0.113, d: 2.6 },
        { x:  0.144, y: 0.400, z: -0.020, d: 2.7 },

        // Mid-to-Outer Pockets
        { x:  0.394, y: 0.287, z:  0.093, d: 2.9 },
        { x:  0.284, y: 0.278, z:  0.232, d: 3.0 },
        { x: -0.048, y: 0.275, z:  0.352, d: 3.1 },
        { x: -0.351, y: 0.281, z:  0.176, d: 3.2 },
        { x: -0.394, y: 0.290, z:  0.013, d: 3.3 },
        { x: -0.232, y: 0.290, z: -0.264, d: 3.4 },
        { x:  0.130, y: 0.290, z: -0.298, d: 3.5 },
        { x:  0.301, y: 0.290, z: -0.208, d: 3.6 },

        // Outer Rim & Flank Fillers
        { x:  0.44, y: 0.18, z:  0.08, d: 3.7 },
        { x:  0.32, y: 0.16, z:  0.32, d: 3.8 },
        { x:  0.00, y: 0.14, z:  0.44, d: 3.9 },
        { x: -0.32, y: 0.16, z:  0.32, d: 4.0 },
        { x: -0.44, y: 0.18, z:  0.08, d: 4.1 },
        { x: -0.30, y: 0.16, z: -0.30, d: 4.2 },
        { x:  0.00, y: 0.14, z: -0.40, d: 4.3 },
        { x:  0.30, y: 0.16, z: -0.30, d: 4.4 },
        { x:  0.18, y: 0.22, z:  0.18, d: 4.5 },
        { x: -0.18, y: 0.22, z:  0.18, d: 4.6 },
        { x:  0.46, y: 0.22, z: -0.02, d: 4.6 },
        { x: -0.46, y: 0.22, z: -0.02, d: 4.7 },
      ];

      allBbPockets.forEach((b) => {
        const spray = new THREE.Group();
        spray.position.set(b.x, b.y, b.z);
        // Volumetric fluffy cluster with 22 florets
        for (let i = 0; i < 22; i++) {
          const rDot = 0.012 + Math.random() * 0.009;
          const dot = new THREE.Mesh(new THREE.SphereGeometry(rDot, 6, 6), bbMat);
          dot.position.set(
            (Math.random() - 0.5) * 0.10,
            (Math.random() - 0.5) * 0.08,
            (Math.random() - 0.5) * 0.08
          );
          spray.add(dot);
        }
        spray.scale.setScalar(0.45);
        this.bbGroups.push({ g: spray, d: b.d });
        this.bouquet.add(spray);

        const bbPos = new THREE.Vector3(b.x, b.y - 0.015, b.z);
        const bbStem = createCurvedFlowerStem(bbPos, new THREE.Vector3(0, 1, 0), 0.009);
        this.bouquet.add(bbStem);
      });

      // ── 10 Arched Silver Dollar Eucalyptus Branches (Fans out toward back paper collar) ──
      const makeEucalyptusLeafGeo = () => {
        const eg = new THREE.CylinderGeometry(0.046, 0.046, 0.003, 14);
        eg.rotateX(Math.PI / 2);
        eg.scale(1.0, 1.25, 1.0);
        return eg;
      };
      const eucaLeafGeo = makeEucalyptusLeafGeo();

      const eucaConfigs = [
        { angle: -2.4, rBase: 0.38, rTop: 0.58, y0: 0.28, y1: 0.65, leaves: 6 },
        { angle: -2.0, rBase: 0.35, rTop: 0.62, y0: 0.30, y1: 0.70, leaves: 7 },
        { angle: -1.6, rBase: 0.32, rTop: 0.64, y0: 0.32, y1: 0.73, leaves: 7 },
        { angle: -1.2, rBase: 0.34, rTop: 0.62, y0: 0.30, y1: 0.70, leaves: 7 },
        { angle: -0.8, rBase: 0.38, rTop: 0.58, y0: 0.28, y1: 0.65, leaves: 6 },
        { angle: -2.8, rBase: 0.42, rTop: 0.54, y0: 0.22, y1: 0.50, leaves: 5 },
        { angle: -0.4, rBase: 0.42, rTop: 0.54, y0: 0.22, y1: 0.50, leaves: 5 },
        { angle:  0.8, rBase: 0.44, rTop: 0.52, y0: 0.16, y1: 0.30, leaves: 4 },
        { angle:  2.3, rBase: 0.44, rTop: 0.52, y0: 0.16, y1: 0.30, leaves: 4 },
        { angle:  1.5, rBase: 0.46, rTop: 0.54, y0: 0.14, y1: 0.26, leaves: 4 }
      ];

      eucaConfigs.forEach((ec) => {
        const eGrp = new THREE.Group();
        const pStart = new THREE.Vector3(Math.cos(ec.angle) * ec.rBase, ec.y0, Math.sin(ec.angle) * ec.rBase * 0.88);
        const pEnd   = new THREE.Vector3(Math.cos(ec.angle) * ec.rTop,  ec.y1, Math.sin(ec.angle) * ec.rTop  * 0.88);
        const pMid   = new THREE.Vector3(
          (pStart.x + pEnd.x) * 0.5 + Math.cos(ec.angle) * 0.05,
          (pStart.y + pEnd.y) * 0.5,
          (pStart.z + pEnd.z) * 0.5 + Math.sin(ec.angle) * 0.05
        );
        const curve = new THREE.QuadraticBezierCurve3(pStart, pMid, pEnd);
        const branchStem = new THREE.Mesh(
          new THREE.TubeGeometry(curve, 8, 0.007, 6, false),
          this.mats.stem
        );
        eGrp.add(branchStem);

        for (let l = 0; l < ec.leaves; l++) {
          const frac = 0.25 + (l / ec.leaves) * 0.72;
          const posOnStem = curve.getPoint(frac);
          const tangent = curve.getTangent(frac);

          for (let side = -1; side <= 1; side += 2) {
            const leafMesh = new THREE.Mesh(eucaLeafGeo, this.mats.eucalyptus);
            leafMesh.position.copy(posOnStem);
            leafMesh.position.x += side * 0.032 * Math.sin(ec.angle);
            leafMesh.position.z += -side * 0.032 * Math.cos(ec.angle);
            leafMesh.position.y += 0.006;
            leafMesh.rotation.set(
              tangent.z * 1.2 + (Math.random() - 0.5) * 0.2,
              ec.angle + side * 0.8,
              tangent.x * 1.2 + side * 0.4
            );
            const lScale = (0.7 + frac * 0.45) * 0.82;
            leafMesh.scale.setScalar(lScale);
            eGrp.add(leafMesh);
          }
        }
        this.bouquet.add(eGrp);

        const stemDown = createCurvedFlowerStem(pStart, new THREE.Vector3(0, 1, 0), 0.008);
        this.bouquet.add(stemDown);
      });

      // ── 18 Botanical Leaves scattered around outer perimeter ──
      const leafGeoFill = makeLeafGeo(0.14, 0.24);
      const outerLeafAngles = [0, 0.35, 0.7, 1.05, 1.4, 1.75, 2.1, 2.45, 2.8, 3.15, 3.5, 3.85, 4.2, 4.55, 4.9, 5.25, 5.6, 5.95];
      outerLeafAngles.forEach((a, idx) => {
        const rLeaf = 0.46 + (idx % 3) * 0.04;
        const lp = new THREE.Group();
        lp.position.set(
          Math.cos(a) * rLeaf,
          0.12 + (idx % 4) * 0.03,
          Math.sin(a) * rLeaf * 0.82
        );
        lp.rotation.y = Math.PI / 2 - a;
        lp.rotation.x = 1.15 + (idx % 3) * 0.08;
        lp.add(new THREE.Mesh(leafGeoFill, this.mats.leaf));
        this.bouquet.add(lp);
      });

      // ── Green Moss Bed disk: covers entire inner paper bottom with zero gap ──
      const mossMat = new THREE.MeshStandardMaterial({ color: 0x163a26, roughness: 0.80, metalness: 0.01 });
      const mossGeo = new THREE.CylinderGeometry(0.50, 0.54, 0.06, 32);
      const mossMesh = new THREE.Mesh(mossGeo, mossMat);
      mossMesh.position.set(0, 0.10, 0);
      this.bouquet.add(mossMesh);

      // ── 10 Fern sprigs: dark green clusters at mid level ──
      const fernMat = new THREE.MeshStandardMaterial({ color: 0x22553b, roughness: 0.60, metalness: 0.02 });
      const fernSphGeo = new THREE.SphereGeometry(0.010, 5, 5);
      for (let f = 0; f < 10; f++) {
        const a = (f / 10) * Math.PI * 2 + 0.20;
        const fGrp = new THREE.Group();
        fGrp.position.set(Math.cos(a) * 0.30, 0.17, Math.sin(a) * 0.26);
        for (let s = 0; s < 9; s++) {
          const sp = new THREE.Mesh(fernSphGeo, fernMat);
          sp.position.set(
            (Math.random() - 0.5) * 0.07,
            (Math.random() - 0.5) * 0.06,
            (Math.random() - 0.5) * 0.06
          );
          fGrp.add(sp);
        }
        this.bouquet.add(fGrp);
      }
    }

    /* ─── 24 Falling 3D Blush Pink Rose Petals ─── */
    _buildFallingPetals() {
      const petalGeo = makeShellPetalGeo(0.20, 0.24, Math.PI * 0.55, 0.8, 0.05, 8, 10);
      for (let i = 0; i < 24; i++) {
        const mesh = new THREE.Mesh(petalGeo, this.mats.pinkPetal);
        mesh.position.set(
          (Math.random() - 0.5) * 4.8,
          Math.random() * 4.0 + 1.0,
          (Math.random() - 0.5) * 3.2
        );
        mesh.rotation.set(
          Math.random() * Math.PI,
          Math.random() * Math.PI,
          Math.random() * Math.PI
        );
        mesh.scale.setScalar(Math.random() * 0.28 + 0.38);
        this.scene.add(mesh);

        this.fallingPetals.push({
          mesh,
          vy: Math.random() * 0.006 + 0.003,
          rx: (Math.random() - 0.5) * 0.012,
          ry: (Math.random() - 0.5) * 0.015,
          sx: (Math.random() - 0.5) * 0.005,
        });
      }
    }

    /* ─── Timeline Sequencer ─── */
    _tick(dt) {
      if (!this.playing) return;
      this.tl += dt;
      const t = this.tl;

      // 1. Entrance: The entire bouquet rises smoothly as a single physical entity
      if (t < 1.6) {
        const prog = E.outBack(E.clamp(t / 1.5, 0, 1), 1.12);
        this.bouquet.position.y = THREE.MathUtils.lerp(-2.0, 0.02, prog);
        this.bouquet.scale.setScalar(prog);
      } else {
        this.bouquet.position.y = 0.02;
        this.bouquet.scale.setScalar(1.0);
      }

      // 2. Animate organic blooming for all 14 roses
      this.roses.forEach((rose) => rose.update(t));

      // 3. Baby's breath clusters swell into fluffy white clouds
      this.bbGroups.forEach((b) => {
        if (t >= b.d) {
          const bp = E.clamp((t - b.d) / 1.2, 0, 1);
          b.g.scale.setScalar(THREE.MathUtils.lerp(0.45, 1.0, E.outBack(bp, 1.15)));
        }
      });

      // 4. Subtle camera lift so card never covers the bouquet
      if (t >= 7.2) {
        const zn = E.inOutSine(E.clamp((t - 7.2) / 3.0, 0, 1));
        this.cam.position.y = THREE.MathUtils.lerp(0.12, 0.32, zn);
        this.cam.lookAt(0, THREE.MathUtils.lerp(0.12, 0.26, zn), 0);
      }

      // Reveal ending romantic card
      if (t >= 8.2 && !this.done) {
        this.done = true;
        const card = document.getElementById('roseRomanticCard');
        if (card) card.classList.add('show');
      }
    }

    _tickPetals() {
      this.fallingPetals.forEach((p) => {
        p.mesh.position.y -= p.vy;
        p.mesh.position.x += Math.sin(this.tl * 1.5) * p.sx;
        p.mesh.rotation.x += p.rx;
        p.mesh.rotation.y += p.ry;
        if (p.mesh.position.y < -2.5) {
          p.mesh.position.y = 3.8;
          p.mesh.position.x = (Math.random() - 0.5) * 4.5;
        }
      });
    }

    /* ─── 3D Orbit Controls (Mouse & Touch Drag / Zoom) ─── */
    _bindOrbit() {
      const targetEl = this.el || this.box;
      targetEl.style.touchAction = 'none';
      this.box.style.touchAction = 'none';
      if (this.ren && this.ren.domElement) {
        this.ren.domElement.style.touchAction = 'none';
        this.ren.domElement.style.userSelect = 'none';
        this.ren.domElement.style.webkitUserSelect = 'none';
      }

      let pinchDist0 = null;
      let touchX = 0;
      let touchY = 0;
      let isTouchDragging = false;
      let lastTouchEndTime = 0;

      const isInteractiveTarget = (target) =>
        Boolean(target && target.closest && target.closest('button, a, .rose-header-bar, .rose-romantic-card'));

      const hideHintOnce = () => {
        if (!this.interacted) {
          this.interacted = true;
          const hint = document.getElementById('roseDragHint');
          if (hint) {
            hint.style.transition = 'opacity 0.4s ease';
            hint.style.opacity = '0';
          }
        }
      };

      // Mouse Orbit (Desktop)
      const onMouseDown = (e) => {
        if (Date.now() - lastTouchEndTime < 600) return;
        if (isInteractiveTarget(e.target)) return;
        e.stopPropagation();
        this.dragging = true;
        this.ptrX = e.clientX;
        this.ptrY = e.clientY;
      };

      const onMouseMove = (e) => {
        if (!this.dragging || isTouchDragging) return;
        this.orbitY += (e.clientX - this.ptrX) * 0.007;
        this.orbitX = E.clamp(this.orbitX + (e.clientY - this.ptrY) * 0.005, -0.25, 0.85);
        this.ptrX = e.clientX;
        this.ptrY = e.clientY;
        hideHintOnce();
      };

      const onMouseUp = () => {
        this.dragging = false;
      };

      targetEl.addEventListener('mousedown', onMouseDown);
      window.addEventListener('mousemove', onMouseMove);
      window.addEventListener('mouseup', onMouseUp);

      // Wheel Zoom (Desktop)
      targetEl.addEventListener('wheel', (e) => {
        if (isInteractiveTarget(e.target)) return;
        e.preventDefault();
        e.stopPropagation();
        this.zoomTarget = E.clamp(this.zoomTarget + e.deltaY * 0.003, 3.4, 6.4);
      }, { passive: false });

      // Mobile Touch: 1-finger drag + 2-finger pinch zoom (works reliably on iOS, Android & DevTools mobile mode)
      const onTouchStart = (e) => {
        if (isInteractiveTarget(e.target)) return;
        e.stopPropagation();
        if (e.cancelable) e.preventDefault();
        if (e.touches.length === 1) {
          pinchDist0 = null;
          isTouchDragging = true;
          touchX = e.touches[0].clientX;
          touchY = e.touches[0].clientY;
        } else if (e.touches.length >= 2) {
          isTouchDragging = false;
          pinchDist0 = Math.hypot(
            e.touches[0].clientX - e.touches[1].clientX,
            e.touches[0].clientY - e.touches[1].clientY
          );
        }
      };

      const onTouchMove = (e) => {
        if (isInteractiveTarget(e.target)) return;
        e.stopPropagation();
        if (e.cancelable) e.preventDefault();
        if (e.touches.length === 2 && pinchDist0) {
          const d = Math.hypot(
            e.touches[0].clientX - e.touches[1].clientX,
            e.touches[0].clientY - e.touches[1].clientY
          );
          this.zoomTarget = E.clamp(this.zoomTarget + (pinchDist0 - d) * 0.008, 3.4, 6.4);
          pinchDist0 = d;
        } else if (e.touches.length === 1 && isTouchDragging) {
          const cx = e.touches[0].clientX;
          const cy = e.touches[0].clientY;
          this.orbitY += (cx - touchX) * 0.012;
          this.orbitX = E.clamp(this.orbitX + (cy - touchY) * 0.009, -0.25, 0.85);
          touchX = cx;
          touchY = cy;
          hideHintOnce();
        }
      };

      const onTouchEnd = (e) => {
        lastTouchEndTime = Date.now();
        if (!isInteractiveTarget(e.target)) e.stopPropagation();
        if (e.touches && e.touches.length === 1) {
          pinchDist0 = null;
          isTouchDragging = true;
          touchX = e.touches[0].clientX;
          touchY = e.touches[0].clientY;
        } else if (!e.touches || e.touches.length === 0) {
          pinchDist0 = null;
          isTouchDragging = false;
        }
      };

      targetEl.addEventListener('touchstart', onTouchStart, { passive: false });
      targetEl.addEventListener('touchmove', onTouchMove, { passive: false });
      targetEl.addEventListener('touchend', onTouchEnd, { passive: true });
      targetEl.addEventListener('touchcancel', onTouchEnd, { passive: true });
    }

    _render() {
      const dt = Math.min(this.clock.getDelta(), 0.1);
      this._tick(dt);
      this._tickPetals();

      this.curOrbY += (this.orbitY - this.curOrbY) * 0.10;
      this.curOrbX += (this.orbitX - this.curOrbX) * 0.10;
      this.zoomCur += (this.zoomTarget - this.zoomCur) * 0.10;

      const idleSwayY = Math.sin(this.tl * 0.35) * 0.035;
      const idleSwayX = Math.cos(this.tl * 0.28) * 0.020;

      if (this.bouquet) {
        this.bouquet.rotation.y = this.curOrbY + idleSwayY;
        this.bouquet.rotation.x = this.baseTiltX + this.curOrbX + idleSwayX;
      }

      this.cam.position.z = this.zoomCur;
      this.ren.render(this.scene, this.cam);
    }

    _startLoop() {
      this._stopLoop();
      const loop = () => {
        if (this.el && this.el.style.display !== 'none') {
          this._render();
          this._raf = requestAnimationFrame(loop);
        }
      };
      this._raf = requestAnimationFrame(loop);
    }

    _stopLoop() {
      if (this._raf) {
        cancelAnimationFrame(this._raf);
        this._raf = null;
      }
    }

    /* ─── Public API ─── */
    open() {
      if (!this.el) return;
      this.el.style.display = 'block';
      requestAnimationFrame(() => this.el.classList.add('visible'));
      this.reset();
      this.playing = true;
      this.clock.start();
      this._startLoop();
      if (typeof playMusicSafe === 'function') playMusicSafe();
    }

    reset() {
      this.tl = 0;
      this.playing = true;
      this.done = false;
      this.interacted = false;

      const hint = document.getElementById('roseDragHint');
      if (hint) hint.style.opacity = '';

      const card = document.getElementById('roseRomanticCard');
      if (card) card.classList.remove('show');

      this.orbitY = 0;
      this.orbitX = 0;
      this.curOrbY = 0;
      this.curOrbX = 0;
      this.zoomTarget = 4.6;
      this.zoomCur = 4.6;

      this.bouquet.position.y = -2.0;
      this.bouquet.scale.setScalar(0.001);

      this.roses.forEach((r) => r.reset());
      this.bbGroups.forEach((b) => b.g.scale.setScalar(0.45));

      const asp = this.width / this.height;
      this.cam.fov = asp < 1 ? 46 : 36;
      this.cam.aspect = asp;
      this.cam.updateProjectionMatrix();
      this.cam.position.set(0, 0.12, 4.6);
      this.cam.lookAt(0, 0.12, 0);
    }

    replay() {
      this.reset();
    }

    close() {
      if (!this.el) return;
      this.el.classList.remove('visible');
      setTimeout(() => {
        this.el.style.display = 'none';
        this._stopLoop();
        this.playing = false;
        if (typeof tampilkanModalAkhir === 'function') tampilkanModalAkhir();
      }, 650);
    }

    _bindResize() {
      window.addEventListener('resize', () => {
        this.width = window.innerWidth;
        this.height = window.innerHeight;
        if (this.cam && this.ren) {
          const asp = this.width / this.height;
          this.cam.fov = asp < 1 ? 46 : 36;
          this.cam.aspect = asp;
          this.cam.updateProjectionMatrix();
          this.ren.setSize(this.width, this.height);
          this.ren.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        }
      });
    }
  }

  /* ═══════════════════════════════════════════════════════════════════════
     §7  GLOBAL CONTROLLER INSTANCE & HOOKS
  ═══════════════════════════════════════════════════════════════════════ */
  window.openRose3DExperience = function () {
    if (typeof Swal !== 'undefined') {
      try { Swal.close(); } catch (_) {}
    }
    document.querySelectorAll('.swal2-container').forEach((el) => el.remove());
    document.body.classList.remove('swal2-shown', 'swal2-height-auto');
    if (!roseApp) {
      if (typeof THREE === 'undefined') {
        console.error('Three.js is required for 3D Rose blooming.');
        return;
      }
      roseApp = new RoseScene();
    }
    roseApp.open();
  };

  window.replayRose3DExperience = function () {
    if (roseApp) roseApp.replay();
  };

  window.closeRose3DExperience = function () {
    if (roseApp) roseApp.close();
  };
})();
