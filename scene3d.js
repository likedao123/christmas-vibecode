import * as THREE from './vendor/three.module.min.js';

/**
 * ChristmasSpaceshipScene3D
 * A warm-amber 3D Christmas living cabin floating in deep space beside Earth & Moon.
 * Interactions:
 * - First-person walking inside cabin & flying straight through the panoramic viewport into deep space
 * - Click gift boxes -> Gaussian-splat volumetric particle explosion + cute 3D collectible reveal
 * - Click floor orbs -> Explode into a 3D floating luminous heart formation
 * - Click bed quilt -> Smoothly lift/flip blanket to reveal sleepy plush Christmas bear
 * - Click desk drawers -> Smoothly slide open 3 drawers with hidden mini treasures
 * - Click Christmas tree -> Springy wobble + golden bells drop, bounce & chime
 * - Toggle Full-Cabin Zero-Gravity -> All loose objects & bells float and tumble in weightlessness!
 */
export class ChristmasScene3D {
  constructor(canvas, audio, callbacks = {}) {
    this.canvas = canvas;
    this.audio = audio;
    this.callbacks = callbacks;

    this.state = {
      preset: 'amber',     // 'amber' | 'aurora' | 'cyber' | 'cozy'
      lightMode: 'warm',   // 'warm' | 'candy' | 'aurora' | 'neon'
      zeroG: false,
      inSpace: false,
      blanketOpen: false,
      pointerLocked: false
    };

    this.presets = {
      amber: {
        cabinGlow: new THREE.Color('#ffaa44'),
        hemiSky: new THREE.Color('#ffd9a8'),
        hemiGround: new THREE.Color('#3b2820'),
        lightMode: 'warm',
        exposure: 1.18
      },
      aurora: {
        cabinGlow: new THREE.Color('#5ef2c0'),
        hemiSky: new THREE.Color('#b5fff0'),
        hemiGround: new THREE.Color('#1d3442'),
        lightMode: 'aurora',
        exposure: 1.15
      },
      cyber: {
        cabinGlow: new THREE.Color('#ff54b0'),
        hemiSky: new THREE.Color('#ffb8ec'),
        hemiGround: new THREE.Color('#2c1642'),
        lightMode: 'neon',
        exposure: 1.22
      },
      cozy: {
        cabinGlow: new THREE.Color('#ff884d'),
        hemiSky: new THREE.Color('#ffe0bd'),
        hemiGround: new THREE.Color('#40241c'),
        lightMode: 'candy',
        exposure: 1.16
      }
    };

    this.lightPalettes = {
      warm: [0xffe082, 0xffb74d, 0xfff5c2, 0xff914d, 0xffd166],
      candy: [0xff6b8b, 0xffffff, 0x62ebc0, 0xffe066, 0xff9eb5],
      aurora: [0x6cf7cf, 0x70dcff, 0xc29eff, 0x8ef7ea, 0xdba1ff],
      neon: [0xff409a, 0x2cf7ff, 0xffee38, 0xc74dff, 0x6bff4d]
    };

    this.fortunes = [
      '🎁 高斯拆盒成功：解锁「星际圣诞小熊」！祝你永远被温暖包围 🧸',
      '🎁 高斯拆盒成功：解锁「迷你发光星河球」！愿每个愿望都闪闪发光 ✨',
      '🎁 高斯拆盒成功：解锁「糖霜姜饼人」！新的一年甜度超标 🍪',
      '🎁 高斯拆盒成功：解锁「星光水晶」！好运像失重一样轻盈降临 🌟',
      '🎁 高斯拆盒成功：解锁「VibeCode 黄金魔方」！灵感爆棚、代码丝滑 🚀'
    ];

    // First-person player state (starts facing viewport, Earth, tree, gifts & orbs!)
    this.player = {
      pos: new THREE.Vector3(-0.2, 0, 3.25),
      vel: new THREE.Vector3(),
      vy: 0,
      onGround: true,
      yaw: -0.06,
      pitch: 0.03,
      eyeHeight: 1.62,
      bobPhase: 0,
      stepDist: 0,
      moveSpeed: 4.4,
      spaceSpeed: 7.5,
      keys: { w: false, a: false, s: false, d: false, up: false, down: false },
      joy: { x: 0, y: 0 },
      vertInput: 0 // mobile up/down buttons
    };

    this.clock = new THREE.Clock();
    this.time = 0;

    // Interactive entity pools
    this.floatables = [];        // Objects affected by Zero-G!
    this.gifts = [];
    this.floorOrbs = [];
    this.drawers = [];
    this.fallenBells = [];
    this.treeLights = [];
    this.splatBursts = [];       // Gaussian-splat explosions & 3D heart formations
    this.floatingCollectibles = [];
    this.ambientMotes = null;

    // Tree wobble state
    this.treeWobble = { angleX: 0, angleZ: 0, velX: 0, velZ: 0 };
    this.blanketProgress = 0; // 0 = tucked, 1 = flipped open
    this.starPulse = 0;
    this.santaState = { active: false, progress: 0 };

    // Input state
    this.raycaster = new THREE.Raycaster();
    this.pointerNDC = new THREE.Vector2();
    this.dragState = { active: false, pointerId: null, startX: 0, startY: 0, lastX: 0, lastY: 0, moved: false };
    this.hoverTimer = 0;
    this.lastHoverLabel = '';

    this._initRenderer();
    this._initTextures();
    this._initLights();
    this._buildDeepSpaceAndPlanets();
    this._buildSpaceshipCabin();
    this._buildCuteChristmasTree();
    this._buildCozyBedWithBlanket();
    this._buildDeskWithDrawers();
    this._buildGiftBoxes();
    this._buildFloorOrbs();
    this._buildSpaceSanta();
    this._buildAmbientCabinDust();
    this._bindEvents();

    this._syncCamera(0, 0);
    this._animate();
  }

  _initRenderer() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#030612');

    this.camera = new THREE.PerspectiveCamera(
      64,
      window.innerWidth / window.innerHeight,
      0.08,
      450
    );
    this.scene.add(this.camera);

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      powerPreference: 'high-performance'
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.18;
  }

  _initTextures() {
    // Soft Gaussian Splat radial texture (smooth elliptical/Gaussian falloff!)
    const gc = document.createElement('canvas');
    gc.width = 128;
    gc.height = 128;
    const gg = gc.getContext('2d');
    const ggrad = gg.createRadialGradient(64, 64, 0, 64, 64, 62);
    ggrad.addColorStop(0.0, 'rgba(255,255,255,1.0)');
    ggrad.addColorStop(0.22, 'rgba(255,255,255,0.86)');
    ggrad.addColorStop(0.52, 'rgba(255,245,235,0.34)');
    ggrad.addColorStop(0.82, 'rgba(255,235,220,0.06)');
    ggrad.addColorStop(1.0, 'rgba(255,255,255,0.0)');
    gg.fillStyle = ggrad;
    gg.fillRect(0, 0, 128, 128);
    this.splatTex = new THREE.CanvasTexture(gc);

    // Warm Wood Plank Texture for Cabin Floor
    const wc = document.createElement('canvas');
    wc.width = 512;
    wc.height = 512;
    const wg = wc.getContext('2d');
    wg.fillStyle = '#5c3a26';
    wg.fillRect(0, 0, 512, 512);
    for (let y = 0; y < 512; y += 32) {
      wg.fillStyle = (y / 32) % 2 === 0 ? '#69432d' : '#573623';
      wg.fillRect(0, y, 512, 30);
      wg.fillStyle = 'rgba(25,12,5,0.38)';
      wg.fillRect(0, y + 30, 512, 2);
    }
    this.woodTex = new THREE.CanvasTexture(wc);
    this.woodTex.wrapS = THREE.RepeatWrapping;
    this.woodTex.wrapT = THREE.RepeatWrapping;
    this.woodTex.repeat.set(4, 4);
    this.woodTex.colorSpace = THREE.SRGBColorSpace;

    // Knitted Festive Quilt Blanket Texture
    const qc = document.createElement('canvas');
    qc.width = 256;
    qc.height = 256;
    const qg = qc.getContext('2d');
    qg.fillStyle = '#d9485b';
    qg.fillRect(0, 0, 256, 256);
    qg.strokeStyle = 'rgba(255, 240, 215, 0.45)';
    qg.lineWidth = 6;
    for (let i = -256; i < 512; i += 36) {
      qg.beginPath(); qg.moveTo(i, 0); qg.lineTo(i + 256, 256); qg.stroke();
      qg.beginPath(); qg.moveTo(i + 256, 0); qg.lineTo(i, 256); qg.stroke();
    }
    qg.fillStyle = '#ffe8b8';
    qg.fillRect(0, 0, 256, 22);
    qg.fillRect(0, 234, 256, 22);
    this.quiltTex = new THREE.CanvasTexture(qc);
    this.quiltTex.colorSpace = THREE.SRGBColorSpace;

    // Procedural High-Detail Blue Earth Texture
    const ec = document.createElement('canvas');
    ec.width = 1024;
    ec.height = 512;
    const eg = ec.getContext('2d');
    const sea = eg.createLinearGradient(0, 0, 0, 512);
    sea.addColorStop(0, '#1c4d8c');
    sea.addColorStop(0.5, '#0e3c78');
    sea.addColorStop(1, '#1a4985');
    eg.fillStyle = sea;
    eg.fillRect(0, 0, 1024, 512);

    // Stylized Continents
    const drawContinent = (blobs, col) => {
      eg.fillStyle = col;
      for (const [bx, by, rx, ry, rot] of blobs) {
        eg.save();
        eg.translate(bx, by);
        eg.rotate(rot);
        eg.beginPath();
        eg.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
        eg.fill();
        eg.restore();
      }
    };
    drawContinent([
      [210, 170, 95, 55, 0.3], [265, 245, 55, 42, -0.4], [295, 345, 52, 78, 0.25], // Americas
      [530, 165, 80, 48, -0.1], [545, 290, 68, 86, 0.12],                           // Europe + Africa
      [710, 175, 130, 68, 0.12], [790, 240, 72, 46, -0.25], [820, 355, 62, 42, 0.2] // Asia + Australia
    ], '#2f8a67');
    drawContinent([
      [215, 165, 65, 32, 0.3], [545, 270, 42, 44, 0.1], [720, 170, 88, 42, 0.12]
    ], '#4da872');
    // Polar snow caps
    eg.fillStyle = '#e8f4ff';
    eg.fillRect(0, 0, 1024, 34);
    eg.fillRect(0, 476, 1024, 36);
    // Warm city lights clusters on night side accents
    eg.fillStyle = 'rgba(255, 224, 130, 0.55)';
    for (let i = 0; i < 90; i++) {
      eg.beginPath();
      eg.arc(480 + Math.random() * 340, 125 + Math.random() * 140, 1.8, 0, Math.PI * 2);
      eg.fill();
    }
    this.earthTex = new THREE.CanvasTexture(ec);
    this.earthTex.colorSpace = THREE.SRGBColorSpace;

    // Earth Swirling Cloud Layer Texture
    const clc = document.createElement('canvas');
    clc.width = 1024;
    clc.height = 512;
    const clg = clc.getContext('2d');
    clg.clearRect(0, 0, 1024, 512);
    for (let i = 0; i < 160; i++) {
      const cx = Math.random() * 1024;
      const cy = 40 + Math.random() * 432;
      const rx = 25 + Math.random() * 85;
      const ry = 8 + Math.random() * 24;
      const grad = clg.createRadialGradient(cx, cy, 2, cx, cy, rx);
      grad.addColorStop(0, 'rgba(255,255,255,0.52)');
      grad.addColorStop(1, 'rgba(255,255,255,0)');
      clg.fillStyle = grad;
      clg.beginPath();
      clg.ellipse(cx, cy, rx, ry, (Math.random() - 0.5) * 0.4, 0, Math.PI * 2);
      clg.fill();
    }
    this.cloudTex = new THREE.CanvasTexture(clc);

    // Cratered Moon Texture
    const mc = document.createElement('canvas');
    mc.width = 512;
    mc.height = 256;
    const mg = mc.getContext('2d');
    mg.fillStyle = '#d9dce6';
    mg.fillRect(0, 0, 512, 256);
    for (let i = 0; i < 65; i++) {
      const mx = Math.random() * 512;
      const my = Math.random() * 256;
      const mr = 5 + Math.random() * 24;
      mg.fillStyle = 'rgba(130, 138, 158, 0.36)';
      mg.beginPath();
      mg.arc(mx, my, mr, 0, Math.PI * 2);
      mg.fill();
      mg.strokeStyle = 'rgba(248, 250, 255, 0.45)';
      mg.lineWidth = 1.5;
      mg.stroke();
    }
    this.moonTex = new THREE.CanvasTexture(mc);
    this.moonTex.colorSpace = THREE.SRGBColorSpace;

    // Desk Holographic Screen Texture
    const hc = document.createElement('canvas');
    hc.width = 512;
    hc.height = 256;
    const hg = hc.getContext('2d');
    hg.fillStyle = '#12182b';
    hg.fillRect(0, 0, 512, 256);
    hg.strokeStyle = '#ffbe66';
    hg.lineWidth = 6;
    hg.strokeRect(10, 10, 492, 236);
    hg.fillStyle = '#ffd166';
    hg.font = 'bold 34px Consolas, monospace';
    hg.fillText('🎄 XMAS-ORBITER // 2026', 34, 68);
    hg.fillStyle = '#6cf7cf';
    hg.font = '24px Consolas, monospace';
    hg.fillText('> CABIN TEMP: 22.5°C AMBER', 34, 122);
    hg.fillText('> EARTH DIST: 384 KM', 34, 162);
    hg.fillStyle = '#ff85a8';
    hg.fillText('> STATUS: MERRY VIBECODE ✨', 34, 206);
    this.holoScreenTex = new THREE.CanvasTexture(hc);
    this.holoScreenTex.colorSpace = THREE.SRGBColorSpace;
  }

  _initLights() {
    const p = this.presets.amber;
    this.hemiLight = new THREE.HemisphereLight(p.hemiSky, p.hemiGround, 0.92);
    this.scene.add(this.hemiLight);

    // Warm Amber Main Cabin Ceiling Glow
    this.cabinMainLight = new THREE.PointLight(0xffb866, 4.4, 22, 1.25);
    this.cabinMainLight.position.set(0, 3.45, 0.3);
    this.cabinMainLight.castShadow = true;
    this.cabinMainLight.shadow.mapSize.set(1024, 1024);
    this.cabinMainLight.shadow.bias = -0.0006;
    this.scene.add(this.cabinMainLight);

    // Warm Tree Golden Accent Light
    this.treeLight = new THREE.PointLight(0xffcb66, 2.8, 12, 1.4);
    this.treeLight.position.set(2.5, 2.2, -2.5);
    this.scene.add(this.treeLight);

    // Cozy Bedside Amber Reading Lamp Light
    this.bedLight = new THREE.PointLight(0xff9c4a, 2.2, 9, 1.5);
    this.bedLight.position.set(-3.4, 2.1, -0.8);
    this.scene.add(this.bedLight);

    // Crisp Sunlight illuminating Earth, Moon & Spaceship Hull in Deep Space
    this.sunLight = new THREE.DirectionalLight(0xfff4e0, 2.3);
    this.sunLight.position.set(45, 28, 30);
    this.scene.add(this.sunLight);
  }

  _buildDeepSpaceAndPlanets() {
    // 360° Deep Space Starfield
    const count = 2400;
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const tc = new THREE.Color();
    for (let i = 0; i < count; i++) {
      const u = Math.random();
      const v = Math.random();
      const theta = u * Math.PI * 2;
      const phi = Math.acos(2 * v - 1);
      const r = 95 + Math.random() * 140;
      pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = r * Math.cos(phi);
      pos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
      tc.setHSL(0.08 + Math.random() * 0.58, 0.35, 0.78 + Math.random() * 0.22);
      col[i * 3] = tc.r;
      col[i * 3 + 1] = tc.g;
      col[i * 3 + 2] = tc.b;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    starGeo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    this.starField = new THREE.Points(
      starGeo,
      new THREE.PointsMaterial({
        size: 1.55,
        map: this.splatTex,
        vertexColors: true,
        transparent: true,
        opacity: 0.92,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    this.scene.add(this.starField);

    // Soft Colorful Deep Space Nebula Clouds
    const nebSpots = [
      { pos: [-45, 28, -95], col: 0x3b6eff, sc: 68 },
      { pos: [48, -18, -88], col: 0xff5ca8, sc: 58 },
      { pos: [0, 42, -110], col: 0x5ef2c0, sc: 62 }
    ];
    for (const n of nebSpots) {
      const sp = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: this.splatTex,
          color: n.col,
          transparent: true,
          opacity: 0.14,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        })
      );
      sp.position.set(...n.pos);
      sp.scale.set(n.sc, n.sc, 1);
      this.scene.add(sp);
    }

    // 🌍 Magnificent Rotating 3D Earth right outside the panoramic viewport!
    this.earthGroup = new THREE.Group();
    this.earthGroup.position.set(-11, 3.2, -36);

    this.earthMesh = new THREE.Mesh(
      new THREE.SphereGeometry(12.2, 48, 36),
      new THREE.MeshStandardMaterial({
        map: this.earthTex,
        roughness: 0.58,
        metalness: 0.12
      })
    );
    this.earthMesh.rotation.z = 0.28;
    this.earthGroup.add(this.earthMesh);

    this.earthClouds = new THREE.Mesh(
      new THREE.SphereGeometry(12.42, 42, 32),
      new THREE.MeshStandardMaterial({
        map: this.cloudTex,
        transparent: true,
        opacity: 0.85,
        depthWrite: false,
        roughness: 0.9
      })
    );
    this.earthGroup.add(this.earthClouds);

    // Atmospheric Blue Fresnel Glow Rim Shader
    const atmoMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vViewDir;
        void main() {
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          vNormal = normalize(normalMatrix * normal);
          vViewDir = normalize(-mv.xyz);
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: `
        varying vec3 vNormal;
        varying vec3 vViewDir;
        void main() {
          float rim = pow(clamp(0.72 - dot(vNormal, vViewDir), 0.0, 1.0), 2.6);
          gl_FragColor = vec4(0.32, 0.74, 1.0, rim * 0.95);
        }
      `
    });
    this.earthGroup.add(new THREE.Mesh(new THREE.SphereGeometry(13.3, 40, 32), atmoMat));
    this.scene.add(this.earthGroup);

    // 🌕 Cratered 3D Moon gently orbiting beside Earth!
    this.moonPivot = new THREE.Group();
    this.moonPivot.position.copy(this.earthGroup.position);
    this.moonMesh = new THREE.Mesh(
      new THREE.SphereGeometry(3.2, 32, 24),
      new THREE.MeshStandardMaterial({ map: this.moonTex, roughness: 0.88 })
    );
    this.moonMesh.position.set(24, 7.5, 4.5);
    this.moonMesh.userData = { interactive: 'moon', label: '🌕 点击月球召唤太空圣诞老人' };
    this.moonPivot.add(this.moonMesh);

    const moonHalo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: this.splatTex,
        color: 0xe6eeff,
        transparent: true,
        opacity: 0.35,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    moonHalo.scale.set(12, 12, 1);
    this.moonMesh.add(moonHalo);
    this.scene.add(this.moonPivot);
  }

  _buildSpaceshipCabin() {
    this.cabinGroup = new THREE.Group();
    this.scene.add(this.cabinGroup);

    const wallMat = new THREE.MeshStandardMaterial({ color: 0x3b2c26, roughness: 0.68, metalness: 0.16 });
    const creamPanelMat = new THREE.MeshStandardMaterial({ color: 0xd9c3aa, roughness: 0.62, metalness: 0.08 });
    const hullMat = new THREE.MeshStandardMaterial({ color: 0xe6dfd8, roughness: 0.35, metalness: 0.45 });
    const darkMetalMat = new THREE.MeshStandardMaterial({ color: 0x262936, roughness: 0.42, metalness: 0.62 });
    this.amberStripMat = new THREE.MeshBasicMaterial({ color: 0xffb347 });

    // 1. Warm Wood Floor + Plush Round Cream Rug
    const floor = new THREE.Mesh(
      new THREE.BoxGeometry(10.6, 0.32, 11.0),
      new THREE.MeshStandardMaterial({ map: this.woodTex, roughness: 0.72 })
    );
    floor.position.set(0, -0.16, 0);
    floor.receiveShadow = true;
    this.cabinGroup.add(floor);

    const rug = new THREE.Mesh(
      new THREE.CylinderGeometry(3.05, 3.12, 0.05, 42),
      new THREE.MeshStandardMaterial({ color: 0xf4e4cf, roughness: 0.92 })
    );
    rug.position.set(0.15, 0.025, -0.35);
    rug.receiveShadow = true;
    this.cabinGroup.add(rug);

    const rugBorder = new THREE.Mesh(
      new THREE.TorusGeometry(2.96, 0.05, 8, 48),
      new THREE.MeshStandardMaterial({ color: 0xd96b52, roughness: 0.85 })
    );
    rugBorder.rotation.x = Math.PI / 2;
    rugBorder.position.set(0.15, 0.05, -0.35);
    this.cabinGroup.add(rugBorder);

    // 2. Curved Side Walls & Ceiling + Structural Warm-Amber Ribs
    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.32, 4.3, 11.0), wallMat);
    leftWall.position.set(-5.25, 2.15, 0);
    leftWall.receiveShadow = true;
    const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.32, 4.3, 11.0), wallMat);
    rightWall.position.set(5.25, 2.15, 0);
    rightWall.receiveShadow = true;
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(10.6, 4.3, 0.32), creamPanelMat);
    backWall.position.set(0, 2.15, 5.45);
    backWall.receiveShadow = true;
    const ceiling = new THREE.Mesh(new THREE.BoxGeometry(10.6, 0.32, 11.0), wallMat);
    ceiling.position.set(0, 4.25, 0);
    this.cabinGroup.add(leftWall, rightWall, backWall, ceiling);

    // Warm Cream Interior Acoustic Wall Panels + Amber LED Light Strips
    [-4.2, -1.6, 1.4, 4.0].forEach((zPos) => {
      // Overhead arched structural rib
      const ribTop = new THREE.Mesh(new THREE.BoxGeometry(10.2, 0.24, 0.34), darkMetalMat);
      ribTop.position.set(0, 4.04, zPos);
      const ribL = new THREE.Mesh(new THREE.BoxGeometry(0.28, 4.1, 0.34), darkMetalMat);
      ribL.position.set(-4.98, 2.05, zPos);
      const ribR = ribL.clone();
      ribR.position.x = 4.98;
      // Glowing Amber Strip tucked inside each rib!
      const stripTop = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.055, 0.08), this.amberStripMat);
      stripTop.position.set(0, 3.9, zPos);
      this.cabinGroup.add(ribTop, ribL, ribR, stripTop);
    });

    // Warm glowing floor baseboard strips
    [-5.02, 5.02].forEach((xSide) => {
      const baseStrip = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.08, 10.2), this.amberStripMat);
      baseStrip.position.set(xSide, 0.08, 0);
      this.cabinGroup.add(baseStrip);
    });

    // Back Wall Cozy Airlock Hatch & Festive Christmas Wreath
    const hatch = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 0.2, 24), darkMetalMat);
    hatch.rotation.x = Math.PI / 2;
    hatch.position.set(0, 2.0, 5.25);
    const hatchRing = new THREE.Mesh(new THREE.TorusGeometry(1.42, 0.08, 10, 32), this.amberStripMat);
    hatchRing.position.set(0, 2.0, 5.22);
    const wreath = new THREE.Mesh(
      new THREE.TorusGeometry(0.55, 0.14, 10, 24),
      new THREE.MeshStandardMaterial({ color: 0x25855a, roughness: 0.65 })
    );
    wreath.position.set(0, 2.2, 5.14);
    const wreathBow = new THREE.Mesh(
      new THREE.SphereGeometry(0.16, 10, 10),
      new THREE.MeshStandardMaterial({ color: 0xff5470, roughness: 0.35 })
    );
    wreathBow.position.set(0, 1.66, 5.1);
    this.cabinGroup.add(hatch, hatchRing, wreath, wreathBow);

    // 3. Front Wall (Z = -5.4) — Giant Panoramic Space Viewport (Walk-Through Forcefield!)
    // Frame top, bottom, left, right leaving a HUGE 8.4m x 3.2m crystal-clear opening!
    const vpBottom = new THREE.Mesh(new THREE.BoxGeometry(10.6, 0.5, 0.42), darkMetalMat);
    vpBottom.position.set(0, 0.25, -5.4);
    const vpTop = new THREE.Mesh(new THREE.BoxGeometry(10.6, 0.65, 0.42), darkMetalMat);
    vpTop.position.set(0, 3.92, -5.4);
    const vpLeft = new THREE.Mesh(new THREE.BoxGeometry(1.1, 4.3, 0.42), darkMetalMat);
    vpLeft.position.set(-4.75, 2.15, -5.4);
    const vpRight = new THREE.Mesh(new THREE.BoxGeometry(1.1, 4.3, 0.42), darkMetalMat);
    vpRight.position.set(4.75, 2.15, -5.4);
    this.cabinGroup.add(vpBottom, vpTop, vpLeft, vpRight);

    // Glowing Viewport Energy-Shield Rim & Ultra-Subtle Shimmering Membrane
    const shieldRimMat = new THREE.MeshBasicMaterial({ color: 0x70dcff });
    const rimBot = new THREE.Mesh(new THREE.BoxGeometry(8.4, 0.06, 0.08), shieldRimMat);
    rimBot.position.set(0, 0.52, -5.36);
    const rimTop = rimBot.clone();
    rimTop.position.y = 3.58;
    const rimL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 3.12, 0.08), shieldRimMat);
    rimL.position.set(-4.2, 2.05, -5.36);
    const rimR = rimL.clone();
    rimR.position.x = 4.2;
    this.cabinGroup.add(rimBot, rimTop, rimL, rimR);

    this.viewportMembrane = new THREE.Mesh(
      new THREE.PlaneGeometry(8.35, 3.05),
      new THREE.MeshBasicMaterial({
        color: 0x78dcff,
        transparent: true,
        opacity: 0.055,
        side: THREE.DoubleSide,
        depthWrite: false
      })
    );
    this.viewportMembrane.position.set(0, 2.05, -5.4);
    this.viewportMembrane.userData = { interactive: 'viewport', label: '🚀 直接走过去或点击穿过舷窗飞向地球！' };
    this.cabinGroup.add(this.viewportMembrane);

    // 4. Exterior Spacecraft Shell & Glowing Ion Thrusters (so looking back from space looks awesome!)
    const hullRing = new THREE.Mesh(new THREE.CylinderGeometry(6.3, 6.5, 11.4, 16, 1, true), hullMat);
    hullRing.rotation.x = Math.PI / 2;
    hullRing.position.set(0, 2.1, 0.1);
    this.cabinGroup.add(hullRing);

    const hullGoldBand = new THREE.Mesh(new THREE.TorusGeometry(6.48, 0.16, 10, 32), new THREE.MeshStandardMaterial({ color: 0xffc864, metalness: 0.7, roughness: 0.25 }));
    hullGoldBand.position.set(0, 2.1, -5.3);
    this.cabinGroup.add(hullGoldBand);

    // Rear Glowing Cyan Ion Engines
    [[-3.2, 2.1], [3.2, 2.1], [0, 4.6]].forEach(([ex, ey]) => {
      const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 1.15, 1.4, 16), darkMetalMat);
      nozzle.rotation.x = Math.PI / 2;
      nozzle.position.set(ex, ey, 6.2);
      const glow = new THREE.Mesh(new THREE.CircleGeometry(0.95, 16), new THREE.MeshBasicMaterial({ color: 0x4ae8ff }));
      glow.position.set(ex, ey, 6.92);
      const plume = new THREE.Sprite(
        new THREE.SpriteMaterial({ map: this.splatTex, color: 0x4ae8ff, transparent: true, opacity: 0.65, blending: THREE.AdditiveBlending, depthWrite: false })
      );
      plume.position.set(ex, ey, 7.6);
      plume.scale.set(4.5, 4.5, 1);
      this.cabinGroup.add(nozzle, glow, plume);
    });

    // Zero-G Status Halo Ring on Ceiling
    this.zeroGRingMat = new THREE.MeshBasicMaterial({ color: 0xffb347 });
    const ceilingRing = new THREE.Mesh(new THREE.TorusGeometry(1.75, 0.05, 8, 40), this.zeroGRingMat);
    ceilingRing.rotation.x = Math.PI / 2;
    ceilingRing.position.set(0, 4.02, -0.35);
    this.cabinGroup.add(ceilingRing);
  }

  _addCuteFace(parent, eyeY, eyeZ, eyeSpread, eyeR, cheekSpread, cheekY) {
    const blackMat = new THREE.MeshStandardMaterial({ color: 0x1a1d26, roughness: 0.15 });
    const whiteMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const blushMat = new THREE.MeshBasicMaterial({ color: 0xff85a8, transparent: true, opacity: 0.8 });
    [-eyeSpread, eyeSpread].forEach((ex) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(eyeR, 10, 10), blackMat);
      eye.position.set(ex, eyeY, eyeZ);
      parent.add(eye);
      const gl = new THREE.Mesh(new THREE.SphereGeometry(eyeR * 0.36, 8, 8), whiteMat);
      gl.position.set(ex + eyeR * 0.28, eyeY + eyeR * 0.3, eyeZ + eyeR * 0.78);
      parent.add(gl);
    });
    [-cheekSpread, cheekSpread].forEach((cx) => {
      const ch = new THREE.Mesh(new THREE.SphereGeometry(eyeR * 1.15, 8, 8), blushMat);
      ch.scale.set(1.3, 0.75, 0.45);
      ch.position.set(cx, cheekY, eyeZ - 0.01);
      parent.add(ch);
    });
  }

  _buildCuteChristmasTree() {
    this.treePivot = new THREE.Group();
    this.treePivot.position.set(2.9, 0.0, -3.15);
    this.scene.add(this.treePivot);

    const tag = { interactive: 'tree', label: '🎄 点击摇晃圣诞树，叮咚掉金铃铛！' };

    // Cozy Planter Pot + Trunk
    const pot = new THREE.Mesh(
      new THREE.CylinderGeometry(0.48, 0.38, 0.48, 16),
      new THREE.MeshStandardMaterial({ color: 0xd95b5b, roughness: 0.5 })
    );
    pot.position.y = 0.24;
    pot.castShadow = true;
    const potRim = new THREE.Mesh(new THREE.TorusGeometry(0.47, 0.06, 8, 20), new THREE.MeshStandardMaterial({ color: 0xffe082, metalness: 0.5, roughness: 0.3 }));
    potRim.rotation.x = Math.PI / 2;
    potRim.position.y = 0.48;
    this.treePivot.add(pot, potRim);

    const pineMat = new THREE.MeshStandardMaterial({ color: 0x1e7d5a, roughness: 0.66 });
    const snowMat = new THREE.MeshStandardMaterial({ color: 0xfffaf5, roughness: 0.55 });

    // Core + 5 Chubby Cloud-Puff Tiers (scaled perfectly for 4.2m cabin ceiling!)
    const core = new THREE.Mesh(new THREE.ConeGeometry(1.18, 2.7, 14), pineMat);
    core.position.y = 1.85;
    this.treePivot.add(core);

    const tiers = [
      { y: 0.92, ringR: 0.85, puffR: 0.48, count: 9 },
      { y: 1.48, ringR: 0.68, puffR: 0.42, count: 8 },
      { y: 2.0,  ringR: 0.50, puffR: 0.36, count: 7 },
      { y: 2.48, ringR: 0.30, puffR: 0.30, count: 6 },
      { y: 2.92, ringR: 0.0,  puffR: 0.34, count: 1 }
    ];
    tiers.forEach((tier, tIdx) => {
      for (let i = 0; i < tier.count; i++) {
        const a = (i / tier.count) * Math.PI * 2 + tIdx * 0.45;
        const px = Math.cos(a) * tier.ringR;
        const pz = Math.sin(a) * tier.ringR;
        const puff = new THREE.Mesh(new THREE.SphereGeometry(tier.puffR, 12, 10), pineMat);
        puff.scale.set(1.06, 0.78, 1.06);
        puff.position.set(px, tier.y, pz);
        puff.castShadow = true;
        this.treePivot.add(puff);

        const frost = new THREE.Mesh(
          new THREE.SphereGeometry(tier.puffR * 0.76, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.46),
          snowMat
        );
        frost.position.set(px, tier.y + tier.puffR * 0.14, pz);
        this.treePivot.add(frost);
      }
    });

    // Spiral Warm Glowing Fairy Bulbs
    const palette = this.lightPalettes[this.state.lightMode];
    const bulbGeo = new THREE.SphereGeometry(0.048, 8, 8);
    for (let i = 0; i < 64; i++) {
      const t = i / 63;
      const ang = t * Math.PI * 2 * 5.2;
      const y = 0.75 + t * 2.35;
      const r = 1.32 * (1 - t * 0.78) + 0.04;
      const hex = palette[i % palette.length];
      const mat = new THREE.MeshBasicMaterial({ color: hex });
      const bulb = new THREE.Mesh(bulbGeo, mat);
      bulb.position.set(Math.cos(ang) * r, y, Math.sin(ang) * r);
      const halo = new THREE.Sprite(
        new THREE.SpriteMaterial({ map: this.splatTex, color: hex, transparent: true, opacity: 0.72, blending: THREE.AdditiveBlending, depthWrite: false })
      );
      halo.scale.set(0.36, 0.36, 1);
      bulb.add(halo);
      this.treePivot.add(bulb);
      this.treeLights.push({ mat, halo, idx: i, t, phase: Math.random() * Math.PI * 2 });
    }

    // Dangling Golden Bells on the Tree Branches
    const bellMat = new THREE.MeshStandardMaterial({ color: 0xffd566, metalness: 0.75, roughness: 0.22, emissive: 0x5c3c00, emissiveIntensity: 0.35 });
    for (let i = 0; i < 8; i++) {
      const t = 0.18 + (i / 8) * 0.62;
      const a = i * 2.1;
      const r = 1.32 * (1 - t * 0.75) + 0.05;
      const bell = this._createBellMesh(bellMat, 0.85);
      bell.position.set(Math.cos(a) * r, 0.85 + t * 2.1, Math.sin(a) * r);
      this.treePivot.add(bell);
    }

    // Chubby Smiling Golden Star Topper!
    this.starGroup = new THREE.Group();
    this.starGroup.position.set(0, 3.42, 0);
    const starShape = new THREE.Shape();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? 0.3 : 0.16;
      const ang = (i * Math.PI) / 5 - Math.PI / 2;
      if (i === 0) starShape.moveTo(Math.cos(ang) * r, Math.sin(ang) * r);
      else starShape.lineTo(Math.cos(ang) * r, Math.sin(ang) * r);
    }
    starShape.closePath();
    const starGeo = new THREE.ExtrudeGeometry(starShape, { depth: 0.1, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.03, bevelSegments: 3 });
    starGeo.center();
    const starMesh = new THREE.Mesh(
      starGeo,
      new THREE.MeshStandardMaterial({ color: 0xffe875, emissive: 0xffb703, emissiveIntensity: 1.4, roughness: 0.2 })
    );
    this.starGroup.add(starMesh);
    this._addCuteFace(this.starGroup, 0.02, 0.1, 0.065, 0.024, 0.1, -0.02);
    const starHalo = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: this.splatTex, color: 0xffd76e, transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    starHalo.scale.set(1.5, 1.5, 1);
    this.starGroup.add(starHalo);
    this.treePivot.add(this.starGroup);

    this.treePivot.traverse((o) => { if (o.isMesh) o.userData = tag; });
  }

  _createBellMesh(mat, sc = 1) {
    const g = new THREE.Group();
    const body = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.16, 12), mat);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.02, 6, 12), mat);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = -0.075;
    const clapper = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 8), mat);
    clapper.position.y = -0.095;
    const bow = new THREE.Mesh(new THREE.SphereGeometry(0.042, 8, 8), new THREE.MeshStandardMaterial({ color: 0xff5470 }));
    bow.position.y = 0.09;
    g.add(body, rim, clapper, bow);
    g.scale.setScalar(sc);
    return g;
  }

  _buildCozyBedWithBlanket() {
    this.bedGroup = new THREE.Group();
    this.bedGroup.position.set(-3.65, 0, -0.55);
    this.scene.add(this.bedGroup);

    const frameMat = new THREE.MeshStandardMaterial({ color: 0x6b452f, roughness: 0.72 });
    const mattressMat = new THREE.MeshStandardMaterial({ color: 0xfff8ee, roughness: 0.85 });

    // Cozy Spaceship Bunk Base + Warm Under-Glow
    const base = new THREE.Mesh(new THREE.BoxGeometry(2.25, 0.42, 3.1), frameMat);
    base.position.y = 0.21;
    base.castShadow = true;
    base.receiveShadow = true;
    const headboard = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.35, 3.1), frameMat);
    headboard.position.set(-1.12, 0.72, 0);
    const led = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 2.8), this.amberStripMat);
    led.position.set(-0.98, 1.28, 0);
    const mattress = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.28, 2.95), mattressMat);
    mattress.position.y = 0.56;
    mattress.receiveShadow = true;
    this.bedGroup.add(base, headboard, led, mattress);

    // Two Plump Fluffy Pillows (registered as Zero-G Floatables!)
    const pillowMat = new THREE.MeshStandardMaterial({ color: 0xfff3e0, roughness: 0.82 });
    [-0.68, 0.68].forEach((pz, i) => {
      const p = new THREE.Mesh(new THREE.SphereGeometry(0.42, 16, 12), pillowMat);
      p.scale.set(0.85, 0.42, 1.15);
      p.position.set(-3.65 - 0.55, 0.84, -0.55 + pz);
      p.castShadow = true;
      this.scene.add(p);
      this._registerFloatable(p, p.position.clone(), new THREE.Euler(0, i * 0.15, 0));
    });

    // Cute Sleepy Plush Christmas Teddy Bear tucked under the blanket!
    this.bedBear = new THREE.Group();
    const bearMat = new THREE.MeshStandardMaterial({ color: 0xc98b5b, roughness: 0.82 });
    const bearBody = new THREE.Mesh(new THREE.SphereGeometry(0.26, 14, 12), bearMat);
    bearBody.scale.set(1.0, 0.85, 1.25);
    const bearHead = new THREE.Mesh(new THREE.SphereGeometry(0.22, 14, 12), bearMat);
    bearHead.position.set(-0.24, 0.12, 0);
    const earL = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), bearMat);
    earL.position.set(-0.32, 0.28, -0.15);
    const earR = earL.clone();
    earR.position.z = 0.15;
    const miniHat = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.26, 12), new THREE.MeshStandardMaterial({ color: 0xff5470 }));
    miniHat.position.set(-0.28, 0.36, 0);
    miniHat.rotation.z = 0.3;
    const miniPom = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 8), mattressMat);
    miniPom.position.set(-0.36, 0.48, 0);
    this.bedBear.add(bearBody, bearHead, earL, earR, miniHat, miniPom);
    this.bedBear.position.set(-3.45, 0.85, -0.45);
    this.bedBear.rotation.y = Math.PI * 0.5;
    this.scene.add(this.bedBear);
    this._registerFloatable(this.bedBear, this.bedBear.position.clone(), this.bedBear.rotation.clone(), () => this.state.blanketOpen);

    // Interactive Cozy Quilt Blanket (Pivots & Curls back smoothly when clicked -> 掀被子!)
    this.blanketPivot = new THREE.Group();
    this.blanketPivot.position.set(-3.65, 0.72, 0.85); // hinges neatly toward foot of bed
    const quiltMat = new THREE.MeshStandardMaterial({
      map: this.quiltTex,
      roughness: 0.82,
      side: THREE.DoubleSide
    });
    const quiltGeo = new THREE.BoxGeometry(2.18, 0.12, 2.08, 12, 1, 14);
    this.blanketMesh = new THREE.Mesh(quiltGeo, quiltMat);
    this.blanketMesh.position.set(0, 0.06, -1.04);
    this.blanketMesh.castShadow = true;
    this.blanketMesh.userData = { interactive: 'blanket', label: '🛏️ 点击掀开被子看看里面藏了什么！' };
    this.blanketPivot.add(this.blanketMesh);
    this.scene.add(this.blanketPivot);
  }

  _buildDeskWithDrawers() {
    this.deskGroup = new THREE.Group();
    this.deskGroup.position.set(4.15, 0, 1.55);
    this.deskGroup.rotation.y = -Math.PI / 2;
    this.scene.add(this.deskGroup);

    const woodMat = new THREE.MeshStandardMaterial({ color: 0x7a4e33, roughness: 0.62 });
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x2a2d3a, roughness: 0.45, metalness: 0.4 });
    const handleMat = new THREE.MeshStandardMaterial({ color: 0xffd166, emissive: 0x805500, emissiveIntensity: 0.6, metalness: 0.7, roughness: 0.2 });

    // Desk Tabletop + Cabinet Frame
    const top = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.12, 1.15), woodMat);
    top.position.y = 0.92;
    top.castShadow = true;
    top.receiveShadow = true;
    const cabBody = new THREE.Mesh(new THREE.BoxGeometry(2.68, 0.86, 1.05), darkMat);
    cabBody.position.y = 0.43;
    this.deskGroup.add(top, cabBody);

    // Glowing Curved Mini Spaceship Monitor
    const screenFrame = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.62, 0.06), darkMat);
    screenFrame.position.set(-0.4, 1.38, -0.25);
    const screenFace = new THREE.Mesh(
      new THREE.PlaneGeometry(1.1, 0.54),
      new THREE.MeshBasicMaterial({ map: this.holoScreenTex })
    );
    screenFace.position.set(-0.4, 1.38, -0.215);
    const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.14, 0.22, 10), darkMat);
    stand.position.set(-0.4, 1.04, -0.25);
    this.deskGroup.add(screenFrame, screenFace, stand);

    // Cute Hot Cocoa Mug on Desk (Registered as Zero-G Floatable!)
    const mug = new THREE.Group();
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.095, 0.2, 14), new THREE.MeshStandardMaterial({ color: 0xff6b81, roughness: 0.35 }));
    const cocoa = new THREE.Mesh(new THREE.CircleGeometry(0.095, 14), new THREE.MeshStandardMaterial({ color: 0x4a2511, roughness: 0.3 }));
    cocoa.rotation.x = -Math.PI / 2;
    cocoa.position.y = 0.085;
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.065, 0.02, 8, 12), new THREE.MeshStandardMaterial({ color: 0xfff5e6 }));
    handle.position.set(0.11, 0, 0);
    mug.add(cup, cocoa, handle);
    mug.position.set(4.15 - 0.12, 1.09, 1.55 - 0.72);
    this.scene.add(mug);
    this._registerFloatable(mug, mug.position.clone(), mug.rotation.clone());

    // 3 Interactive Sliding Drawers! (拉抽屉)
    const drawerSpecs = [
      { x: -0.82, treasure: 'cookie', desc: '🍪 拉开 1 号抽屉：发现香喷喷的圣诞姜饼曲奇！' },
      { x: 0.0,   treasure: 'stars',  desc: '⭐ 拉开 2 号抽屉：一捧星光糖果飘了出来！' },
      { x: 0.82,  treasure: 'card',   desc: '💳 拉开 3 号抽屉：发现「船长专属 VibeCode 金卡」！' }
    ];

    drawerSpecs.forEach((sp, idx) => {
      const dg = new THREE.Group();
      dg.position.set(sp.x, 0.48, 0);

      const box = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.62, 0.96), woodMat);
      const front = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.66, 0.06), woodMat);
      front.position.z = 0.51;
      const handleBar = new THREE.Mesh(new THREE.CapsuleGeometry(0.026, 0.22, 6, 8), handleMat);
      handleBar.rotation.z = Math.PI / 2;
      handleBar.position.set(0, 0.06, 0.57);
      dg.add(box, front, handleBar);

      // Cute Hidden Treasure tucked inside the drawer!
      if (sp.treasure === 'cookie') {
        for (let c = 0; c < 3; c++) {
          const ck = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.04, 12), new THREE.MeshStandardMaterial({ color: 0xd48b4b }));
          ck.position.set((c - 1) * 0.18, 0.32, 0.15);
          dg.add(ck);
        }
      } else if (sp.treasure === 'stars') {
        for (let s = 0; s < 4; s++) {
          const st = new THREE.Mesh(
            new THREE.OctahedronGeometry(0.085, 0),
            new THREE.MeshStandardMaterial({ color: 0xffe066, emissive: 0xffb703, emissiveIntensity: 1.1 })
          );
          st.position.set((s - 1.5) * 0.14, 0.34, 0.12);
          dg.add(st);
        }
      } else {
        const card = new THREE.Mesh(
          new THREE.BoxGeometry(0.38, 0.03, 0.24),
          new THREE.MeshStandardMaterial({ color: 0x5ef2c0, emissive: 0x2ec4b6, emissiveIntensity: 0.9, metalness: 0.6 })
        );
        card.position.set(0, 0.34, 0.14);
        dg.add(card);
      }

      const tag = { interactive: 'drawer', drawerIndex: idx, label: '🗄️ 点击拉开/合上飞船抽屉' };
      dg.traverse((o) => { if (o.isMesh) o.userData = tag; });
      this.deskGroup.add(dg);
      this.drawers.push({ group: dg, open: false, zOffset: 0, desc: sp.desc });
    });
  }

  _buildGiftBoxes() {
    // 5 Cute Plump Blind-Box Gifts (Click -> Gaussian Splat Explosion Unbox!)
    const specs = [
      { pos: [1.55, 0.3, -2.05], size: 0.56, color: 0xff6b81, ribbon: 0xffe680, toy: 'bear' },
      { pos: [2.25, 0.32, -1.6], size: 0.62, color: 0x4ecdc4, ribbon: 0xfff5d6, toy: 'planet' },
      { pos: [3.2, 0.28, -1.75], size: 0.52, color: 0xb388ff, ribbon: 0xffd166, toy: 'ginger' },
      { pos: [1.2, 0.27, -0.95], size: 0.5,  color: 0x5dade2, ribbon: 0xff758f, toy: 'crystal' },
      { pos: [-1.15, 0.3, -2.65], size: 0.56, color: 0xffaa4c, ribbon: 0xffffff, toy: 'cube' }
    ];

    specs.forEach((sp, idx) => {
      const g = new THREE.Group();
      const s = sp.size;
      const boxMat = new THREE.MeshStandardMaterial({ color: sp.color, roughness: 0.35, metalness: 0.1 });
      const ribMat = new THREE.MeshStandardMaterial({ color: sp.ribbon, roughness: 0.28, metalness: 0.25 });

      const body = new THREE.Mesh(new THREE.BoxGeometry(s, s, s), boxMat);
      body.castShadow = true;
      const rib1 = new THREE.Mesh(new THREE.BoxGeometry(s + 0.025, s + 0.02, s * 0.18), ribMat);
      const rib2 = new THREE.Mesh(new THREE.BoxGeometry(s * 0.18, s + 0.02, s + 0.025), ribMat);
      const bow1 = new THREE.Mesh(new THREE.TorusGeometry(s * 0.2, s * 0.06, 8, 14), ribMat);
      bow1.position.set(-s * 0.16, s * 0.56, 0);
      bow1.rotation.y = 0.4;
      const bow2 = bow1.clone();
      bow2.position.x = s * 0.16;
      bow2.rotation.y = -0.4;

      g.add(body, rib1, rib2, bow1, bow2);
      g.position.set(...sp.pos);
      g.rotation.y = idx * 0.65;

      const tag = { interactive: 'gift', giftIndex: idx, label: '🎁 点礼盒触发高斯爆炸拆盲盒！' };
      g.traverse((o) => { if (o.isMesh) o.userData = tag; });
      this.scene.add(g);

      const floatRef = this._registerFloatable(g, g.position.clone(), g.rotation.clone());
      this.gifts.push({ group: g, color: sp.color, ribbon: sp.ribbon, toy: sp.toy, opened: false, floatRef });
    });
  }

  _buildFloorOrbs() {
    // 6 Glossy Cute Glowing Floor Orbs (Click -> Explode into 3D Floating Heart Cloud!)
    const specs = [
      { pos: [-0.7, 0.24, -0.55], color: 0xff7597, r: 0.23 },
      { pos: [0.65, 0.22, -0.15], color: 0xffd166, r: 0.21 },
      { pos: [-0.25, 0.2, 0.65],  color: 0x6cf7cf, r: 0.19 },
      { pos: [1.1, 0.23, 0.72],   color: 0x70d6ff, r: 0.22 },
      { pos: [-1.45, 0.22, 0.35], color: 0xc792ff, r: 0.21 },
      { pos: [0.15, 0.21, -1.65], color: 0xff9a6c, r: 0.2 }
    ];

    specs.forEach((sp, idx) => {
      const mat = new THREE.MeshStandardMaterial({
        color: sp.color,
        emissive: sp.color,
        emissiveIntensity: 0.45,
        roughness: 0.14,
        metalness: 0.35
      });
      const orb = new THREE.Mesh(new THREE.SphereGeometry(sp.r, 22, 18), mat);
      orb.position.set(...sp.pos);
      orb.castShadow = true;
      orb.userData = { interactive: 'orb', orbIndex: idx, label: '🫧 点击落地小球炸成璀璨 3D 爱心！' };

      const halo = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: this.splatTex,
          color: sp.color,
          transparent: true,
          opacity: 0.48,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        })
      );
      halo.scale.set(sp.r * 4.2, sp.r * 4.2, 1);
      orb.add(halo);
      this.scene.add(orb);

      const floatRef = this._registerFloatable(orb, orb.position.clone(), new THREE.Euler());
      this.floorOrbs.push({ mesh: orb, color: sp.color, popped: false, respawnTimer: 0, floatRef });
    });
  }

  _buildSpaceSanta() {
    this.santaGroup = new THREE.Group();
    this.santaGroup.visible = false;
    const redMat = new THREE.MeshStandardMaterial({ color: 0xff4d6d, emissive: 0x450914 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xffe066, metalness: 0.6, emissive: 0x453000 });
    const deerMat = new THREE.MeshStandardMaterial({ color: 0xb8774b });

    const sleigh = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.8, 1.0), redMat);
    const runner = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.1, 0.9), goldMat);
    runner.position.y = -0.45;
    const hat = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.56, 10), redMat);
    hat.position.set(0.2, 0.85, 0);
    this.santaGroup.add(sleigh, runner, hat);

    [2.6, 4.2].forEach((dx, i) => {
      const deer = new THREE.Mesh(new THREE.SphereGeometry(0.42, 10, 10), deerMat);
      deer.scale.set(1.3, 0.85, 0.85);
      deer.position.set(dx, 0.1, 0);
      if (i === 1) {
        const nose = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), new THREE.MeshBasicMaterial({ color: 0xff2a55 }));
        nose.position.set(0.65, 0.15, 0);
        deer.add(nose);
      }
      this.santaGroup.add(deer);
    });
    this.santaGroup.add(new THREE.PointLight(0xffd86b, 3.0, 16));
    this.scene.add(this.santaGroup);
  }

  _buildAmbientCabinDust() {
    const count = 240;
    const pos = new Float32Array(count * 3);
    this.moteMeta = [];
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 9.5;
      pos[i * 3 + 1] = 0.25 + Math.random() * 3.5;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 9.8;
      this.moteMeta.push({ phase: Math.random() * Math.PI * 2, spd: 0.2 + Math.random() * 0.4 });
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    this.ambientMotes = new THREE.Points(
      geo,
      new THREE.PointsMaterial({
        size: 0.13,
        map: this.splatTex,
        color: 0xffe3a3,
        transparent: true,
        opacity: 0.65,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    this.scene.add(this.ambientMotes);
  }

  _registerFloatable(obj, homePos, homeRot, canFloatFn = null) {
    const item = {
      obj,
      homePos: homePos.clone(),
      homeRot: homeRot.clone(),
      vel: new THREE.Vector3(),
      rotVel: new THREE.Vector3(),
      canFloatFn,
      active: true
    };
    this.floatables.push(item);
    return item;
  }

  // ===== Signature Viral Interactions =====

  // 1. Gaussian Splat Particle Explosion Unboxing!
  _triggerGiftGaussianUnbox(idx) {
    const g = this.gifts[idx];
    if (!g) return;
    const origin = g.group.position.clone();

    // Hide gift temporarily & burst into 340 silky luminous Gaussian splats!
    g.group.visible = false;
    g.floatRef.active = false;
    g.opened = true;
    this.audio.playGaussianBurst();

    const num = 340;
    const pos = new Float32Array(num * 3);
    const col = new Float32Array(num * 3);
    const vels = [];
    const baseC = new THREE.Color(g.color);
    const ribC = new THREE.Color(g.ribbon);
    const goldC = new THREE.Color(0xffe89e);

    for (let i = 0; i < num; i++) {
      pos[i * 3] = origin.x + (Math.random() - 0.5) * 0.3;
      pos[i * 3 + 1] = origin.y + (Math.random() - 0.5) * 0.3;
      pos[i * 3 + 2] = origin.z + (Math.random() - 0.5) * 0.3;

      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const speed = 1.2 + Math.random() * 4.4;
      vels.push(new THREE.Vector3(
        Math.sin(phi) * Math.cos(theta) * speed,
        Math.abs(Math.cos(phi)) * speed * 0.9 + 0.8,
        Math.sin(phi) * Math.sin(theta) * speed
      ));

      const pick = i % 3 === 0 ? baseC : i % 3 === 1 ? ribC : goldC;
      col[i * 3] = pick.r;
      col[i * 3 + 1] = pick.g;
      col[i * 3 + 2] = pick.b;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const mat = new THREE.PointsMaterial({
      size: 0.34,
      map: this.splatTex,
      vertexColors: true,
      transparent: true,
      opacity: 1.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const points = new THREE.Points(geo, mat);
    this.scene.add(points);
    this.splatBursts.push({ type: 'gaussian', points, geo, mat, vels, life: 1.0, swirl: 1.6 });

    // Spawn a cute floating 3D collectible souvenir right where the gift exploded!
    const toy = this._createMiniCollectible(g.toy, g.color);
    toy.position.copy(origin).add(new THREE.Vector3(0, 0.35, 0));
    toy.scale.setScalar(0.01);
    this.scene.add(toy);
    this.floatingCollectibles.push({ mesh: toy, baseY: toy.position.y, age: 0, giftIdx: idx });

    this._notify(this.fortunes[idx % this.fortunes.length]);
    this._emitAction(`gifts[${idx}].gaussianUnbox()`);
  }

  _createMiniCollectible(type, accentHex) {
    const g = new THREE.Group();
    if (type === 'bear') {
      const m = new THREE.MeshStandardMaterial({ color: 0xfff5eb, roughness: 0.45 });
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 14), m);
      const eL = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), m);
      eL.position.set(-0.16, 0.18, 0);
      const eR = eL.clone(); eR.position.x = 0.16;
      const visor = new THREE.Mesh(new THREE.SphereGeometry(0.26, 16, 14), new THREE.MeshStandardMaterial({ color: 0x80ecff, transparent: true, opacity: 0.28, roughness: 0.1 }));
      g.add(head, eL, eR, visor);
      this._addCuteFace(g, 0.02, 0.2, 0.075, 0.028, 0.12, -0.04);
    } else if (type === 'planet') {
      const p = new THREE.Mesh(new THREE.SphereGeometry(0.2, 18, 16), new THREE.MeshStandardMaterial({ color: 0x58d5ff, emissive: 0x1a5c8a, roughness: 0.3 }));
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.035, 8, 28), new THREE.MeshStandardMaterial({ color: 0xffe066, emissive: 0x705000 }));
      ring.rotation.x = 1.15;
      g.add(p, ring);
    } else if (type === 'ginger') {
      const gm = new THREE.MeshStandardMaterial({ color: 0xc97e42, roughness: 0.6 });
      const h = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 10), gm);
      h.position.y = 0.15;
      const b = new THREE.Mesh(new THREE.CapsuleGeometry(0.12, 0.14, 6, 10), gm);
      b.position.y = -0.06;
      g.add(h, b);
      this._addCuteFace(g, 0.16, 0.13, 0.05, 0.02, 0.075, 0.11);
    } else if (type === 'crystal') {
      const c = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), new THREE.MeshStandardMaterial({ color: 0xffe066, emissive: 0xffaa22, emissiveIntensity: 0.9, metalness: 0.7, roughness: 0.15 }));
      g.add(c);
    } else {
      const c = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.3, 0.3), new THREE.MeshStandardMaterial({ color: accentHex, emissive: 0x5ef2c0, emissiveIntensity: 0.6, roughness: 0.25 }));
      g.add(c);
    }
    const glow = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: this.splatTex, color: 0xffe49e, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    glow.scale.set(1.1, 1.1, 1);
    g.add(glow);
    return g;
  }

  // 2. Pop Floor Orb into a 3D Luminous Floating Heart Cloud!
  _popFloorOrbToHeart(idx) {
    const o = this.floorOrbs[idx];
    if (!o || o.popped) return;

    const origin = o.mesh.position.clone().add(new THREE.Vector3(0, 0.45, 0));
    o.popped = true;
    o.mesh.visible = false;
    o.floatRef.active = false;
    o.respawnTimer = 7.5;
    this.audio.playHeartPop();

    // Parametric 3D Heart Point Cloud!
    const num = 190;
    const pos = new Float32Array(num * 3);
    const col = new Float32Array(num * 3);
    const targets = [];
    const cPink = new THREE.Color(0xff5c93);
    const cGold = new THREE.Color(0xffe082);
    const cOrb = new THREE.Color(o.color);

    for (let i = 0; i < num; i++) {
      pos[i * 3] = origin.x;
      pos[i * 3 + 1] = origin.y;
      pos[i * 3 + 2] = origin.z;

      const t = (i / num) * Math.PI * 2;
      const fill = 0.45 + Math.random() * 0.6;
      const hx = 16 * Math.pow(Math.sin(t), 3) * 0.042 * fill;
      const hy = (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * 0.042 * fill;
      const hz = (Math.random() - 0.5) * 0.26 * fill;

      // Orient heart to face the player!
      const localV = new THREE.Vector3(hx, hy, hz);
      localV.applyAxisAngle(new THREE.Vector3(0, 1, 0), this.player.yaw);
      targets.push(localV);

      const c = i % 3 === 0 ? cPink : i % 3 === 1 ? cOrb : cGold;
      col[i * 3] = c.r;
      col[i * 3 + 1] = c.g;
      col[i * 3 + 2] = c.b;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const mat = new THREE.PointsMaterial({
      size: 0.25,
      map: this.splatTex,
      vertexColors: true,
      transparent: true,
      opacity: 1,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const points = new THREE.Points(geo, mat);
    this.scene.add(points);
    this.splatBursts.push({ type: 'heart', points, geo, mat, origin, targets, age: 0, life: 1 });

    this._notify('💖 落地小球炸成了一颗 3D 发光爱心！');
    this._emitAction(`orbs[${idx}].explodeHeart()`);
  }

  // 3. Lift / Tuck Cozy Bed Blanket (掀被子!)
  toggleBlanket() {
    this.state.blanketOpen = !this.state.blanketOpen;
    this.audio.playBlanket();
    if (this.state.blanketOpen) {
      this._notify('🛏️ 掀开被子啦！一只戴圣诞帽的瞌睡小熊躲在里面 🧸');
    } else {
      this._notify('🛏️ 轻轻给圣诞小熊盖好暖暖的被子啦');
    }
    this._emitAction(`bed.blanket(${this.state.blanketOpen})`);
  }

  // 4. Slide Desk Drawer (拉抽屉!)
  toggleDrawer(idx) {
    const d = this.drawers[idx];
    if (!d) return;
    d.open = !d.open;
    this.audio.playDrawer();
    if (d.open) {
      this._notify(d.desc);
    }
    this._emitAction(`desk.drawer(${idx}, ${d.open})`);
  }

  // 5. Shake Christmas Tree -> Drop Golden Bells! (摇圣诞树掉铃铛!)
  shakeTree() {
    this.treeWobble.velZ += (Math.random() > 0.5 ? 1 : -1) * 2.8;
    this.treeWobble.velX += (Math.random() - 0.5) * 2.2;
    this.starPulse = 1;
    this.audio.playBellNote(Math.floor(Math.random() * 5));

    const bellMat = new THREE.MeshStandardMaterial({
      color: 0xffd86b,
      metalness: 0.78,
      roughness: 0.2,
      emissive: 0x6b4700,
      emissiveIntensity: 0.35
    });

    // Drop 3 bouncing golden bells!
    for (let i = 0; i < 3; i++) {
      const bell = this._createBellMesh(bellMat, 1.15);
      const a = Math.random() * Math.PI * 2;
      const r = 0.55 + Math.random() * 0.65;
      bell.position.set(
        this.treePivot.position.x + Math.cos(a) * r,
        1.4 + Math.random() * 1.4,
        this.treePivot.position.z + Math.sin(a) * r
      );
      this.scene.add(bell);

      const vel = new THREE.Vector3(Math.cos(a) * (1.2 + Math.random() * 1.2), 0.6 + Math.random() * 0.8, Math.sin(a) * (1.2 + Math.random() * 1.2));
      this.fallenBells.push({
        mesh: bell,
        vel,
        rotVel: new THREE.Vector3((Math.random() - 0.5) * 5, (Math.random() - 0.5) * 5, (Math.random() - 0.5) * 5),
        bounces: 0,
        note: (this.fallenBells.length + i) % 5
      });

      // Keep total bells tidy (max 24)
      if (this.fallenBells.length > 24) {
        const old = this.fallenBells.shift();
        this.scene.remove(old.mesh);
      }
    }

    this._notify('🎄 哗啦啦~ 摇晃圣诞树掉落了金色小铃铛！');
    this._emitAction('tree.shake()');
  }

  // 6. Toggle Full-Cabin Zero-Gravity! (全舱失重!)
  setZeroG(enabled) {
    this.state.zeroG = Boolean(enabled);
    this.audio.playZeroG(this.state.zeroG);
    this.zeroGRingMat.color.setHex(this.state.zeroG ? 0x5ef2ff : 0xffb347);

    if (this.state.zeroG) {
      for (const f of this.floatables) {
        if (!f.active) continue;
        if (f.canFloatFn && !f.canFloatFn()) continue;
        f.vel.set((Math.random() - 0.5) * 0.9, 0.55 + Math.random() * 0.75, (Math.random() - 0.5) * 0.9);
        f.rotVel.set((Math.random() - 0.5) * 1.2, (Math.random() - 0.5) * 1.2, (Math.random() - 0.5) * 1.2);
      }
      for (const b of this.fallenBells) {
        b.vel.set((Math.random() - 0.5) * 1.1, 0.7 + Math.random() * 0.8, (Math.random() - 0.5) * 1.1);
      }
      this._notify('🪐 已开启「全舱失重」！礼盒、小球、抱枕、铃铛全部漂浮起来啦！');
    } else {
      this._notify('⬇️ 重力已恢复，舱内物品缓缓落回地面');
    }
    if (this.callbacks.onStateChange) this.callbacks.onStateChange();
    return this.state.zeroG;
  }

  // 7. Fly Through Viewport Into Deep Space / Return to Cabin! (穿舷窗飞到深空看地球和月球!)
  toggleSpacewalk(forceSpace) {
    const goSpace = forceSpace !== undefined ? Boolean(forceSpace) : !this.state.inSpace;
    this.state.inSpace = goSpace;
    this.audio.playSpaceTransition(goSpace);

    if (goSpace) {
      // Smoothly position right outside the viewport facing Earth & Moon!
      this.player.pos.set(0, 1.8, -10.2);
      this.player.vel.set(0, 0, -2.5);
      this.player.yaw = 0.25;
      this.player.pitch = 0.06;
      this._notify('🚀 已穿过舷窗进入深空！自由飞向蔚蓝地球与月球，回头还能看圣诞飞船！');
    } else {
      this.player.pos.set(-0.2, 0, 2.8);
      this.player.vel.set(0, 0, 0);
      this.player.vy = 0;
      this.player.onGround = true;
      this.player.yaw = -0.06;
      this.player.pitch = 0.03;
      this._notify('🏠 已返回温暖的琥珀圣诞生活舱');
    }
    if (this.callbacks.onStateChange) this.callbacks.onStateChange();
  }

  // ===== Additional Controls & VibeCode API =====

  setPreset(name) {
    const p = this.presets[name];
    if (!p) return false;
    this.state.preset = name;
    this.state.lightMode = p.lightMode;
    this.renderer.toneMappingExposure = p.exposure;
    return true;
  }

  setLightMode(mode) {
    if (!this.lightPalettes[mode]) return false;
    this.state.lightMode = mode;
    return true;
  }

  setMoveInput(x, y) {
    this.player.joy.x = Math.max(-1, Math.min(1, x));
    this.player.joy.y = Math.max(-1, Math.min(1, y));
  }

  setVerticalInput(v) {
    this.player.vertInput = Math.max(-1, Math.min(1, v));
  }

  jump() {
    if (this.state.inSpace || this.state.zeroG) return;
    if (this.player.onGround) {
      this.player.vy = 5.2;
      this.player.onGround = false;
      this.audio.playJump();
    }
  }

  togglePointerLock() {
    if (document.pointerLockElement === this.canvas) {
      document.exitPointerLock();
    } else if (this.canvas.requestPointerLock) {
      this.canvas.requestPointerLock();
    }
  }

  triggerSanta() {
    this.santaState.active = true;
    this.santaState.progress = 0;
    this.santaGroup.visible = true;
    this.audio.playSleigh();
    this._notify('🛷 太空圣诞老人驾着驯鹿雪橇飞过地球和舷窗啦！');
  }

  popAllParty() {
    // Fun VibeCode command: shake tree + zeroG + pop orbs!
    this.setZeroG(true);
    this.shakeTree();
    this.floorOrbs.forEach((o, i) => {
      if (!o.popped) setTimeout(() => this._popFloorOrbToHeart(i), i * 160);
    });
  }

  triggerCenterAction() {
    this._interactAtNDC(0, 0);
  }

  _getInteractiveTargets() {
    return [
      this.treePivot,
      this.blanketMesh,
      this.viewportMembrane,
      this.moonMesh,
      ...this.drawers.map((d) => d.group),
      ...this.gifts.filter((g) => !g.opened).map((g) => g.group),
      ...this.floorOrbs.filter((o) => !o.popped).map((o) => o.mesh)
    ];
  }

  _interactAtNDC(ndcX, ndcY) {
    this.pointerNDC.set(ndcX, ndcY);
    this.raycaster.setFromCamera(this.pointerNDC, this.camera);
    const hits = this.raycaster.intersectObjects(this._getInteractiveTargets(), true);
    if (hits.length === 0) return;

    const hit = hits[0];
    const kind = hit.object.userData.interactive;

    if (kind === 'gift') {
      this._triggerGiftGaussianUnbox(hit.object.userData.giftIndex);
    } else if (kind === 'orb') {
      this._popFloorOrbToHeart(hit.object.userData.orbIndex);
    } else if (kind === 'blanket') {
      this.toggleBlanket();
    } else if (kind === 'drawer') {
      this.toggleDrawer(hit.object.userData.drawerIndex);
    } else if (kind === 'tree') {
      this.shakeTree();
    } else if (kind === 'viewport') {
      this.toggleSpacewalk(!this.state.inSpace);
    } else if (kind === 'moon') {
      this.triggerSanta();
    }
  }

  _notify(msg) {
    if (this.callbacks.onToast) this.callbacks.onToast(msg);
  }

  _emitAction(codeStr) {
    if (this.callbacks.onAction) this.callbacks.onAction(codeStr);
  }

  // ===== Event Binding =====

  _bindEvents() {
    window.addEventListener('resize', () => {
      this.camera.aspect = window.innerWidth / window.innerHeight;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(window.innerWidth, window.innerHeight);
    });

    const onKey = (e, down) => {
      const tag = document.activeElement && document.activeElement.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      const k = e.key.toLowerCase();
      if (k === 'w' || e.key === 'ArrowUp') this.player.keys.w = down;
      if (k === 's' || e.key === 'ArrowDown') this.player.keys.s = down;
      if (k === 'a' || e.key === 'ArrowLeft') this.player.keys.a = down;
      if (k === 'd' || e.key === 'ArrowRight') this.player.keys.d = down;
      if (e.code === 'Space') {
        if (down) {
          e.preventDefault();
          if (!this.state.inSpace && !this.state.zeroG) this.jump();
        }
        this.player.keys.up = down;
      }
      if (e.key === 'Shift' || k === 'q') this.player.keys.down = down;
      if (down && k === 'e') this._interactAtNDC(0, 0);
    };
    window.addEventListener('keydown', (e) => onKey(e, true));
    window.addEventListener('keyup', (e) => onKey(e, false));
    window.addEventListener('blur', () => {
      this.player.keys = { w: false, a: false, s: false, d: false, up: false, down: false };
    });

    document.addEventListener('pointerlockchange', () => {
      this.state.pointerLocked = document.pointerLockElement === this.canvas;
      if (this.callbacks.onPointerLockChange) this.callbacks.onPointerLockChange(this.state.pointerLocked);
    });

    this.canvas.addEventListener('pointerdown', (e) => {
      if (this.state.pointerLocked) {
        this._interactAtNDC(0, 0);
        return;
      }
      this.dragState.active = true;
      this.dragState.pointerId = e.pointerId;
      this.dragState.startX = e.clientX;
      this.dragState.startY = e.clientY;
      this.dragState.lastX = e.clientX;
      this.dragState.lastY = e.clientY;
      this.dragState.moved = false;
      this.canvas.setPointerCapture(e.pointerId);
    });

    this.canvas.addEventListener('pointermove', (e) => {
      if (this.state.pointerLocked) {
        this.player.yaw -= e.movementX * 0.0024;
        this.player.pitch = Math.max(-1.25, Math.min(1.25, this.player.pitch - e.movementY * 0.0024));
        return;
      }
      if (!this.dragState.active || e.pointerId !== this.dragState.pointerId) return;
      const dx = e.clientX - this.dragState.lastX;
      const dy = e.clientY - this.dragState.lastY;
      this.dragState.lastX = e.clientX;
      this.dragState.lastY = e.clientY;
      if (Math.hypot(e.clientX - this.dragState.startX, e.clientY - this.dragState.startY) > 6) {
        this.dragState.moved = true;
      }
      const sens = e.pointerType === 'touch' ? 0.0042 : 0.0032;
      this.player.yaw -= dx * sens;
      this.player.pitch = Math.max(-1.25, Math.min(1.25, this.player.pitch - dy * sens));
    });

    const endDrag = (e) => {
      if (!this.dragState.active || e.pointerId !== this.dragState.pointerId) return;
      this.dragState.active = false;
      try { this.canvas.releasePointerCapture(e.pointerId); } catch (_) {}
      if (!this.dragState.moved) {
        const rect = this.canvas.getBoundingClientRect();
        const ndcX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        const ndcY = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        this._interactAtNDC(ndcX, ndcY);
      }
    };
    this.canvas.addEventListener('pointerup', endDrag);
    this.canvas.addEventListener('pointercancel', endDrag);
  }

  // ===== Main Loop =====

  _animate() {
    requestAnimationFrame(() => this._animate());
    const dt = Math.min(0.05, this.clock.getDelta());
    this.time += dt;

    this._updatePlayer(dt);
    this._updateEnvironment(dt);
    this._updateCabinProps(dt);
    this._updateFloatablesAndBells(dt);
    this._updateBurstsAndCollectibles(dt);
    this._updateHoverHint(dt);

    this.renderer.render(this.scene, this.camera);
  }

  _updatePlayer(dt) {
    let moveF = (this.player.keys.w ? 1 : 0) - (this.player.keys.s ? 1 : 0) + this.player.joy.y;
    let moveR = (this.player.keys.d ? 1 : 0) - (this.player.keys.a ? 1 : 0) + this.player.joy.x;
    const len = Math.hypot(moveF, moveR);
    if (len > 1) { moveF /= len; moveR /= len; }

    const vert = (this.player.keys.up ? 1 : 0) - (this.player.keys.down ? 1 : 0) + this.player.vertInput;

    if (this.state.inSpace) {
      // Smooth 3D Deep-Space Flight!
      const forward = new THREE.Vector3(0, 0, -1).applyQuaternion(this.camera.quaternion);
      const right = new THREE.Vector3(1, 0, 0).applyQuaternion(this.camera.quaternion);
      const targetVel = new THREE.Vector3()
        .addScaledVector(forward, moveF * this.player.spaceSpeed)
        .addScaledVector(right, moveR * this.player.spaceSpeed);
      targetVel.y += vert * 5.0;

      this.player.vel.lerp(targetVel, Math.min(1, dt * 3.8));
      this.player.pos.addScaledVector(this.player.vel, dt);

      // Keep inside grand deep-space sightseeing sphere
      const dist = this.player.pos.length();
      if (dist > 62) this.player.pos.multiplyScalar(62 / dist);

      // Fly back through the giant panoramic viewport to re-enter the cabin!
      if (
        this.player.pos.z > -5.15 && this.player.pos.z < 5.0 &&
        Math.abs(this.player.pos.x) < 4.1 &&
        this.player.pos.y > -0.2 && this.player.pos.y < 3.6
      ) {
        this.state.inSpace = false;
        this.audio.playSpaceTransition(false);
        this._notify('🏠 欢迎飞回暖琥珀圣诞生活舱！');
        if (this.callbacks.onStateChange) this.callbacks.onStateChange();
      }
      this._syncCamera(dt, 0);
      return;
    }

    // Inside Cabin Movement (Walk or Buoyant Zero-G Float)
    const sinY = Math.sin(this.player.yaw);
    const cosY = Math.cos(this.player.yaw);
    const spd = this.state.zeroG ? 3.8 : this.player.moveSpeed;
    const targetVx = (-sinY * moveF + cosY * moveR) * spd;
    const targetVz = (-cosY * moveF - sinY * moveR) * spd;

    const accel = Math.min(1, dt * (this.state.zeroG ? 4.5 : 11));
    this.player.vel.x += (targetVx - this.player.vel.x) * accel;
    this.player.vel.z += (targetVz - this.player.vel.z) * accel;

    this.player.pos.x += this.player.vel.x * dt;
    this.player.pos.z += this.player.vel.z * dt;

    // Cabin Wall Collisions — EXCEPT front viewport opening lets you walk straight into deep space!
    const inViewportCorridor = Math.abs(this.player.pos.x) < 3.9;
    this.player.pos.x = Math.max(-4.55, Math.min(4.55, this.player.pos.x));
    this.player.pos.z = Math.min(4.7, this.player.pos.z);

    if (!inViewportCorridor) {
      this.player.pos.z = Math.max(-4.75, this.player.pos.z);
    } else if (this.player.pos.z < -5.35) {
      // Crossed through the panoramic viewport energy shield into Deep Space!
      this.state.inSpace = true;
      this.player.vel.z = -3.2;
      this.audio.playSpaceTransition(true);
      this._notify('🚀 穿过全景舷窗！你已进入深空，自由飞向地球与月球吧！');
      if (this.callbacks.onStateChange) this.callbacks.onStateChange();
    }

    // Soft furniture keep-out (Tree, Bed, Desk)
    const pushOut = (cx, cz, r) => {
      const dx = this.player.pos.x - cx;
      const dz = this.player.pos.z - cz;
      const d = Math.hypot(dx, dz);
      if (d < r && d > 0.001) {
        this.player.pos.x = cx + (dx / d) * r;
        this.player.pos.z = cz + (dz / d) * r;
      }
    };
    pushOut(2.9, -3.15, 1.35);  // Tree
    pushOut(-3.65, -0.55, 1.6); // Bed
    pushOut(4.15, 1.55, 1.2);   // Desk

    // Vertical Physics inside Cabin
    if (this.state.zeroG) {
      this.player.vy += (vert * 3.5 - this.player.vy * 2.2) * dt;
      this.player.pos.y += this.player.vy * dt + Math.sin(this.time * 1.6) * 0.08 * dt;
      this.player.pos.y = Math.max(0.25, Math.min(1.9, this.player.pos.y));
      this.player.onGround = false;
    } else {
      if (!this.player.onGround || this.player.vy > 0 || this.player.pos.y > 0) {
        this.player.vy -= 15.0 * dt;
        this.player.pos.y += this.player.vy * dt;
        if (this.player.pos.y <= 0) {
          this.player.pos.y = 0;
          this.player.vy = 0;
          this.player.onGround = true;
        }
      }
    }

    const horizSpeed = Math.hypot(this.player.vel.x, this.player.vel.z);
    if (horizSpeed > 0.4 && this.player.onGround && !this.state.zeroG) {
      this.player.bobPhase += dt * horizSpeed * 2.2;
      this.player.stepDist += horizSpeed * dt;
      if (this.player.stepDist > 1.35) {
        this.player.stepDist = 0;
        this.audio.playFootstep();
      }
    }

    this._syncCamera(dt, horizSpeed);
  }

  _syncCamera(dt, horizSpeed) {
    const bobAmt = (!this.state.inSpace && !this.state.zeroG && this.player.onGround) ? Math.min(1, horizSpeed / 4) : 0;
    const bobY = Math.sin(this.player.bobPhase) * 0.045 * bobAmt;
    this.camera.position.set(
      this.player.pos.x,
      this.player.pos.y + this.player.eyeHeight + bobY,
      this.player.pos.z
    );
    this.camera.rotation.order = 'YXZ';
    this.camera.rotation.y = this.player.yaw;
    this.camera.rotation.x = this.player.pitch;
  }

  _updateEnvironment(dt) {
    const p = this.presets[this.state.preset];
    const k = Math.min(1, dt * 2.5);
    this.amberStripMat.color.lerp(p.cabinGlow, k);
    this.cabinMainLight.color.lerp(p.cabinGlow, k);
    this.hemiLight.color.lerp(p.hemiSky, k);
    this.hemiLight.groundColor.lerp(p.hemiGround, k);

    // Rotate Earth, Clouds & Orbit Moon gracefully!
    this.earthMesh.rotation.y += dt * 0.045;
    this.earthClouds.rotation.y += dt * 0.068;
    this.moonPivot.rotation.y = Math.sin(this.time * 0.06) * 0.25;
    this.moonMesh.rotation.y += dt * 0.08;
    this.starField.rotation.y += dt * 0.002;

    // Gentle floating warm dust motes inside cabin
    const mp = this.ambientMotes.geometry.attributes.position;
    for (let i = 0; i < this.moteMeta.length; i++) {
      const m = this.moteMeta[i];
      let y = mp.getY(i) + (this.state.zeroG ? 0.22 : 0.05) * m.spd * dt;
      let x = mp.getX(i) + Math.sin(this.time * 0.8 + m.phase) * 0.06 * dt;
      if (y > 3.85) y = 0.2;
      mp.setXYZ(i, x, y, mp.getZ(i));
    }
    mp.needsUpdate = true;

    // Space Santa sleigh flying between Earth & Cabin Viewport!
    if (this.santaState.active) {
      this.santaState.progress += dt * 0.1;
      const t = this.santaState.progress;
      this.santaGroup.position.set(
        -22 + t * 44,
        3.5 + Math.sin(t * Math.PI * 2) * 2.0,
        -14 - Math.sin(t * Math.PI) * 5
      );
      this.santaGroup.rotation.y = 0;
      if (t >= 1) {
        this.santaState.active = false;
        this.santaGroup.visible = false;
      }
    }
  }

  _updateCabinProps(dt) {
    // Christmas Tree Spring Wobble!
    const spX = -32 * this.treeWobble.angleX - 4.2 * this.treeWobble.velX;
    const spZ = -32 * this.treeWobble.angleZ - 4.2 * this.treeWobble.velZ;
    this.treeWobble.velX += spX * dt;
    this.treeWobble.velZ += spZ * dt;
    this.treeWobble.angleX += this.treeWobble.velX * dt;
    this.treeWobble.angleZ += this.treeWobble.velZ * dt;
    this.treePivot.rotation.x = this.treeWobble.angleX;
    this.treePivot.rotation.z = this.treeWobble.angleZ;

    // Tree Fairy Lights & Smiling Star
    const palette = this.lightPalettes[this.state.lightMode] || this.lightPalettes.warm;
    for (const lt of this.treeLights) {
      const hex = palette[lt.idx % palette.length];
      lt.mat.color.setHex(hex);
      lt.halo.material.color.setHex(hex);
      const pulse = 0.45 + 0.55 * Math.sin(this.time * 3.0 + lt.phase);
      lt.halo.material.opacity = 0.25 + pulse * 0.68;
    }
    if (this.starPulse > 0) this.starPulse = Math.max(0, this.starPulse - dt * 1.4);
    this.starGroup.rotation.y = this.time * 0.8;
    this.starGroup.scale.setScalar(1 + Math.sin(this.time * 3.5) * 0.05 + this.starPulse * 0.3);

    // Bed Blanket Smooth Lift/Tuck Animation!
    const targetB = this.state.blanketOpen ? 1 : 0;
    this.blanketProgress += (targetB - this.blanketProgress) * Math.min(1, dt * 6.5);
    this.blanketPivot.rotation.x = this.blanketProgress * 2.15;
    this.blanketPivot.position.y = 0.72 + Math.sin(this.blanketProgress * Math.PI) * 0.18;

    // Sliding Desk Drawers Animation!
    for (const d of this.drawers) {
      const targetZ = d.open ? 0.52 : 0;
      d.zOffset += (targetZ - d.zOffset) * Math.min(1, dt * 9);
      d.group.position.z = d.zOffset;
    }

    // Floor Orb Respawn Timer
    for (const o of this.floorOrbs) {
      if (o.popped) {
        o.respawnTimer -= dt;
        if (o.respawnTimer <= 0) {
          o.popped = false;
          o.mesh.visible = true;
          o.mesh.position.copy(o.floatRef.homePos);
          o.floatRef.active = true;
        }
      }
    }
  }

  _updateFloatablesAndBells(dt) {
    // 1. Registered Cabin Floatables (Gifts, Orbs, Pillows, Cocoa Mug, Bed Bear)
    for (const f of this.floatables) {
      if (!f.active) continue;
      const canFloat = !f.canFloatFn || f.canFloatFn();

      if (this.state.zeroG && canFloat) {
        f.obj.position.addScaledVector(f.vel, dt);
        f.obj.rotation.x += f.rotVel.x * dt;
        f.obj.rotation.y += f.rotVel.y * dt;
        f.obj.rotation.z += f.rotVel.z * dt;

        // Soft bounce inside cabin volume
        if (f.obj.position.x < -4.3 || f.obj.position.x > 4.3) {
          f.vel.x *= -0.88;
          f.obj.position.x = Math.max(-4.3, Math.min(4.3, f.obj.position.x));
        }
        if (f.obj.position.z < -4.4 || f.obj.position.z > 4.4) {
          f.vel.z *= -0.88;
          f.obj.position.z = Math.max(-4.4, Math.min(4.4, f.obj.position.z));
        }
        if (f.obj.position.y < 0.35 || f.obj.position.y > 3.55) {
          f.vel.y *= -0.88;
          f.obj.position.y = Math.max(0.35, Math.min(3.55, f.obj.position.y));
        }
      } else {
        // Gently return to home position & orientation under gravity
        f.obj.position.lerp(f.homePos, Math.min(1, dt * 4.2));
        f.obj.rotation.x += (f.homeRot.x - f.obj.rotation.x) * Math.min(1, dt * 4.5);
        f.obj.rotation.y += (f.homeRot.y - f.obj.rotation.y) * Math.min(1, dt * 4.5);
        f.obj.rotation.z += (f.homeRot.z - f.obj.rotation.z) * Math.min(1, dt * 4.5);
      }
    }

    // 2. Fallen Golden Bells from Christmas Tree (Bounce under gravity, Float in Zero-G!)
    for (const b of this.fallenBells) {
      if (this.state.zeroG) {
        b.mesh.position.addScaledVector(b.vel, dt);
        b.mesh.rotation.x += b.rotVel.x * 0.4 * dt;
        b.mesh.rotation.y += b.rotVel.y * 0.4 * dt;
        if (Math.abs(b.mesh.position.x) > 4.4) b.vel.x *= -0.85;
        if (Math.abs(b.mesh.position.z) > 4.5) b.vel.z *= -0.85;
        if (b.mesh.position.y < 0.2 || b.mesh.position.y > 3.6) b.vel.y *= -0.85;
      } else {
        if (b.mesh.position.y > 0.14 || Math.abs(b.vel.y) > 0.1) {
          b.vel.y -= 12.5 * dt;
          b.mesh.position.addScaledVector(b.vel, dt);
          b.mesh.rotation.x += b.rotVel.x * dt;
          b.mesh.rotation.z += b.rotVel.z * dt;
          if (b.mesh.position.y <= 0.14) {
            b.mesh.position.y = 0.14;
            if (Math.abs(b.vel.y) > 1.2 && b.bounces < 3) {
              this.audio.playBellNote(b.note);
            }
            b.bounces++;
            b.vel.y = -b.vel.y * 0.45;
            b.vel.x *= 0.65;
            b.vel.z *= 0.65;
            if (Math.abs(b.vel.y) < 0.3) b.vel.set(0, 0, 0);
          }
        }
      }
    }
  }

  _updateBurstsAndCollectibles(dt) {
    // Gaussian Splat Explosions & 3D Floating Heart Clouds
    for (let i = this.splatBursts.length - 1; i >= 0; i--) {
      const b = this.splatBursts[i];
      const p = b.geo.attributes.position;

      if (b.type === 'gaussian') {
        b.life -= dt * 0.48;
        for (let j = 0; j < b.vels.length; j++) {
          const v = b.vels[j];
          v.multiplyScalar(0.965);
          if (!this.state.zeroG) v.y -= 1.2 * dt;
          // Silky vortex swirl
          const vx = v.x;
          v.x = vx * Math.cos(dt * b.swirl) - v.z * Math.sin(dt * b.swirl);
          v.z = vx * Math.sin(dt * b.swirl) + v.z * Math.cos(dt * b.swirl);
          p.setXYZ(j, p.getX(j) + v.x * dt, p.getY(j) + v.y * dt, p.getZ(j) + v.z * dt);
        }
        p.needsUpdate = true;
        b.mat.opacity = Math.max(0, b.life);
      } else if (b.type === 'heart') {
        b.age += dt;
        b.life -= dt * 0.28;
        const expand = 1 - Math.pow(1 - Math.min(1, b.age * 2.4), 3);
        const pulse = 1 + Math.sin(b.age * 6) * 0.06;
        const liftY = b.age * 0.48;
        for (let j = 0; j < b.targets.length; j++) {
          const tv = b.targets[j];
          p.setXYZ(
            j,
            b.origin.x + tv.x * expand * pulse,
            b.origin.y + tv.y * expand * pulse + liftY,
            b.origin.z + tv.z * expand * pulse
          );
        }
        p.needsUpdate = true;
        b.mat.opacity = Math.max(0, Math.min(1, b.life * 1.4));
      }

      if (b.life <= 0) {
        this.scene.remove(b.points);
        b.geo.dispose();
        b.mat.dispose();
        this.splatBursts.splice(i, 1);
      }
    }

    // Floating Unboxed Cute Collectibles
    for (let i = this.floatingCollectibles.length - 1; i >= 0; i--) {
      const c = this.floatingCollectibles[i];
      c.age += dt;
      const sc = Math.min(1, c.age * 2.8);
      c.mesh.scale.setScalar(sc);
      c.mesh.rotation.y += dt * 1.6;
      c.mesh.position.y = c.baseY + Math.sin(c.age * 2.5) * 0.14 + (this.state.zeroG ? 0.5 : 0);
      // After 14s, politely reset gift so friends can unbox it again!
      if (c.age > 14) {
        this.scene.remove(c.mesh);
        const g = this.gifts[c.giftIdx];
        if (g) {
          g.opened = false;
          g.group.visible = true;
          g.group.position.copy(g.floatRef.homePos);
          g.floatRef.active = true;
        }
        this.floatingCollectibles.splice(i, 1);
      }
    }
  }

  _updateHoverHint(dt) {
    this.hoverTimer += dt;
    if (this.hoverTimer < 0.12) return;
    this.hoverTimer = 0;

    this.pointerNDC.set(0, 0);
    this.raycaster.setFromCamera(this.pointerNDC, this.camera);
    const hits = this.raycaster.intersectObjects(this._getInteractiveTargets(), true);
    let label = '';
    if (hits.length > 0 && hits[0].distance < 11) {
      label = hits[0].object.userData.label || '';
    }
    if (label !== this.lastHoverLabel) {
      this.lastHoverLabel = label;
      if (this.callbacks.onTargetChange) this.callbacks.onTargetChange(label);
    }
  }
}
