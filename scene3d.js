import * as THREE from './vendor/three.module.min.js';
import { RoundedBoxGeometry } from './vendor/RoundedBoxGeometry.js';

/**
 * ChristmasScene3D — High-Craft Warm-Amber 3D Christmas Spaceship Living Cabin
 * Upgraded with:
 * - PMREM Studio Environment Reflections + UnrealBloomPass Cinematic Glow
 * - Smooth Curved Arched Spaceship Architecture + Beveled RoundedBox Furniture
 * - Sculpted 8-Tier Fluted Fir Tree with 3D TubeGeometry Golden Garland & Ceramic Baubles
 * - Vertex-Deformed Draped Knit Quilt Blanket + Sculpted Plush Velvet Christmas Bear
 * - Custom GLSL Shader Gaussian-Splat Unboxing Explosions + 3D Confetti + Hologram Pedestal
 * - Dual-Layer Sculpted Rose-Quartz Crystal Heart + 460-Splat Beating 3D Heart Aura
 */
export class ChristmasScene3D {
  constructor(canvas, audio, callbacks = {}) {
    this.canvas = canvas;
    this.audio = audio;
    this.callbacks = callbacks;

    this.state = {
      preset: 'amber',
      lightMode: 'warm',
      zeroG: false,
      inSpace: false,
      blanketOpen: false,
      pointerLocked: false
    };

    this.presets = {
      amber: {
        cabinGlow: new THREE.Color('#ff8c2e'),
        hemiSky: new THREE.Color('#d99b66'),
        hemiGround: new THREE.Color('#24150e'),
        lightMode: 'warm',
        bloomStrength: 0.22
      },
      aurora: {
        cabinGlow: new THREE.Color('#4ad9b0'),
        hemiSky: new THREE.Color('#8adbc8'),
        hemiGround: new THREE.Color('#13242e'),
        lightMode: 'aurora',
        bloomStrength: 0.26
      },
      cyber: {
        cabinGlow: new THREE.Color('#e0489e'),
        hemiSky: new THREE.Color('#c986b8'),
        hemiGround: new THREE.Color('#211033'),
        lightMode: 'neon',
        bloomStrength: 0.28
      },
      cozy: {
        cabinGlow: new THREE.Color('#ff7838'),
        hemiSky: new THREE.Color('#d99262'),
        hemiGround: new THREE.Color('#29140e'),
        lightMode: 'candy',
        bloomStrength: 0.22
      }
    };

    this.lightPalettes = {
      warm: [0xffe082, 0xffb74d, 0xfff5c2, 0xff914d, 0xffd166],
      candy: [0xff6b8b, 0xffffff, 0x62ebc0, 0xffe066, 0xff9eb5],
      aurora: [0x6cf7cf, 0x70dcff, 0xc29eff, 0x8ef7ea, 0xdba1ff],
      neon: [0xff409a, 0x2cf7ff, 0xffee38, 0xc74dff, 0x6bff4d]
    };

    this.fortunes = [
      '🎁 高斯盲盒解锁：「星际宇航小雪熊」— 愿你的冬天被温柔包裹 🧸',
      '🎁 高斯盲盒解锁：「土星琉璃星环球」— 浪漫与好运绕你旋转 🪐',
      '🎁 高斯盲盒解锁：「糖霜姜饼小人」— 新的一年甜度满分 🍪',
      '🎁 高斯盲盒解锁：「星光玫瑰水晶」— 愿望在深空里闪闪发光 ✨',
      '🎁 高斯盲盒解锁：「迷你雪花水晶球」— 把整个星际圣诞装进口袋 ❄️'
    ];

    this.player = {
      pos: new THREE.Vector3(-0.2, 0, 3.2),
      vel: new THREE.Vector3(),
      vy: 0,
      onGround: true,
      yaw: -0.05,
      pitch: 0.03,
      eyeHeight: 1.6,
      bobPhase: 0,
      stepDist: 0,
      moveSpeed: 4.3,
      spaceSpeed: 7.5,
      keys: { w: false, a: false, s: false, d: false, up: false, down: false },
      joy: { x: 0, y: 0 },
      vertInput: 0
    };

    this.clock = new THREE.Clock();
    this.time = 0;

    // Registries
    this.floatables = [];
    this.gifts = [];
    this.floorOrbs = [];
    this.drawers = [];
    this.fallenBells = [];
    this.treeLights = [];
    this.vfxEffects = [];
    this.floatingCollectibles = [];
    this.steamWisps = [];
    this.flashLights = [];

    this.treeWobble = { angleX: 0, angleZ: 0, velX: 0, velZ: 0 };
    this.blanketProgress = 0;
    this.starPulse = 0;
    this.santaState = { active: false, progress: 0 };

    this.raycaster = new THREE.Raycaster();
    this.pointerNDC = new THREE.Vector2();
    this.dragState = { active: false, pointerId: null, startX: 0, startY: 0, lastX: 0, lastY: 0, moved: false };
    this.hoverTimer = 0;
    this.lastHoverLabel = '';

    this._initRendererAndBloom();
    this._initTextures();
    this._initLights();
    this._buildDeepSpaceAndPlanets();
    this._buildCurvedSpaceshipCabin();
    this._buildHighCraftChristmasTree();
    this._buildLuxuryBedWithDrapedBlanket();
    this._buildNordicDeskWithDrawers();
    this._buildLuxuryGifts();
    this._buildGlassFloorOrbs();
    this._buildSpaceSanta();
    this._buildAmbientDust();
    this._bindEvents();

    this._syncCamera(0, 0);
    this._animate();
  }

  _initRendererAndBloom() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#02040c');

    this.camera = new THREE.PerspectiveCamera(
      62,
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
    this.renderer.toneMappingExposure = 1.05;

    // Custom Warm-Amber Dark PMREM Reflection Environment (warm golden metallic sheen, ZERO white studio glare!)
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color('#140d09');
    const warmPanel1 = new THREE.Mesh(
      new THREE.PlaneGeometry(8, 3),
      new THREE.MeshBasicMaterial({ color: new THREE.Color('#ff9d42').multiplyScalar(1.8), side: THREE.DoubleSide })
    );
    warmPanel1.position.set(0, 5, 0);
    warmPanel1.rotation.x = Math.PI / 2;
    const warmPanel2 = new THREE.Mesh(
      new THREE.PlaneGeometry(6, 2),
      new THREE.MeshBasicMaterial({ color: new THREE.Color('#ff7b3b').multiplyScalar(1.2), side: THREE.DoubleSide })
    );
    warmPanel2.position.set(-6, 2, -2);
    warmPanel2.rotation.y = Math.PI / 2;
    const coolPanel = new THREE.Mesh(
      new THREE.PlaneGeometry(5, 3),
      new THREE.MeshBasicMaterial({ color: new THREE.Color('#4aa8ff').multiplyScalar(0.75), side: THREE.DoubleSide })
    );
    coolPanel.position.set(0, 2, -7);
    envScene.add(warmPanel1, warmPanel2, coolPanel);
    this.scene.environment = pmrem.fromScene(envScene, 0.06).texture;
    this.scene.environmentIntensity = 0.55;
    pmrem.dispose();
  }

  _initTextures() {
    // 1. Rich Walnut Wood Plank Texture + Bump Map
    const wc = document.createElement('canvas');
    wc.width = 512; wc.height = 512;
    const wg = wc.getContext('2d');
    wg.fillStyle = '#4e3120';
    wg.fillRect(0, 0, 512, 512);
    for (let row = 0; row < 16; row++) {
      const y = row * 32;
      const shade = 68 + ((row * 17) % 18);
      wg.fillStyle = `rgb(${shade + 18}, ${Math.floor(shade * 0.66)}, ${Math.floor(shade * 0.43)})`;
      wg.fillRect(0, y, 512, 30);
      // Subtle wood grain fibers
      for (let f = 0; f < 18; f++) {
        wg.fillStyle = f % 2 === 0 ? 'rgba(255,215,170,0.045)' : 'rgba(20,8,2,0.09)';
        wg.fillRect(0, y + (f * 1.7), 512, 1.2);
      }
      // Staggered plank seam
      const seamX = ((row % 3) * 170 + 60) % 512;
      wg.fillStyle = 'rgba(18,8,3,0.45)';
      wg.fillRect(0, y + 30, 512, 2);
      wg.fillRect(seamX, y, 2, 30);
    }
    this.woodTex = new THREE.CanvasTexture(wc);
    this.woodTex.wrapS = this.woodTex.wrapT = THREE.RepeatWrapping;
    this.woodTex.repeat.set(4, 4);
    this.woodTex.colorSpace = THREE.SRGBColorSpace;

    // 2. Nordic Vertical Walnut Slat Wall Texture
    const slc = document.createElement('canvas');
    slc.width = 256; slc.height = 256;
    const slg = slc.getContext('2d');
    slg.fillStyle = '#1b1412';
    slg.fillRect(0, 0, 256, 256);
    for (let x = 0; x < 256; x += 16) {
      const g = slg.createLinearGradient(x, 0, x + 12, 0);
      g.addColorStop(0, '#593926');
      g.addColorStop(0.5, '#734b33');
      g.addColorStop(1, '#4a2e1e');
      slg.fillStyle = g;
      slg.fillRect(x, 0, 12, 256);
    }
    this.slatTex = new THREE.CanvasTexture(slc);
    this.slatTex.wrapS = this.slatTex.wrapT = THREE.RepeatWrapping;
    this.slatTex.repeat.set(4, 1);
    this.slatTex.colorSpace = THREE.SRGBColorSpace;

    // 3. Rich Cozy Cocoa-Camel & Burgundy Woven Rug (warm, tactile, ZERO white washout!)
    const rc = document.createElement('canvas');
    rc.width = 512; rc.height = 512;
    const rg = rc.getContext('2d');
    rg.fillStyle = '#5e4230';
    rg.fillRect(0, 0, 512, 512);
    for (let r = 20; r < 252; r += 12) {
      rg.strokeStyle = r % 24 === 0 ? 'rgba(42, 26, 18, 0.45)' : 'rgba(150, 112, 78, 0.25)';
      rg.lineWidth = 4;
      rg.beginPath();
      rg.arc(256, 256, r, 0, Math.PI * 2);
      rg.stroke();
    }
    rg.strokeStyle = '#852b2e';
    rg.lineWidth = 14;
    rg.beginPath();
    rg.arc(256, 256, 226, 0, Math.PI * 2);
    rg.stroke();
    rg.strokeStyle = '#c49654';
    rg.lineWidth = 4;
    rg.beginPath();
    rg.arc(256, 256, 210, 0, Math.PI * 2);
    rg.stroke();
    this.rugTex = new THREE.CanvasTexture(rc);
    this.rugTex.colorSpace = THREE.SRGBColorSpace;

    // 4. Cozy Cable-Knit Festive Quilt Blanket Texture
    const qc = document.createElement('canvas');
    qc.width = 512; qc.height = 512;
    const qg = qc.getContext('2d');
    qg.fillStyle = '#c94356';
    qg.fillRect(0, 0, 512, 512);
    // Warm cream Scandinavian diamond & snowflake knit motif
    qg.strokeStyle = 'rgba(255, 240, 218, 0.55)';
    qg.lineWidth = 5;
    for (let y = 0; y < 512; y += 64) {
      for (let x = 0; x < 512; x += 64) {
        qg.beginPath();
        qg.moveTo(x + 32, y + 6);
        qg.lineTo(x + 58, y + 32);
        qg.lineTo(x + 32, y + 58);
        qg.lineTo(x + 6, y + 32);
        qg.closePath();
        qg.stroke();
        qg.fillStyle = 'rgba(255, 224, 152, 0.72)';
        qg.beginPath();
        qg.arc(x + 32, y + 32, 5, 0, Math.PI * 2);
        qg.fill();
      }
    }
    // Fluffy sherpa cream hem border
    qg.fillStyle = '#fff3df';
    qg.fillRect(0, 0, 512, 42);
    qg.fillRect(0, 470, 512, 42);
    this.quiltTex = new THREE.CanvasTexture(qc);
    this.quiltTex.colorSpace = THREE.SRGBColorSpace;

    // 5. Soft Radial Glow Sprite
    const gc = document.createElement('canvas');
    gc.width = 128; gc.height = 128;
    const gg = gc.getContext('2d');
    const ggrad = gg.createRadialGradient(64, 64, 0, 64, 64, 62);
    ggrad.addColorStop(0.0, 'rgba(255,255,255,1)');
    ggrad.addColorStop(0.25, 'rgba(255,250,242,0.75)');
    ggrad.addColorStop(0.6, 'rgba(255,235,215,0.2)');
    ggrad.addColorStop(1.0, 'rgba(255,255,255,0)');
    gg.fillStyle = ggrad;
    gg.fillRect(0, 0, 128, 128);
    this.glowTex = new THREE.CanvasTexture(gc);

    // 6. Procedural Earth, Clouds & Moon
    this._buildPlanetTextures();

    // 7. Holographic Console Display
    const hc = document.createElement('canvas');
    hc.width = 512; hc.height = 256;
    const hg = hc.getContext('2d');
    const hbg = hg.createLinearGradient(0, 0, 512, 256);
    hbg.addColorStop(0, '#161b2e');
    hbg.addColorStop(1, '#261a24');
    hg.fillStyle = hbg;
    hg.fillRect(0, 0, 512, 256);
    hg.strokeStyle = '#ffbe66';
    hg.lineWidth = 6;
    hg.strokeRect(10, 10, 492, 236);
    hg.fillStyle = '#ffd875';
    hg.font = 'bold 32px Consolas, monospace';
    hg.fillText('🎄 XMAS-ORBITER // CABIN 01', 28, 66);
    hg.fillStyle = '#6cf7cf';
    hg.font = '22px Consolas, monospace';
    hg.fillText('> AMBIENT: WARM AMBER 22.4°C', 28, 120);
    hg.fillText('> ORBIT: EARTH-MOON L1', 28, 158);
    hg.fillStyle = '#ff92b4';
    hg.fillText('> MERRY CHRISTMAS & VIBECODE ✨', 28, 204);
    this.holoScreenTex = new THREE.CanvasTexture(hc);
    this.holoScreenTex.colorSpace = THREE.SRGBColorSpace;
  }

  _buildPlanetTextures() {
    const ec = document.createElement('canvas');
    ec.width = 1024; ec.height = 512;
    const eg = ec.getContext('2d');
    const sea = eg.createLinearGradient(0, 0, 0, 512);
    sea.addColorStop(0, '#184b8c');
    sea.addColorStop(0.5, '#0c356e');
    sea.addColorStop(1, '#164682');
    eg.fillStyle = sea;
    eg.fillRect(0, 0, 1024, 512);

    const drawCont = (blobs, col) => {
      eg.fillStyle = col;
      for (const [bx, by, rx, ry, rot] of blobs) {
        eg.save(); eg.translate(bx, by); eg.rotate(rot);
        eg.beginPath(); eg.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2); eg.fill();
        eg.restore();
      }
    };
    drawCont([
      [210, 170, 95, 55, 0.3], [265, 245, 55, 42, -0.4], [295, 345, 52, 78, 0.25],
      [530, 165, 80, 48, -0.1], [545, 290, 68, 86, 0.12],
      [710, 175, 130, 68, 0.12], [790, 240, 72, 46, -0.25], [820, 355, 62, 42, 0.2]
    ], '#2c8462');
    drawCont([
      [215, 165, 62, 30, 0.3], [545, 270, 42, 44, 0.1], [720, 170, 84, 40, 0.12]
    ], '#4ca874');
    eg.fillStyle = '#e8f4ff';
    eg.fillRect(0, 0, 1024, 34);
    eg.fillRect(0, 476, 1024, 36);
    eg.fillStyle = 'rgba(255, 224, 130, 0.6)';
    for (let i = 0; i < 110; i++) {
      eg.beginPath();
      eg.arc(480 + Math.random() * 340, 125 + Math.random() * 140, 1.8, 0, Math.PI * 2);
      eg.fill();
    }
    this.earthTex = new THREE.CanvasTexture(ec);
    this.earthTex.colorSpace = THREE.SRGBColorSpace;

    const clc = document.createElement('canvas');
    clc.width = 1024; clc.height = 512;
    const clg = clc.getContext('2d');
    for (let i = 0; i < 110; i++) {
      const cx = Math.random() * 1024;
      const cy = 48 + Math.random() * 416;
      const rx = 14 + Math.random() * 42;
      const ry = 4 + Math.random() * 11;
      const grad = clg.createRadialGradient(cx, cy, 1, cx, cy, rx);
      grad.addColorStop(0, 'rgba(255,255,255,0.28)');
      grad.addColorStop(1, 'rgba(255,255,255,0)');
      clg.fillStyle = grad;
      clg.beginPath();
      clg.ellipse(cx, cy, rx, ry, (Math.random() - 0.5) * 0.5, 0, Math.PI * 2);
      clg.fill();
    }
    this.cloudTex = new THREE.CanvasTexture(clc);

    const mc = document.createElement('canvas');
    mc.width = 512; mc.height = 256;
    const mg = mc.getContext('2d');
    mg.fillStyle = '#dadde8';
    mg.fillRect(0, 0, 512, 256);
    for (let i = 0; i < 72; i++) {
      const mx = Math.random() * 512;
      const my = Math.random() * 256;
      const mr = 5 + Math.random() * 22;
      mg.fillStyle = 'rgba(130, 138, 158, 0.34)';
      mg.beginPath(); mg.arc(mx, my, mr, 0, Math.PI * 2); mg.fill();
      mg.strokeStyle = 'rgba(248, 250, 255, 0.42)';
      mg.lineWidth = 1.4; mg.stroke();
    }
    this.moonTex = new THREE.CanvasTexture(mc);
    this.moonTex.colorSpace = THREE.SRGBColorSpace;
  }

  _initLights() {
    const p = this.presets.amber;
    this.hemiLight = new THREE.HemisphereLight(p.hemiSky, p.hemiGround, 0.58);
    this.scene.add(this.hemiLight);

    // Physical-decay warm honey-amber candlelit cabin rig (crisp shadows, zero white wash!)
    this.cabinMainLight = new THREE.PointLight(0xffa04a, 8.2, 16, 2.0);
    this.cabinMainLight.position.set(0, 3.25, 0.35);
    this.cabinMainLight.castShadow = true;
    this.cabinMainLight.shadow.mapSize.set(2048, 2048);
    this.cabinMainLight.shadow.bias = -0.0005;
    this.scene.add(this.cabinMainLight);

    // Tree Warm Golden Glow
    this.treeLight = new THREE.PointLight(0xffb852, 4.2, 9, 2.0);
    this.treeLight.position.set(2.5, 2.0, -2.55);
    this.scene.add(this.treeLight);

    // Bedside Warm Amber Lamp
    this.bedLight = new THREE.PointLight(0xff9240, 3.8, 8, 2.0);
    this.bedLight.position.set(-3.3, 1.85, -0.8);
    this.scene.add(this.bedLight);

    // Desk Pleated Lamp Warm Pool
    this.deskLampLight = new THREE.PointLight(0xffa64d, 3.6, 7.5, 2.0);
    this.deskLampLight.position.set(3.85, 1.65, 2.42);
    this.scene.add(this.deskLampLight);

    // Gentle Directional Starlight (subtle so cabin stays rich warm amber)
    this.sunLight = new THREE.DirectionalLight(0xffe8cc, 0.55);
    this.sunLight.position.set(45, 28, 30);
    this.scene.add(this.sunLight);
  }

  _buildDeepSpaceAndPlanets() {
    // 2600 Deep-Space Stars
    const count = 2600;
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const tc = new THREE.Color();
    for (let i = 0; i < count; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const r = 95 + Math.random() * 140;
      pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = r * Math.cos(phi);
      pos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
      tc.setHSL(0.08 + Math.random() * 0.58, 0.32, 0.78 + Math.random() * 0.22);
      col[i * 3] = tc.r; col[i * 3 + 1] = tc.g; col[i * 3 + 2] = tc.b;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    starGeo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    this.starField = new THREE.Points(
      starGeo,
      new THREE.PointsMaterial({
        size: 1.5, map: this.glowTex, vertexColors: true, transparent: true, opacity: 0.92,
        blending: THREE.AdditiveBlending, depthWrite: false
      })
    );
    this.scene.add(this.starField);

    // Subtle Soft Deep-Space Nebula Accents (kept off-center so Earth & Moon pop against crisp dark space!)
    [
      { pos: [-58, 28, -108], col: 0x2c56cc, sc: 52 },
      { pos: [56, -16, -102], col: 0xc84086, sc: 48 }
    ].forEach((n) => {
      const sp = new THREE.Sprite(
        new THREE.SpriteMaterial({ map: this.glowTex, color: n.col, transparent: true, opacity: 0.08, blending: THREE.AdditiveBlending, depthWrite: false })
      );
      sp.position.set(...n.pos);
      sp.scale.set(n.sc, n.sc, 1);
      this.scene.add(sp);
    });

    // Earth with Clouds + Rayleigh Fresnel Glow
    this.earthGroup = new THREE.Group();
    this.earthGroup.position.set(-10.5, 3.0, -36);
    this.earthMesh = new THREE.Mesh(
      new THREE.SphereGeometry(12.2, 56, 40),
      new THREE.MeshStandardMaterial({
        map: this.earthTex,
        emissiveMap: this.earthTex,
        emissive: 0xffffff,
        emissiveIntensity: 0.55,
        roughness: 0.58,
        metalness: 0.06
      })
    );
    this.earthMesh.rotation.z = 0.26;
    this.earthGroup.add(this.earthMesh);

    this.earthClouds = new THREE.Mesh(
      new THREE.SphereGeometry(12.42, 48, 36),
      new THREE.MeshStandardMaterial({ map: this.cloudTex, transparent: true, opacity: 0.85, depthWrite: false, roughness: 0.9 })
    );
    this.earthGroup.add(this.earthClouds);

    const atmoMat = new THREE.ShaderMaterial({
      side: THREE.BackSide, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false,
      vertexShader: `
        varying vec3 vN; varying vec3 vV;
        void main() {
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          vN = normalize(normalMatrix * normal);
          vV = normalize(-mv.xyz);
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: `
        varying vec3 vN; varying vec3 vV;
        void main() {
          float rim = pow(clamp(0.72 - dot(vN, vV), 0.0, 1.0), 2.5);
          gl_FragColor = vec4(0.32, 0.76, 1.0, rim * 0.95);
        }
      `
    });
    this.earthGroup.add(new THREE.Mesh(new THREE.SphereGeometry(13.4, 42, 32), atmoMat));
    this.scene.add(this.earthGroup);

    // Moon
    this.moonPivot = new THREE.Group();
    this.moonPivot.position.copy(this.earthGroup.position);
    this.moonMesh = new THREE.Mesh(
      new THREE.SphereGeometry(3.2, 36, 26),
      new THREE.MeshStandardMaterial({
        map: this.moonTex,
        emissiveMap: this.moonTex,
        emissive: 0xf0e8dc,
        emissiveIntensity: 0.42,
        roughness: 0.88
      })
    );
    this.moonMesh.position.set(23.5, 7.2, 4.5);
    this.moonMesh.userData = { interactive: 'moon', label: '🌕 点击月球召唤太空圣诞老人' };
    this.moonPivot.add(this.moonMesh);
    this.scene.add(this.moonPivot);
  }

  _roundedRectShape(w, h, r) {
    const s = new THREE.Shape();
    const x = -w / 2, y = -h / 2;
    s.moveTo(x + r, y);
    s.lineTo(x + w - r, y);
    s.quadraticCurveTo(x + w, y, x + w, y + r);
    s.lineTo(x + w, y + h - r);
    s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    s.lineTo(x + r, y + h);
    s.quadraticCurveTo(x, y + h, x, y + h - r);
    s.lineTo(x, y + r);
    s.quadraticCurveTo(x, y, x + r, y);
    return s;
  }

  _buildCurvedSpaceshipCabin() {
    this.cabinGroup = new THREE.Group();
    this.scene.add(this.cabinGroup);

    const champagneMetal = new THREE.MeshStandardMaterial({ color: 0x382f2b, roughness: 0.42, metalness: 0.58 });
    const brushedBrass = new THREE.MeshStandardMaterial({ color: 0xc99658, roughness: 0.34, metalness: 0.78 });
    const creamLiner = new THREE.MeshStandardMaterial({ color: 0x8a6d56, roughness: 0.82, metalness: 0.02 });
    const slatMat = new THREE.MeshStandardMaterial({ map: this.slatTex, bumpMap: this.slatTex, bumpScale: 0.03, roughness: 0.68 });
    const hullMat = new THREE.MeshStandardMaterial({ color: 0xd9cfc4, roughness: 0.38, metalness: 0.42 });
    this.amberStripMat = new THREE.MeshStandardMaterial({
      color: 0xffa64d,
      emissive: 0xff8826,
      emissiveIntensity: 1.05,
      roughness: 0.3
    });

    // 1. Polished Walnut Wood Floor + Soft Woven Round Carpet
    const floor = new THREE.Mesh(
      new RoundedBoxGeometry(10.4, 0.32, 10.8, 3, 0.05),
      new THREE.MeshStandardMaterial({ map: this.woodTex, bumpMap: this.woodTex, bumpScale: 0.015, roughness: 0.46, metalness: 0.06 })
    );
    floor.position.set(0, -0.16, 0);
    floor.receiveShadow = true;
    this.cabinGroup.add(floor);

    const rug = new THREE.Mesh(
      new THREE.CylinderGeometry(3.05, 3.12, 0.045, 56),
      new THREE.MeshStandardMaterial({ map: this.rugTex, bumpMap: this.rugTex, bumpScale: 0.02, roughness: 0.92 })
    );
    rug.position.set(0.1, 0.022, -0.35);
    rug.receiveShadow = true;
    this.cabinGroup.add(rug);

    // 2. Completely Sealed Vaulted Curved Spaceship Ceiling (NO corner gaps!)
    // Build a true arched cross-section extruded along Z from -5.5 to +5.5
    const vaultMat = new THREE.MeshStandardMaterial({ color: 0x3b2c23, roughness: 0.78, metalness: 0.08, side: THREE.DoubleSide });
    const vaultPts = [];
    const segs = 40;
    for (let i = 0; i <= segs; i++) {
      const a = (i / segs) * Math.PI;
      vaultPts.push(new THREE.Vector2(Math.cos(a) * 5.25, 0.15 + Math.sin(a) * 4.25));
    }
    const vaultGeo = new THREE.BufferGeometry();
    const vVerts = [];
    const vIndices = [];
    const zFront = -5.55, zBack = 5.55;
    for (let i = 0; i <= segs; i++) {
      vVerts.push(vaultPts[i].x, vaultPts[i].y, zFront);
      vVerts.push(vaultPts[i].x, vaultPts[i].y, zBack);
    }
    for (let i = 0; i < segs; i++) {
      const a = i * 2, b = a + 1, c = a + 2, d = a + 3;
      vIndices.push(a, b, c, b, d, c);
    }
    vaultGeo.setAttribute('position', new THREE.Float32BufferAttribute(vVerts, 3));
    vaultGeo.setIndex(vIndices);
    vaultGeo.computeVertexNormals();
    const innerVault = new THREE.Mesh(vaultGeo, vaultMat);
    innerVault.receiveShadow = true;
    this.cabinGroup.add(innerVault);

    // Walnut Vertical Slat Lower Side Panels (Left & Right)
    [-5.02, 5.02].forEach((xSide) => {
      const panel = new THREE.Mesh(new RoundedBoxGeometry(0.18, 2.05, 10.4, 2, 0.04), slatMat);
      panel.position.set(xSide, 1.02, 0);
      panel.receiveShadow = true;
      this.cabinGroup.add(panel);

      // Brushed Brass Trim Molding + Indirect Amber Cove Light Strip
      const molding = new THREE.Mesh(new RoundedBoxGeometry(0.24, 0.07, 10.4, 2, 0.02), brushedBrass);
      molding.position.set(xSide - Math.sign(xSide) * 0.04, 2.08, 0);
      const cove = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.055, 10.0), this.amberStripMat);
      cove.position.set(xSide - Math.sign(xSide) * 0.14, 2.13, 0);
      const floorStrip = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 10.0), this.amberStripMat);
      floorStrip.position.set(xSide - Math.sign(xSide) * 0.14, 0.06, 0);
      this.cabinGroup.add(molding, cove, floorStrip);
    });

    // Sculpted Curved Arched Structural Ribs (Smooth Elliptical Torus Arches!)
    [-4.1, -1.5, 1.4, 4.0].forEach((zPos) => {
      const arch = new THREE.Mesh(
        new THREE.TorusGeometry(5.12, 0.15, 12, 48, Math.PI),
        champagneMetal
      );
      arch.scale.set(1.0, 0.81, 1.0);
      arch.position.set(0, 0.22, zPos);
      this.cabinGroup.add(arch);

      // Soft recessed warm-amber light arch tucked under each rib!
      const glowArch = new THREE.Mesh(
        new THREE.TorusGeometry(4.95, 0.032, 8, 48, Math.PI * 0.72),
        this.amberStripMat
      );
      glowArch.scale.set(1.0, 0.81, 1.0);
      glowArch.rotation.z = Math.PI * 0.14;
      glowArch.position.set(0, 0.22, zPos);
      this.cabinGroup.add(glowArch);
    });

    // Back Bulkhead Wall with Recessed Cozy Round Airlock & Lush Wreath
    const backWall = new THREE.Mesh(new RoundedBoxGeometry(10.6, 4.6, 0.35, 3, 0.06), creamLiner);
    backWall.position.set(0, 2.2, 5.42);
    backWall.receiveShadow = true;
    const hatchFrame = new THREE.Mesh(new THREE.TorusGeometry(1.42, 0.14, 14, 40), champagneMetal);
    hatchFrame.position.set(0, 1.95, 5.22);
    const hatchDoor = new THREE.Mesh(new THREE.CylinderGeometry(1.36, 1.36, 0.14, 36), slatMat);
    hatchDoor.rotation.x = Math.PI / 2;
    hatchDoor.position.set(0, 1.95, 5.24);
    const hatchLight = new THREE.Mesh(new THREE.TorusGeometry(1.26, 0.03, 8, 36), this.amberStripMat);
    hatchLight.position.set(0, 1.95, 5.14);
    const wreath = new THREE.Mesh(
      new THREE.TorusGeometry(0.48, 0.13, 12, 28),
      new THREE.MeshStandardMaterial({ color: 0x1e6b4c, roughness: 0.7 })
    );
    wreath.position.set(0, 2.15, 5.06);
    const wBow = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 12), new THREE.MeshStandardMaterial({ color: 0xe64860, roughness: 0.3 }));
    wBow.position.set(0, 1.68, 5.04);
    this.cabinGroup.add(backWall, hatchFrame, hatchDoor, hatchLight, wreath, wBow);

    // 3. Sleek Rounded-Corner Panoramic Space Viewport Sealing Full Arch Bulkhead!
    const outerFrame = new THREE.Shape();
    outerFrame.moveTo(-5.45, -2.1);
    outerFrame.lineTo(5.45, -2.1);
    for (let i = 0; i <= 32; i++) {
      const a = (i / 32) * Math.PI;
      outerFrame.lineTo(Math.cos(a) * 5.45, -1.9 + Math.sin(a) * 4.45);
    }
    outerFrame.closePath();
    const windowHole = this._roundedRectShape(8.1, 3.05, 0.72);
    outerFrame.holes.push(windowHole);
    const vpGeo = new THREE.ExtrudeGeometry(outerFrame, {
      depth: 0.42,
      bevelEnabled: true,
      bevelThickness: 0.08,
      bevelSize: 0.07,
      bevelSegments: 4
    });
    vpGeo.translate(0, 0, -0.21);
    const vpFrame = new THREE.Mesh(vpGeo, champagneMetal);
    vpFrame.position.set(0, 2.08, -5.42);
    this.cabinGroup.add(vpFrame);

    // Glowing Brushed-Brass Inner Viewport Rim
    const brassRim = new THREE.Mesh(
      new THREE.ExtrudeGeometry((() => {
        const o = this._roundedRectShape(8.26, 3.21, 0.78);
        o.holes.push(this._roundedRectShape(8.08, 3.03, 0.71));
        return o;
      })(), { depth: 0.16, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 3 }),
      brushedBrass
    );
    brassRim.geometry.center();
    brassRim.position.set(0, 2.08, -5.24);
    this.cabinGroup.add(brassRim);

    // Crystal-Clear Invisible Energy-Field Membrane (Click or Walk straight through!)
    this.viewportMembrane = new THREE.Mesh(
      new THREE.PlaneGeometry(8.0, 2.98),
      new THREE.MeshBasicMaterial({
        color: 0x7ae2ff, transparent: true, opacity: 0.012, side: THREE.DoubleSide, depthWrite: false
      })
    );
    this.viewportMembrane.position.set(0, 2.08, -5.4);
    this.viewportMembrane.userData = { interactive: 'viewport', label: '🚀 直接走过或点击穿过舷窗，飞向地球与月球！' };
    this.cabinGroup.add(this.viewportMembrane);

    // 4. Exterior Spaceship Hull & Ion Engines (visible when flying outside!)
    const outerHull = new THREE.Mesh(new THREE.CylinderGeometry(5.85, 6.1, 11.4, 36, 1, true), hullMat);
    outerHull.rotation.x = Math.PI / 2;
    outerHull.scale.set(1.0, 1.0, 0.85);
    outerHull.position.set(0, 1.55, 0.1);
    this.cabinGroup.add(outerHull);

    const hullAccent = new THREE.Mesh(new THREE.TorusGeometry(5.88, 0.14, 12, 48), brushedBrass);
    hullAccent.scale.set(1.0, 0.85, 1.0);
    hullAccent.position.set(0, 1.55, -5.28);
    this.cabinGroup.add(hullAccent);

    [[-3.0, 1.8], [3.0, 1.8], [0, 4.1]].forEach(([ex, ey]) => {
      const noz = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 1.1, 1.35, 20), champagneMetal);
      noz.rotation.x = Math.PI / 2;
      noz.position.set(ex, ey, 6.2);
      const core = new THREE.Mesh(new THREE.CircleGeometry(0.9, 20), new THREE.MeshBasicMaterial({ color: 0x62efff }));
      core.position.set(ex, ey, 6.9);
      const plume = new THREE.Sprite(
        new THREE.SpriteMaterial({ map: this.glowTex, color: 0x4ae8ff, transparent: true, opacity: 0.72, blending: THREE.AdditiveBlending, depthWrite: false })
      );
      plume.position.set(ex, ey, 7.65);
      plume.scale.set(4.8, 4.8, 1);
      this.cabinGroup.add(noz, core, plume);
    });

    // Ceiling Zero-G Indicator Halo (warm soft amber, not glaring)
    this.zeroGRingMat = new THREE.MeshStandardMaterial({
      color: 0xffb35c, emissive: 0xff8c2e, emissiveIntensity: 0.9, roughness: 0.3
    });
    const cRing = new THREE.Mesh(new THREE.TorusGeometry(1.65, 0.04, 10, 48), this.zeroGRingMat);
    cRing.rotation.x = Math.PI / 2;
    cRing.position.set(0, 3.88, -0.35);
    this.cabinGroup.add(cRing);
  }

  _buildHighCraftChristmasTree() {
    this.treePivot = new THREE.Group();
    this.treePivot.position.set(2.92, 0.0, -3.05);
    this.scene.add(this.treePivot);

    const tag = { interactive: 'tree', label: '🎄 点击摇晃圣诞树，掉落金色铃铛！' };

    // Ceramic Planter Pot with Brushed Brass Rim
    const pot = new THREE.Mesh(
      new THREE.CylinderGeometry(0.46, 0.36, 0.46, 28),
      new THREE.MeshStandardMaterial({ color: 0xb83b4a, roughness: 0.26, metalness: 0.08 })
    );
    pot.position.y = 0.23;
    pot.castShadow = true;
    const potBand = new THREE.Mesh(
      new THREE.TorusGeometry(0.455, 0.045, 10, 28),
      new THREE.MeshStandardMaterial({ color: 0xe6b86e, metalness: 0.85, roughness: 0.2 })
    );
    potBand.rotation.x = Math.PI / 2;
    potBand.position.y = 0.44;
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.19, 0.55, 14),
      new THREE.MeshStandardMaterial({ color: 0x52311f, roughness: 0.88 })
    );
    trunk.position.y = 0.62;
    this.treePivot.add(pot, potBand, trunk);

    // 8 Finely Sculpted Fluted Evergreen Fir Tiers (elegant ruffled pine boughs!)
    const firMat = new THREE.MeshStandardMaterial({ color: 0x16593f, roughness: 0.72, metalness: 0.04 });
    const snowTipMat = new THREE.MeshStandardMaterial({ color: 0xf7f4ef, roughness: 0.62 });

    const tierCount = 8;
    for (let t = 0; t < tierCount; t++) {
      const k = t / (tierCount - 1);
      const radius = 1.24 * (1 - k * 0.78) + 0.12;
      const height = 0.66 - k * 0.14;
      const y = 0.96 + k * 2.15;

      const geo = new THREE.ConeGeometry(radius, height, 36, 4, false);
      const pos = geo.attributes.position;
      const lobes = 10 + (t % 3);
      for (let i = 0; i < pos.count; i++) {
        const vx = pos.getX(i), vy = pos.getY(i), vz = pos.getZ(i);
        const r = Math.hypot(vx, vz);
        if (r > 0.02) {
          const ang = Math.atan2(vz, vx);
          const normH = (vy + height * 0.5) / height; // 0 bottom -> 1 tip
          const ruffle = 1 + (1 - normH) * Math.sin(ang * lobes + t * 1.3) * 0.13;
          const droop = -Math.pow(1 - normH, 1.8) * (0.09 + Math.cos(ang * lobes + t * 1.3) * 0.04);
          pos.setXYZ(i, vx * ruffle, vy + droop, vz * ruffle);
        }
      }
      geo.computeVertexNormals();

      const mesh = new THREE.Mesh(geo, firMat);
      mesh.position.y = y;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      this.treePivot.add(mesh);

      // Subtle snow frosting accent ring tucked on outer tips
      const snowRim = new THREE.Mesh(
        new THREE.TorusGeometry(radius * 0.93, 0.026, 8, 32),
        snowTipMat
      );
      snowRim.rotation.x = Math.PI / 2;
      snowRim.position.y = y - height * 0.48;
      this.treePivot.add(snowRim);
    }

    // 3D Helical Golden Beaded Garland (TubeGeometry along smooth 3D CatmullRomCurve3!)
    const garlandPts = [];
    const steps = 90;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const ang = t * Math.PI * 2 * 4.5;
      const y = 0.8 + t * 2.38;
      const r = 1.28 * (1 - t * 0.82) + 0.08;
      garlandPts.push(new THREE.Vector3(Math.cos(ang) * r, y + Math.sin(ang * 4) * 0.035, Math.sin(ang) * r));
    }
    const garlandCurve = new THREE.CatmullRomCurve3(garlandPts);
    const garlandMesh = new THREE.Mesh(
      new THREE.TubeGeometry(garlandCurve, 120, 0.018, 8, false),
      new THREE.MeshStandardMaterial({ color: 0xffd573, metalness: 0.88, roughness: 0.18, emissive: 0x5c3a00, emissiveIntensity: 0.35 })
    );
    this.treePivot.add(garlandMesh);

    // 72 Softly Blooming Emissive Fairy Lights
    const palette = this.lightPalettes[this.state.lightMode];
    const bulbGeo = new THREE.SphereGeometry(0.036, 10, 10);
    for (let i = 0; i < 72; i++) {
      const t = i / 71;
      const ang = t * Math.PI * 2 * 5.8 + 0.6;
      const y = 0.78 + t * 2.4;
      const r = 1.29 * (1 - t * 0.81) + 0.06;
      const hex = palette[i % palette.length];
      const mat = new THREE.MeshStandardMaterial({
        color: hex, emissive: hex, emissiveIntensity: 2.2, roughness: 0.1
      });
      const bulb = new THREE.Mesh(bulbGeo, mat);
      bulb.position.set(Math.cos(ang) * r, y, Math.sin(ang) * r);
      const halo = new THREE.Sprite(
        new THREE.SpriteMaterial({ map: this.glowTex, color: hex, transparent: true, opacity: 0.42, blending: THREE.AdditiveBlending, depthWrite: false })
      );
      halo.scale.set(0.24, 0.24, 1);
      bulb.add(halo);
      this.treePivot.add(bulb);
      this.treeLights.push({ mat, halo, idx: i, t, phase: Math.random() * Math.PI * 2 });
    }

    // 22 Glossy Ceramic & Rose-Gold Tree Baubles + 8 Golden Bells
    const ornColors = [0xd9485b, 0xffd166, 0xf7e7ce, 0xf29eb3, 0x6fd9c4];
    const capMat = new THREE.MeshStandardMaterial({ color: 0xe6b86e, metalness: 0.88, roughness: 0.2 });
    for (let i = 0; i < 22; i++) {
      const t = 0.08 + (i / 22) * 0.76;
      const ang = i * 2.39996;
      const y = 0.85 + t * 2.25;
      const r = 1.26 * (1 - t * 0.79) + 0.05;
      const c = ornColors[i % ornColors.length];
      const ball = new THREE.Mesh(
        new THREE.SphereGeometry(0.082, 18, 16),
        new THREE.MeshStandardMaterial({ color: c, roughness: 0.12, metalness: 0.55 })
      );
      ball.position.set(Math.cos(ang) * r, y, Math.sin(ang) * r);
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.032, 0.035, 10), capMat);
      cap.position.y = 0.082;
      ball.add(cap);
      this.treePivot.add(ball);
    }

    const bellMat = new THREE.MeshStandardMaterial({ color: 0xffd566, metalness: 0.86, roughness: 0.18, emissive: 0x452b00, emissiveIntensity: 0.3 });
    for (let i = 0; i < 8; i++) {
      const t = 0.16 + (i / 8) * 0.62;
      const a = i * 2.1 + 0.9;
      const r = 1.28 * (1 - t * 0.78) + 0.06;
      const bell = this._createBellMesh(bellMat, 0.9);
      bell.position.set(Math.cos(a) * r, 0.88 + t * 2.1, Math.sin(a) * r);
      this.treePivot.add(bell);
    }

    // Faceted Glowing Crystalline Golden Star Topper
    this.starGroup = new THREE.Group();
    this.starGroup.position.set(0, 3.48, 0);
    const starShape = new THREE.Shape();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? 0.3 : 0.135;
      const ang = (i * Math.PI) / 5 - Math.PI / 2;
      if (i === 0) starShape.moveTo(Math.cos(ang) * r, Math.sin(ang) * r);
      else starShape.lineTo(Math.cos(ang) * r, Math.sin(ang) * r);
    }
    starShape.closePath();
    const starGeo = new THREE.ExtrudeGeometry(starShape, {
      depth: 0.08, bevelEnabled: true, bevelThickness: 0.055, bevelSize: 0.035, bevelSegments: 3
    });
    starGeo.center();
    const starMesh = new THREE.Mesh(
      starGeo,
      new THREE.MeshStandardMaterial({
        color: 0xffd66b, emissive: 0xffa629, emissiveIntensity: 1.2, metalness: 0.65, roughness: 0.2
      })
    );
    // Subtle local warm glow sprite behind the star topper (crisp, no full-screen haze!)
    const starHalo = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: this.glowTex, color: 0xffc857, transparent: true, opacity: 0.62, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    starHalo.scale.set(1.25, 1.25, 1);
    this.starGroup.add(starMesh, starHalo);
    this.treePivot.add(this.starGroup);

    this.treePivot.traverse((o) => { if (o.isMesh) o.userData = tag; });
  }

  _createBellMesh(mat, sc = 1) {
    const g = new THREE.Group();
    // Smooth lathe bell silhouette (real flared bell curve!)
    const pts = [
      new THREE.Vector2(0.0, 0.09),
      new THREE.Vector2(0.045, 0.08),
      new THREE.Vector2(0.072, 0.01),
      new THREE.Vector2(0.092, -0.05),
      new THREE.Vector2(0.115, -0.085),
      new THREE.Vector2(0.095, -0.095)
    ];
    const body = new THREE.Mesh(new THREE.LatheGeometry(pts, 18), mat);
    const clapper = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 10), mat);
    clapper.position.y = -0.095;
    const bowMat = new THREE.MeshStandardMaterial({ color: 0xd9485b, roughness: 0.35 });
    const bowL = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.012, 6, 12), bowMat);
    bowL.position.set(-0.03, 0.1, 0); bowL.rotation.y = 0.4;
    const bowR = bowL.clone(); bowR.position.x = 0.03; bowR.rotation.y = -0.4;
    g.add(body, clapper, bowL, bowR);
    g.scale.setScalar(sc);
    return g;
  }

  _buildLuxuryBedWithDrapedBlanket() {
    this.bedGroup = new THREE.Group();
    this.bedGroup.position.set(-3.55, 0, -0.55);
    this.scene.add(this.bedGroup);

    const walnutMat = new THREE.MeshStandardMaterial({ map: this.woodTex, roughness: 0.52, metalness: 0.05 });
    const creamVelvet = new THREE.MeshStandardMaterial({ color: 0xcfb496, roughness: 0.88 });

    // Rounded Beveled Walnut Bed Base + Recessed Warm LED Under-Glow
    const base = new THREE.Mesh(new RoundedBoxGeometry(2.3, 0.42, 3.15, 4, 0.08), walnutMat);
    base.position.y = 0.21;
    base.castShadow = true; base.receiveShadow = true;
    const underLed = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.04, 2.95), this.amberStripMat);
    underLed.position.y = 0.03;

    // Upholstered Tufted Vertical Bolster Headboard (5 plush rounded cushions!)
    const headBack = new THREE.Mesh(new RoundedBoxGeometry(0.22, 1.38, 3.15, 4, 0.06), walnutMat);
    headBack.position.set(-1.12, 0.74, 0);
    for (let i = -2; i <= 2; i++) {
      const cushion = new THREE.Mesh(new RoundedBoxGeometry(0.18, 1.05, 0.54, 4, 0.07), creamVelvet);
      cushion.position.set(-0.98, 0.9, i * 0.58);
      cushion.castShadow = true;
      this.bedGroup.add(cushion);
    }
    const headHalo = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.05, 2.85), this.amberStripMat);
    headHalo.position.set(-1.02, 1.44, 0);

    // Plush Rounded Mattress
    const mattress = new THREE.Mesh(new RoundedBoxGeometry(2.12, 0.3, 2.96, 4, 0.1), creamVelvet);
    mattress.position.y = 0.56;
    mattress.receiveShadow = true;
    this.bedGroup.add(base, underLed, headBack, headHalo, mattress);

    // 2 Pinched-Corner Fluffy Pillows (Float in Zero-G!)
    [-0.64, 0.64].forEach((pz, i) => {
      const pGeo = new RoundedBoxGeometry(0.68, 0.24, 0.96, 5, 0.11);
      const p = new THREE.Mesh(pGeo, new THREE.MeshStandardMaterial({ color: 0xdec6aa, roughness: 0.88 }));
      p.position.set(-3.55 - 0.55, 0.84, -0.55 + pz);
      p.rotation.z = -0.18;
      p.castShadow = true;
      this.scene.add(p);
      this._registerFloatable(p, p.position.clone(), p.rotation.clone());
    });

    // High-Craft Sculpted Velvet Christmas Teddy Bear tucked snugly UNDER the blanket!
    this.bedBear = this._createPlushTeddyBear();
    this.bedBear.scale.setScalar(0.85);
    this.bedBear.position.set(-3.42, 0.68, -0.35);
    this.bedBear.rotation.set(-Math.PI * 0.42, Math.PI * 0.5, 0);
    this.scene.add(this.bedBear);
    this._registerFloatable(this.bedBear, this.bedBear.position.clone(), this.bedBear.rotation.clone(), () => this.state.blanketOpen);

    // Vertex-Sculpted Draped Cable-Knit Quilt Blanket (Real overhanging skirt & soft cloth fold waves!)
    const qGeo = new THREE.PlaneGeometry(2.38, 2.25, 24, 24);
    qGeo.rotateX(-Math.PI / 2);
    const qp = qGeo.attributes.position;
    this.blanketBasePos = new Float32Array(qp.array.length);
    for (let i = 0; i < qp.count; i++) {
      let vx = qp.getX(i);
      let vz = qp.getZ(i); // [-1.125, +1.125]
      // Soft pillowy wrinkle ripples + draped overhang on right bedside (+X)
      let vy = 0.08 + Math.sin(vx * 3.2) * Math.cos(vz * 2.8) * 0.025;
      if (vx > 0.95) {
        const drop = (vx - 0.95) / 0.24;
        vy -= drop * drop * 0.36;
      }
      qp.setXYZ(i, vx, vy, vz);
    }
    qGeo.computeVertexNormals();
    this.blanketBasePos.set(qp.array);

    this.blanketMesh = new THREE.Mesh(
      qGeo,
      new THREE.MeshStandardMaterial({
        map: this.quiltTex,
        bumpMap: this.quiltTex,
        bumpScale: 0.02,
        roughness: 0.84,
        side: THREE.DoubleSide
      })
    );
    this.blanketMesh.position.set(-3.45, 0.72, -0.2);
    this.blanketMesh.castShadow = true;
    this.blanketMesh.receiveShadow = true;
    this.blanketMesh.userData = { interactive: 'blanket', label: '🛏️ 点击掀开针织毛绒被子' };
    this.scene.add(this.blanketMesh);
  }

  _createPlushTeddyBear() {
    const g = new THREE.Group();
    const furMat = new THREE.MeshStandardMaterial({ color: 0xc68a59, roughness: 0.88 });
    const snoutMat = new THREE.MeshStandardMaterial({ color: 0xf4dec4, roughness: 0.82 });
    const redMat = new THREE.MeshStandardMaterial({ color: 0xd9485b, roughness: 0.65 });
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xfffaf2, roughness: 0.85 });

    const body = new THREE.Mesh(new THREE.SphereGeometry(0.24, 18, 16), furMat);
    body.scale.set(0.95, 1.05, 0.9);
    const belly = new THREE.Mesh(new THREE.SphereGeometry(0.17, 14, 12), snoutMat);
    belly.position.set(0, -0.02, 0.14);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.21, 18, 16), furMat);
    head.position.set(0, 0.32, 0.02);
    const snout = new THREE.Mesh(new THREE.SphereGeometry(0.085, 14, 12), snoutMat);
    snout.scale.set(1.15, 0.85, 0.9);
    snout.position.set(0, 0.28, 0.2);
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 10), new THREE.MeshStandardMaterial({ color: 0x3b2316, roughness: 0.25 }));
    nose.position.set(0, 0.31, 0.27);

    // Cute Eyes with white sparkle catchlights & rosy cheeks
    const eyeMat = new THREE.MeshStandardMaterial({ color: 0x15151a, roughness: 0.1 });
    const blushMat = new THREE.MeshBasicMaterial({ color: 0xff85a8, transparent: true, opacity: 0.72 });
    [-0.08, 0.08].forEach((ex) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.026, 10, 10), eyeMat);
      eye.position.set(ex, 0.36, 0.2);
      const gl = new THREE.Mesh(new THREE.SphereGeometry(0.009, 8, 8), whiteMat);
      gl.position.set(ex + 0.008, 0.368, 0.222);
      const ch = new THREE.Mesh(new THREE.SphereGeometry(0.034, 8, 8), blushMat);
      ch.scale.set(1.2, 0.7, 0.4);
      ch.position.set(ex * 1.45, 0.31, 0.19);
      g.add(eye, gl, ch);
    });

    // Ears, Paws & Knit Scarf
    [-1, 1].forEach((s) => {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.078, 12, 10), furMat);
      ear.position.set(s * 0.16, 0.48, 0);
      const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.065, 0.14, 8, 10), furMat);
      arm.position.set(s * 0.22, 0.04, 0.08);
      arm.rotation.z = s * 0.5;
      const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.072, 0.13, 8, 10), furMat);
      leg.position.set(s * 0.13, -0.2, 0.12);
      leg.rotation.x = Math.PI / 2.2;
      g.add(ear, arm, leg);
    });

    const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.042, 8, 18), redMat);
    scarf.rotation.x = Math.PI / 2;
    scarf.position.y = 0.16;

    // Tilted Fluffy Santa Hat
    const hatTrim = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.04, 8, 16), whiteMat);
    hatTrim.rotation.x = Math.PI / 2;
    hatTrim.position.set(0.03, 0.49, 0.02);
    hatTrim.rotation.y = 0.2;
    const hatCone = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.26, 14), redMat);
    hatCone.position.set(0.07, 0.61, 0.01);
    hatCone.rotation.z = -0.32;
    const hatPom = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 10), whiteMat);
    hatPom.position.set(0.13, 0.72, 0.0);

    g.add(body, belly, head, snout, nose, scarf, hatTrim, hatCone, hatPom);
    return g;
  }

  _buildNordicDeskWithDrawers() {
    this.deskGroup = new THREE.Group();
    this.deskGroup.position.set(4.1, 0, 1.55);
    this.deskGroup.rotation.y = -Math.PI / 2;
    this.scene.add(this.deskGroup);

    const walnutMat = new THREE.MeshStandardMaterial({ map: this.woodTex, roughness: 0.45, metalness: 0.06 });
    const matteDark = new THREE.MeshStandardMaterial({ color: 0x262428, roughness: 0.48, metalness: 0.45 });
    const brassMat = new THREE.MeshStandardMaterial({ color: 0xe6b86e, metalness: 0.85, roughness: 0.2 });

    // Beveled Rounded Walnut Desktop + Sleek Cabinet Body
    const top = new THREE.Mesh(new RoundedBoxGeometry(2.85, 0.11, 1.18, 4, 0.04), walnutMat);
    top.position.y = 0.92;
    top.castShadow = true; top.receiveShadow = true;
    const cab = new THREE.Mesh(new RoundedBoxGeometry(2.68, 0.84, 1.04, 3, 0.04), matteDark);
    cab.position.y = 0.44;
    this.deskGroup.add(top, cab);

    // Sleek Curved Monitor
    const scrFrame = new THREE.Mesh(new RoundedBoxGeometry(1.18, 0.64, 0.05, 3, 0.02), matteDark);
    scrFrame.position.set(-0.35, 1.38, -0.24);
    const scrFace = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.56), new THREE.MeshBasicMaterial({ map: this.holoScreenTex }));
    scrFace.position.set(-0.35, 1.38, -0.21);
    const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.12, 0.24, 14), brassMat);
    stand.position.set(-0.35, 1.04, -0.24);
    this.deskGroup.add(scrFrame, scrFace, stand);

    // Warm Pleated Fabric Desk Lamp (right corner of desk)
    const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 0.06, 20), brassMat);
    lampBase.position.set(0.92, 1.0, -0.22);
    const lampStem = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.025, 0.48, 12), brassMat);
    lampStem.position.set(0.92, 1.24, -0.22);
    const lampShade = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.24, 0.28, 24, 1, true),
      new THREE.MeshStandardMaterial({
        color: 0xf5cfa0, emissive: 0xff9838, emissiveIntensity: 0.95, roughness: 0.78, side: THREE.DoubleSide
      })
    );
    lampShade.position.set(0.92, 1.56, -0.22);
    this.deskGroup.add(lampBase, lampStem, lampShade);

    // Miniature Glass Christmas Snowglobe on Desk!
    const sgBase = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.15, 0.09, 18), walnutMat);
    sgBase.position.set(-1.12, 1.02, 0.08);
    const sgTree = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.14, 10), new THREE.MeshStandardMaterial({ color: 0x1d7552 }));
    sgTree.position.set(-1.12, 1.14, 0.08);
    const sgDome = new THREE.Mesh(
      new THREE.SphereGeometry(0.135, 20, 16),
      new THREE.MeshPhysicalMaterial({ color: 0xe8f6ff, transparent: true, opacity: 0.34, roughness: 0.06, metalness: 0.1, clearcoat: 1.0 })
    );
    sgDome.position.set(-1.12, 1.15, 0.08);
    this.deskGroup.add(sgBase, sgTree, sgDome);

    // Glossy Ceramic Cocoa Mug with Floating Mini Marshmallows + Rising Steam! (Floats in Zero-G)
    const mug = new THREE.Group();
    const cup = new THREE.Mesh(
      new THREE.CylinderGeometry(0.105, 0.092, 0.19, 20),
      new THREE.MeshStandardMaterial({ color: 0xd94d5f, roughness: 0.18, metalness: 0.08 })
    );
    const cocoa = new THREE.Mesh(new THREE.CircleGeometry(0.092, 18), new THREE.MeshStandardMaterial({ color: 0x45220f, roughness: 0.15 }));
    cocoa.rotation.x = -Math.PI / 2; cocoa.position.y = 0.082;
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.018, 8, 16), new THREE.MeshStandardMaterial({ color: 0xfff5e8, roughness: 0.2 }));
    handle.position.set(0.105, 0, 0);
    mug.add(cup, cocoa, handle);
    for (let m = 0; m < 4; m++) {
      const mm = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.022, 8), new THREE.MeshStandardMaterial({ color: 0xfffaf2 }));
      mm.position.set((m % 2 - 0.5) * 0.055, 0.09, (Math.floor(m / 2) - 0.5) * 0.055);
      mug.add(mm);
    }
    mug.position.set(4.1 - 0.14, 1.08, 1.55 - 0.52);
    this.scene.add(mug);
    this.cocoaMug = mug;
    this._registerFloatable(mug, mug.position.clone(), mug.rotation.clone());

    // 3 Beveled Soft-Close Sliding Drawers with Brass Pulls!
    const drawerSpecs = [
      { x: -0.82, treasure: 'cookie', desc: '🍪 拉开 1 号抽屉：精致瓷盘里装满香甜圣诞姜饼曲奇！' },
      { x: 0.0,   treasure: 'stars',  desc: '⭐ 拉开 2 号抽屉：发现一捧熠熠生辉的金色星光糖！' },
      { x: 0.82,  treasure: 'card',   desc: '💳 拉开 3 号抽屉：解锁「星际圣诞船长 VibeCode 金卡」！' }
    ];
    drawerSpecs.forEach((sp, idx) => {
      const dg = new THREE.Group();
      dg.position.set(sp.x, 0.48, 0);
      const box = new THREE.Mesh(new RoundedBoxGeometry(0.73, 0.6, 0.94, 3, 0.03), walnutMat);
      const front = new THREE.Mesh(new RoundedBoxGeometry(0.78, 0.66, 0.06, 3, 0.025), walnutMat);
      front.position.z = 0.5;
      const pull = new THREE.Mesh(new THREE.CapsuleGeometry(0.02, 0.24, 8, 10), brassMat);
      pull.rotation.z = Math.PI / 2;
      pull.position.set(0, 0.08, 0.56);
      dg.add(box, front, pull);

      if (sp.treasure === 'cookie') {
        const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.2, 0.03, 18), new THREE.MeshStandardMaterial({ color: 0xfff8f0, roughness: 0.2 }));
        plate.position.set(0, 0.31, 0.15);
        dg.add(plate);
        for (let c = 0; c < 3; c++) {
          const ck = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.03, 14), new THREE.MeshStandardMaterial({ color: 0xc97f42 }));
          ck.position.set((c - 1) * 0.12, 0.34, 0.15 + (c % 2) * 0.06);
          dg.add(ck);
        }
      } else if (sp.treasure === 'stars') {
        for (let s = 0; s < 4; s++) {
          const st = new THREE.Mesh(
            new THREE.OctahedronGeometry(0.075, 0),
            new THREE.MeshStandardMaterial({ color: 0xffe478, emissive: 0xffb703, emissiveIntensity: 1.8, metalness: 0.6, roughness: 0.15 })
          );
          st.position.set((s - 1.5) * 0.13, 0.35, 0.14);
          dg.add(st);
        }
      } else {
        const card = new THREE.Mesh(
          new RoundedBoxGeometry(0.38, 0.025, 0.24, 2, 0.01),
          new THREE.MeshStandardMaterial({ color: 0x6cf7cf, emissive: 0x2ec4b6, emissiveIntensity: 1.4, metalness: 0.7, roughness: 0.15 })
        );
        card.position.set(0, 0.33, 0.14);
        dg.add(card);
      }

      const tag = { interactive: 'drawer', drawerIndex: idx, label: '🗄️ 点击滑开/合上胡桃木抽屉' };
      dg.traverse((o) => { if (o.isMesh) o.userData = tag; });
      this.deskGroup.add(dg);
      this.drawers.push({ group: dg, open: false, zOffset: 0, desc: sp.desc });
    });
  }

  _buildLuxuryGifts() {
    // 5 Rounded-Bevel Luxury Satin Gift Boxes with Sculpted 4-Loop Silk Bows!
    const specs = [
      { pos: [1.55, 0.29, -2.02], size: 0.56, color: 0xd9485b, ribbon: 0xffe082, toy: 'bear' },
      { pos: [2.28, 0.31, -1.55], size: 0.6,  color: 0x2fa89c, ribbon: 0xfff5db, toy: 'planet' },
      { pos: [3.18, 0.27, -1.72], size: 0.52, color: 0x9b6be8, ribbon: 0xffd166, toy: 'ginger' },
      { pos: [1.18, 0.26, -0.96], size: 0.5,  color: 0x4895ef, ribbon: 0xff85a8, toy: 'crystal' },
      { pos: [-1.1, 0.29, -2.62], size: 0.56, color: 0xe88b48, ribbon: 0xffffff, toy: 'globe' }
    ];

    specs.forEach((sp, idx) => {
      const g = new THREE.Group();
      const s = sp.size;
      const boxMat = new THREE.MeshStandardMaterial({ color: sp.color, roughness: 0.34, metalness: 0.12 });
      const ribMat = new THREE.MeshStandardMaterial({ color: sp.ribbon, roughness: 0.22, metalness: 0.55 });

      // Beveled box body + distinct slightly wider beveled lid!
      const body = new THREE.Mesh(new RoundedBoxGeometry(s, s * 0.84, s, 4, 0.045), boxMat);
      body.position.y = -s * 0.06;
      body.castShadow = true;
      const lid = new THREE.Mesh(new RoundedBoxGeometry(s * 1.05, s * 0.22, s * 1.05, 4, 0.04), boxMat);
      lid.position.y = s * 0.38;
      lid.castShadow = true;

      const rib1 = new THREE.Mesh(new RoundedBoxGeometry(s * 1.07, s * 0.98, s * 0.16, 2, 0.02), ribMat);
      const rib2 = new THREE.Mesh(new RoundedBoxGeometry(s * 0.16, s * 0.98, s * 1.07, 2, 0.02), ribMat);

      // Sculpted 4-Loop Puffy Silk Bow!
      const knot = new THREE.Mesh(new THREE.SphereGeometry(s * 0.09, 12, 10), ribMat);
      knot.position.y = s * 0.53;
      g.add(body, lid, rib1, rib2, knot);
      for (let b = 0; b < 4; b++) {
        const ang = (b / 4) * Math.PI * 2 + Math.PI / 4;
        const loop = new THREE.Mesh(new THREE.TorusGeometry(s * 0.14, s * 0.04, 10, 18), ribMat);
        loop.position.set(Math.cos(ang) * s * 0.12, s * 0.58, Math.sin(ang) * s * 0.12);
        loop.rotation.y = -ang;
        loop.rotation.x = 0.55;
        g.add(loop);
      }

      g.position.set(...sp.pos);
      g.rotation.y = idx * 0.65;
      const tag = { interactive: 'gift', giftIndex: idx, label: '🎁 点击触发高斯粒子爆炸拆盲盒！' };
      g.traverse((o) => { if (o.isMesh) o.userData = tag; });
      this.scene.add(g);

      const floatRef = this._registerFloatable(g, g.position.clone(), g.rotation.clone());
      this.gifts.push({ group: g, boxMat, color: sp.color, ribbon: sp.ribbon, toy: sp.toy, opened: false, charging: 0, floatRef });
    });
  }

  _buildGlassFloorOrbs() {
    // 6 Luxury Iridescent Pearl-Glass Baubles sitting on the woven rug!
    const specs = [
      { pos: [-0.68, 0.23, -0.52], color: 0xff7aa2, r: 0.21 },
      { pos: [0.64, 0.21, -0.15],  color: 0xffd275, r: 0.19 },
      { pos: [-0.24, 0.19, 0.62],  color: 0x7ef2d4, r: 0.18 },
      { pos: [1.08, 0.22, 0.7],    color: 0x80d8ff, r: 0.2 },
      { pos: [-1.42, 0.21, 0.34],  color: 0xd0a2ff, r: 0.19 },
      { pos: [0.16, 0.2, -1.62],   color: 0xffa67a, r: 0.18 }
    ];
    const capMat = new THREE.MeshStandardMaterial({ color: 0xe8be74, metalness: 0.88, roughness: 0.18 });

    specs.forEach((sp, idx) => {
      const grp = new THREE.Group();
      const mat = new THREE.MeshPhysicalMaterial({
        color: sp.color,
        emissive: sp.color,
        emissiveIntensity: 0.35,
        roughness: 0.08,
        metalness: 0.25,
        clearcoat: 1.0,
        clearcoatRoughness: 0.06
      });
      const sphere = new THREE.Mesh(new THREE.SphereGeometry(sp.r, 28, 22), mat);
      sphere.castShadow = true;
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(sp.r * 0.24, sp.r * 0.3, sp.r * 0.22, 14), capMat);
      cap.position.y = sp.r * 0.98;
      const ring = new THREE.Mesh(new THREE.TorusGeometry(sp.r * 0.14, sp.r * 0.035, 8, 14), capMat);
      ring.position.y = sp.r * 1.18;
      grp.add(sphere, cap, ring);
      grp.position.set(...sp.pos);

      const tag = { interactive: 'orb', orbIndex: idx, label: '💖 点碎琉璃小球，绽放 3D 粉晶爱心！' };
      grp.traverse((o) => { if (o.isMesh) o.userData = tag; });
      this.scene.add(grp);

      const floatRef = this._registerFloatable(grp, grp.position.clone(), new THREE.Euler());
      this.floorOrbs.push({ group: grp, color: sp.color, popped: false, respawnTimer: 0, floatRef });
    });
  }

  _buildSpaceSanta() {
    this.santaGroup = new THREE.Group();
    this.santaGroup.visible = false;
    const redMat = new THREE.MeshStandardMaterial({ color: 0xe64860, emissive: 0x540a16, roughness: 0.3 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xffe066, metalness: 0.8, roughness: 0.2, emissive: 0x604000 });
    const deerMat = new THREE.MeshStandardMaterial({ color: 0xb8774b, roughness: 0.65 });

    const sleigh = new THREE.Mesh(new RoundedBoxGeometry(1.6, 0.78, 1.0, 3, 0.12), redMat);
    const runner = new THREE.Mesh(new RoundedBoxGeometry(2.2, 0.08, 0.92, 2, 0.03), goldMat);
    runner.position.y = -0.46;
    const hat = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.54, 12), redMat);
    hat.position.set(0.2, 0.85, 0);
    this.santaGroup.add(sleigh, runner, hat);

    [2.6, 4.2].forEach((dx, i) => {
      const deer = new THREE.Mesh(new THREE.SphereGeometry(0.42, 14, 12), deerMat);
      deer.scale.set(1.3, 0.85, 0.85);
      deer.position.set(dx, 0.1, 0);
      if (i === 1) {
        const nose = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 10), new THREE.MeshStandardMaterial({ color: 0xff2a55, emissive: 0xff2a55, emissiveIntensity: 3.0 }));
        nose.position.set(0.65, 0.15, 0);
        deer.add(nose);
      }
      this.santaGroup.add(deer);
    });
    this.santaGroup.add(new THREE.PointLight(0xffd86b, 3.2, 18));
    this.scene.add(this.santaGroup);
  }

  _buildAmbientDust() {
    const count = 260;
    const pos = new Float32Array(count * 3);
    this.moteMeta = [];
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 9.2;
      pos[i * 3 + 1] = 0.25 + Math.random() * 3.4;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 9.6;
      this.moteMeta.push({ phase: Math.random() * Math.PI * 2, spd: 0.18 + Math.random() * 0.35 });
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    this.ambientMotes = new THREE.Points(
      geo,
      new THREE.PointsMaterial({
        size: 0.1, map: this.glowTex, color: 0xffe4aa, transparent: true, opacity: 0.55,
        blending: THREE.AdditiveBlending, depthWrite: false
      })
    );
    this.scene.add(this.ambientMotes);
  }

  _registerFloatable(obj, homePos, homeRot, canFloatFn = null) {
    const item = {
      obj, homePos: homePos.clone(), homeRot: homeRot.clone(),
      vel: new THREE.Vector3(), rotVel: new THREE.Vector3(), canFloatFn, active: true
    };
    this.floatables.push(item);
    return item;
  }

  // ===== Custom GLSL Anisotropic 3D Gaussian Splat Shader (True Colored NormalBlending — ZERO Whiteout!) =====
  _createGaussianSplatMaterial(sizeScale = 1.0) {
    return new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.NormalBlending,
      uniforms: {
        uTime: { value: 0 },
        uOpacity: { value: 1.0 },
        uSizeScale: { value: sizeScale * Math.min(window.devicePixelRatio || 1, 2) * 195.0 }
      },
      vertexShader: `
        attribute float aSize;
        attribute float aPhase;
        attribute float aAngle;
        attribute vec3 aColor;
        uniform float uTime;
        uniform float uSizeScale;
        varying vec3 vColor;
        varying float vTwinkle;
        varying float vAngle;
        void main() {
          vColor = aColor;
          vAngle = aAngle + uTime * 1.4;
          vTwinkle = 0.72 + 0.28 * sin(uTime * 6.5 + aPhase);
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = clamp((aSize * uSizeScale * (0.86 + 0.18 * vTwinkle)) / max(0.6, -mvPosition.z), 6.0, 52.0);
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        uniform float uOpacity;
        varying vec3 vColor;
        varying float vTwinkle;
        varying float vAngle;
        void main() {
          vec2 uv = gl_PointCoord - vec2(0.5);
          // Rotate UV to create authentic anisotropic elliptical 3D Gaussian splats!
          float c = cos(vAngle);
          float s = sin(vAngle);
          vec2 ruv = vec2(uv.x * c - uv.y * s, uv.x * s + uv.y * c);
          ruv.x *= 0.82;
          ruv.y *= 1.48;
          float d2 = dot(ruv, ruv);
          if (d2 > 0.25) discard;
          // Rich warm velvety Gaussian falloff — cozy & gentle on eyes!
          float gauss = exp(-d2 * 14.5);
          vec3 richCol = vColor * (0.82 + 0.18 * vTwinkle);
          float alpha = smoothstep(0.03, 0.88, gauss) * 0.88 * uOpacity;
          gl_FragColor = vec4(richCol, alpha);
        }
      `
    });
  }

  _spawnFlashLight(pos, colorHex, intensity = 2.2) {
    const lt = new THREE.PointLight(colorHex, intensity, 7, 1.8);
    lt.position.copy(pos);
    this.scene.add(lt);
    this.flashLights.push({ light: lt, life: 1.0, maxI: intensity });
  }

  // ===== 1. True Colored 3D Gaussian Splat Gift-Surface Shatter Unboxing! =====
  _startGiftUnbox(idx) {
    const g = this.gifts[idx];
    if (!g || g.opened || g.charging > 0) return;
    g.charging = 0.001;
    this.audio.playSwitch();
  }

  _detonateGiftGaussian(idx) {
    const g = this.gifts[idx];
    const origin = g.group.position.clone();
    const rotY = g.group.rotation.y;
    g.group.visible = false;
    g.floatRef.active = false;
    g.opened = true;
    g.charging = 0;

    this.audio.playGaussianBurst();
    this._spawnFlashLight(origin.clone().add(new THREE.Vector3(0, 0.28, 0)), g.color, 1.1);

    // Delicate colored shockwave ring (NOT white!)
    const ringMat = new THREE.MeshBasicMaterial({ color: g.color, transparent: true, opacity: 0.75, side: THREE.DoubleSide });
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.24, 0.28, 44), ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(origin.x, origin.y + 0.08, origin.z);
    this.scene.add(ring);

    // 560 Anisotropic Colored 3D Gaussian Splats sampled directly on the Gift Box faces & golden ribbons!
    const num = 560;
    const pos = new Float32Array(num * 3);
    const col = new Float32Array(num * 3);
    const sizes = new Float32Array(num);
    const phases = new Float32Array(num);
    const angles = new Float32Array(num);
    const vels = [];

    // Deep saturated festive jewel palette tailored to this gift box
    const cBox = new THREE.Color(g.color).offsetHSL(0, 0.14, -0.04);
    const cBoxDeep = new THREE.Color(g.color).offsetHSL(-0.04, 0.18, -0.14);
    const cRib = new THREE.Color(g.ribbon).offsetHSL(0, 0.16, -0.08);
    const cGold = new THREE.Color('#ffaa22');
    const half = 0.28;

    for (let i = 0; i < num; i++) {
      // Sample on one of the 6 box faces so the gift literally dissolves into colored Gaussian splats!
      const face = i % 6;
      let lx = (Math.random() * 2 - 1) * half;
      let ly = (Math.random() * 2 - 1) * half;
      let lz = (Math.random() * 2 - 1) * half;
      if (face === 0) lx = half;
      else if (face === 1) lx = -half;
      else if (face === 2) ly = half;
      else if (face === 3) ly = -half;
      else if (face === 4) lz = half;
      else lz = -half;

      // Determine if this point sits on the cross ribbon or top bow
      const isRibbon = (Math.abs(lx) < 0.065 || Math.abs(lz) < 0.065) || (face === 2 && Math.hypot(lx, lz) < 0.14);

      const localV = new THREE.Vector3(lx, ly, lz).applyAxisAngle(new THREE.Vector3(0, 1, 0), rotY);
      pos[i * 3] = origin.x + localV.x;
      pos[i * 3 + 1] = origin.y + localV.y;
      pos[i * 3 + 2] = origin.z + localV.z;

      // Outward radial velocity along face normal + graceful upward bloom
      const outDir = localV.clone().normalize();
      const spd = isRibbon ? (1.6 + Math.random() * 2.2) : (1.1 + Math.random() * 2.4);
      vels.push(new THREE.Vector3(
        outDir.x * spd + (Math.random() - 0.5) * 0.6,
        Math.max(0.35, outDir.y * spd * 0.9 + 0.95 + Math.random() * 0.9),
        outDir.z * spd + (Math.random() - 0.5) * 0.6
      ));

      const c = isRibbon ? (i % 3 === 0 ? cGold : cRib) : (i % 2 === 0 ? cBox : cBoxDeep);
      col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
      sizes[i] = isRibbon ? (0.09 + Math.random() * 0.11) : (0.11 + Math.random() * 0.14);
      phases[i] = Math.random() * Math.PI * 2;
      angles[i] = Math.random() * Math.PI * 2;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('aColor', new THREE.BufferAttribute(col, 3));
    geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
    geo.setAttribute('aAngle', new THREE.BufferAttribute(angles, 1));
    const mat = this._createGaussianSplatMaterial(1.0);
    const points = new THREE.Points(geo, mat);
    this.scene.add(points);

    // 34 Glossy Colored 3D Ribbon Confetti Strips tumbling in 3D space!
    const confetti = [];
    const confGeo = new THREE.PlaneGeometry(0.065, 0.15);
    const confPalette = [g.color, g.ribbon, 0xffaa22, 0xff5c8a, 0x38d9a9];
    for (let i = 0; i < 34; i++) {
      const hex = confPalette[i % confPalette.length];
      const cMat = new THREE.MeshStandardMaterial({
        color: hex,
        emissive: hex,
        emissiveIntensity: 0.28,
        metalness: 0.65, roughness: 0.22, side: THREE.DoubleSide
      });
      const m = new THREE.Mesh(confGeo, cMat);
      m.position.copy(origin);
      this.scene.add(m);
      const a = Math.random() * Math.PI * 2;
      const spd = 1.2 + Math.random() * 2.3;
      confetti.push({
        mesh: m, mat: cMat,
        vel: new THREE.Vector3(Math.cos(a) * spd, 1.9 + Math.random() * 2.0, Math.sin(a) * spd),
        rot: new THREE.Vector3((Math.random() - 0.5) * 9, (Math.random() - 0.5) * 9, (Math.random() - 0.5) * 9)
      });
    }

    this.vfxEffects.push({
      type: 'gaussian', points, geo, mat, vels, ring, ringMat, confetti, life: 1.0, age: 0
    });

    // Spawn High-Craft Floating Collectible on a Glowing Golden Pedestal Ring!
    const toy = this._createHighCraftCollectible(g.toy, g.color);
    toy.position.set(origin.x, origin.y + 0.36, origin.z);
    toy.scale.setScalar(0.01);
    this.scene.add(toy);
    this.floatingCollectibles.push({ mesh: toy, baseY: toy.position.y, age: 0, giftIdx: idx });

    this._notify(this.fortunes[idx % this.fortunes.length]);
    this._emitAction(`gifts[${idx}].gaussianUnbox()`);
  }

  _createHighCraftCollectible(type, accentHex) {
    const g = new THREE.Group();
    // Glowing Golden Pedestal Halo underneath collectible
    const pedRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.28, 0.016, 10, 32),
      new THREE.MeshStandardMaterial({ color: 0xffe484, emissive: 0xffb833, emissiveIntensity: 2.0 })
    );
    pedRing.rotation.x = Math.PI / 2;
    pedRing.position.y = -0.26;
    g.add(pedRing);

    if (type === 'bear') {
      const b = this._createPlushTeddyBear();
      b.scale.setScalar(0.62);
      const visor = new THREE.Mesh(
        new THREE.SphereGeometry(0.22, 22, 18),
        new THREE.MeshPhysicalMaterial({ color: 0xb8f4ff, transparent: true, opacity: 0.24, roughness: 0.05, clearcoat: 1.0 })
      );
      visor.position.y = 0.22;
      g.add(b, visor);
    } else if (type === 'planet') {
      const p = new THREE.Mesh(
        new THREE.SphereGeometry(0.19, 24, 20),
        new THREE.MeshPhysicalMaterial({ color: 0x58d5ff, emissive: 0x165588, emissiveIntensity: 0.7, roughness: 0.12, clearcoat: 1.0 })
      );
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(0.32, 0.026, 10, 36),
        new THREE.MeshStandardMaterial({ color: 0xffe078, emissive: 0xffb703, emissiveIntensity: 1.2, metalness: 0.7, roughness: 0.15 })
      );
      ring.rotation.x = 1.18;
      g.add(p, ring);
    } else if (type === 'ginger') {
      const gm = new THREE.MeshStandardMaterial({ color: 0xc97e42, roughness: 0.62 });
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 14), gm);
      head.position.y = 0.14;
      const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.12, 8, 12), gm);
      body.position.y = -0.05;
      const icing = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.016, 8, 16), new THREE.MeshStandardMaterial({ color: 0xfffaf2 }));
      icing.rotation.x = Math.PI / 2; icing.position.y = 0.03;
      g.add(head, body, icing);
    } else if (type === 'crystal') {
      const c = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.23, 0),
        new THREE.MeshPhysicalMaterial({ color: 0xff9ec2, emissive: 0xff5c93, emissiveIntensity: 1.3, roughness: 0.08, metalness: 0.2, clearcoat: 1.0 })
      );
      g.add(c);
    } else {
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.18, 0.09, 20), new THREE.MeshStandardMaterial({ color: 0xd9485b, roughness: 0.25 }));
      base.position.y = -0.12;
      const tree = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.18, 12), new THREE.MeshStandardMaterial({ color: 0x1e7d5a }));
      tree.position.y = 0.02;
      const dome = new THREE.Mesh(
        new THREE.SphereGeometry(0.18, 24, 18),
        new THREE.MeshPhysicalMaterial({ color: 0xe6f6ff, transparent: true, opacity: 0.32, roughness: 0.05, clearcoat: 1.0 })
      );
      dome.position.y = 0.04;
      g.add(base, tree, dome);
    }
    return g;
  }

  // ===== 2. Dual-Layer Sculpted Rose-Quartz Crystal Heart + 460-Splat Beating 3D Heart Aura! =====
  _createSculptedHeartMesh() {
    const hs = new THREE.Shape();
    hs.moveTo(0, -0.34);
    hs.bezierCurveTo(0.42, -0.06, 0.46, 0.34, 0.19, 0.38);
    hs.bezierCurveTo(0.06, 0.4, 0, 0.28, 0, 0.22);
    hs.bezierCurveTo(0, 0.28, -0.06, 0.4, -0.19, 0.38);
    hs.bezierCurveTo(-0.46, 0.34, -0.42, -0.06, 0, -0.34);

    const geo = new THREE.ExtrudeGeometry(hs, {
      depth: 0.14,
      bevelEnabled: true,
      bevelThickness: 0.11,
      bevelSize: 0.08,
      bevelSegments: 6,
      curveSegments: 24
    });
    geo.center();

    const mat = new THREE.MeshPhysicalMaterial({
      color: 0xff3d7f,
      emissive: 0xd91c5c,
      emissiveIntensity: 0.62,
      roughness: 0.08,
      metalness: 0.14,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      transparent: true,
      opacity: 0.92
    });
    return { mesh: new THREE.Mesh(geo, mat), geo, mat };
  }

  _popFloorOrbToHeart(idx) {
    const o = this.floorOrbs[idx];
    if (!o || o.popped) return;

    const origin = o.group.position.clone().add(new THREE.Vector3(0, 0.56, 0));
    o.popped = true;
    o.group.visible = false;
    o.floatRef.active = false;
    o.respawnTimer = 8.0;

    this.audio.playHeartPop();
    this._spawnFlashLight(origin, 0xff4081, 1.1);

    // Layer 1: Sculpted Beveled Ruby-Rose 3D Crystal Heart Core!
    const heartObj = this._createSculptedHeartMesh();
    heartObj.mesh.position.copy(origin);
    heartObj.mesh.rotation.y = this.player.yaw;
    heartObj.mesh.scale.setScalar(0.01);
    this.scene.add(heartObj.mesh);

    // Layer 2: 380 Saturated Ruby/Rose/Gold Anisotropic Gaussian Splats orbiting gracefully OUTSIDE the heart!
    const num = 380;
    const pos = new Float32Array(num * 3);
    const col = new Float32Array(num * 3);
    const sizes = new Float32Array(num);
    const phases = new Float32Array(num);
    const angles = new Float32Array(num);
    const heartOffsets = [];

    const cRuby = new THREE.Color('#ff1e6b');
    const cCoral = new THREE.Color('#ff5e8e');
    const cGold = new THREE.Color('#ffae2b');
    const cOrb = new THREE.Color(o.color).offsetHSL(0, 0.14, -0.06);

    for (let i = 0; i < num; i++) {
      pos[i * 3] = origin.x;
      pos[i * 3 + 1] = origin.y;
      pos[i * 3 + 2] = origin.z;

      let localV;
      if (i < 260) {
        // Wider crisp 3D heart halo framing the sculpted crystal heart (never obscuring it!)
        const t = (i / 260) * Math.PI * 2;
        const shell = 1.18 + Math.random() * 0.28;
        const hx = 16 * Math.pow(Math.sin(t), 3) * 0.038 * shell;
        const hy = (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * 0.038 * shell;
        const hz = (Math.random() - 0.5) * 0.24;
        localV = new THREE.Vector3(hx, hy, hz);
      } else {
        // Double golden stardust spiral around the crystal heart
        const s = (i - 260) / 120;
        const ang = s * Math.PI * 4;
        const r = 0.78 + Math.sin(s * Math.PI) * 0.18;
        localV = new THREE.Vector3(Math.cos(ang) * r, (s - 0.5) * 0.95, Math.sin(ang) * r);
      }
      localV.applyAxisAngle(new THREE.Vector3(0, 1, 0), this.player.yaw);
      heartOffsets.push(localV);

      const c = i >= 260 ? cGold : (i % 3 === 0 ? cRuby : i % 3 === 1 ? cCoral : cOrb);
      col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
      sizes[i] = i >= 260 ? (0.06 + Math.random() * 0.08) : (0.07 + Math.random() * 0.11);
      phases[i] = Math.random() * Math.PI * 2;
      angles[i] = Math.random() * Math.PI * 2;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('aColor', new THREE.BufferAttribute(col, 3));
    geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
    geo.setAttribute('aAngle', new THREE.BufferAttribute(angles, 1));
    const mat = this._createGaussianSplatMaterial(0.92);
    const points = new THREE.Points(geo, mat);
    this.scene.add(points);

    // Delicate Rose-Pink Shockwave Ring (no additive whiteout!)
    const ringMat = new THREE.MeshBasicMaterial({ color: 0xff4081, transparent: true, opacity: 0.75, side: THREE.DoubleSide });
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.18, 0.22, 40), ringMat);
    ring.position.copy(origin);
    ring.rotation.y = this.player.yaw;
    this.scene.add(ring);

    this.vfxEffects.push({
      type: 'heart', heartObj, points, geo, mat, ring, ringMat, origin, heartOffsets, age: 0, life: 1.0
    });

    this._notify('💖 琉璃小球绽放成了一颗跳动的 3D 粉晶星光爱心！');
    this._emitAction(`orbs[${idx}].explodeHeart()`);
  }

  // ===== Other Cabin Interactions =====

  toggleBlanket() {
    this.state.blanketOpen = !this.state.blanketOpen;
    this.audio.playBlanket();
    this._notify(this.state.blanketOpen ? '🛏️ 掀开针织毛绒被！一只戴圣诞帽的绒毛小熊藏在里面 🧸' : '🛏️ 轻轻给圣诞小熊盖好毛绒被子啦');
    this._emitAction(`bed.blanket(${this.state.blanketOpen})`);
  }

  toggleDrawer(idx) {
    const d = this.drawers[idx];
    if (!d) return;
    d.open = !d.open;
    this.audio.playDrawer();
    if (d.open) this._notify(d.desc);
    this._emitAction(`desk.drawer(${idx}, ${d.open})`);
  }

  shakeTree() {
    this.treeWobble.velZ += (Math.random() > 0.5 ? 1 : -1) * 2.5;
    this.treeWobble.velX += (Math.random() - 0.5) * 2.0;
    this.starPulse = 1;
    this.audio.playBellNote(Math.floor(Math.random() * 5));

    const bellMat = new THREE.MeshStandardMaterial({
      color: 0xffd86b, metalness: 0.88, roughness: 0.16, emissive: 0x5c3a00, emissiveIntensity: 0.35
    });
    for (let i = 0; i < 3; i++) {
      const bell = this._createBellMesh(bellMat, 1.15);
      const a = Math.random() * Math.PI * 2;
      const r = 0.55 + Math.random() * 0.6;
      bell.position.set(this.treePivot.position.x + Math.cos(a) * r, 1.35 + Math.random() * 1.4, this.treePivot.position.z + Math.sin(a) * r);
      this.scene.add(bell);
      this.fallenBells.push({
        mesh: bell,
        vel: new THREE.Vector3(Math.cos(a) * (1.1 + Math.random() * 1.1), 0.5 + Math.random() * 0.8, Math.sin(a) * (1.1 + Math.random() * 1.1)),
        rotVel: new THREE.Vector3((Math.random() - 0.5) * 5, (Math.random() - 0.5) * 5, (Math.random() - 0.5) * 5),
        bounces: 0,
        note: (this.fallenBells.length + i) % 5
      });
      if (this.fallenBells.length > 24) this.scene.remove(this.fallenBells.shift().mesh);
    }
    this._notify('🎄 摇晃雪松圣诞树，金色铃铛叮咚掉落啦！');
    this._emitAction('tree.shake()');
  }

  setZeroG(enabled) {
    this.state.zeroG = Boolean(enabled);
    this.audio.playZeroG(this.state.zeroG);
    this.zeroGRingMat.color.setHex(this.state.zeroG ? 0x62f2ff : 0xffd27d);
    this.zeroGRingMat.emissive.setHex(this.state.zeroG ? 0x3ad5ff : 0xffaa3b);

    if (this.state.zeroG) {
      for (const f of this.floatables) {
        if (!f.active || (f.canFloatFn && !f.canFloatFn())) continue;
        f.vel.set((Math.random() - 0.5) * 0.85, 0.55 + Math.random() * 0.7, (Math.random() - 0.5) * 0.85);
        f.rotVel.set((Math.random() - 0.5) * 1.1, (Math.random() - 0.5) * 1.1, (Math.random() - 0.5) * 1.1);
      }
      for (const b of this.fallenBells) {
        b.vel.set((Math.random() - 0.5) * 1.0, 0.65 + Math.random() * 0.75, (Math.random() - 0.5) * 1.0);
      }
      this._notify('🪐 全舱失重已开启！舱内礼盒、琉璃球、抱枕与铃铛全部失重漂浮！');
    } else {
      this._notify('⬇️ 重力已恢复，舱内物品轻轻落回原位');
    }
    if (this.callbacks.onStateChange) this.callbacks.onStateChange();
    return this.state.zeroG;
  }

  toggleSpacewalk(forceSpace) {
    const goSpace = forceSpace !== undefined ? Boolean(forceSpace) : !this.state.inSpace;
    this.state.inSpace = goSpace;
    this.audio.playSpaceTransition(goSpace);
    if (goSpace) {
      this.player.pos.set(0, 1.8, -10.2);
      this.player.vel.set(0, 0, -2.5);
      this.player.yaw = 0.25;
      this.player.pitch = 0.06;
      this._notify('🚀 已穿过舷窗进入深空！自由飞向蔚蓝地球与月球吧！');
    } else {
      this.player.pos.set(-0.2, 0, 2.8);
      this.player.vel.set(0, 0, 0);
      this.player.vy = 0;
      this.player.onGround = true;
      this.player.yaw = -0.05;
      this.player.pitch = 0.03;
      this._notify('🏠 已返回温暖的琥珀圣诞生活舱');
    }
    if (this.callbacks.onStateChange) this.callbacks.onStateChange();
  }

  setPreset(name) {
    const p = this.presets[name];
    if (!p) return false;
    this.state.preset = name;
    this.state.lightMode = p.lightMode;
    return true;
  }

  setLightMode(mode) {
    if (!this.lightPalettes[mode]) return false;
    this.state.lightMode = mode;
    return true;
  }

  setMoveInput(x, y) { this.player.joy.x = Math.max(-1, Math.min(1, x)); this.player.joy.y = Math.max(-1, Math.min(1, y)); }
  setVerticalInput(v) { this.player.vertInput = Math.max(-1, Math.min(1, v)); }

  jump() {
    if (this.state.inSpace || this.state.zeroG) return;
    if (this.player.onGround) {
      this.player.vy = 5.0;
      this.player.onGround = false;
      this.audio.playJump();
    }
  }

  togglePointerLock() {
    if (document.pointerLockElement === this.canvas) document.exitPointerLock();
    else if (this.canvas.requestPointerLock) this.canvas.requestPointerLock();
  }

  triggerSanta() {
    this.santaState.active = true;
    this.santaState.progress = 0;
    this.santaGroup.visible = true;
    this.audio.playSleigh();
    this._notify('🛷 太空圣诞老人驾着驯鹿雪橇飞过地球和舷窗啦！');
  }

  popAllParty() {
    this.setZeroG(true);
    this.shakeTree();
    this.floorOrbs.forEach((o, i) => {
      if (!o.popped) setTimeout(() => this._popFloorOrbToHeart(i), i * 180);
    });
  }

  triggerCenterAction() { this._interactAtNDC(0, 0); }

  _getInteractiveTargets() {
    return [
      this.treePivot,
      this.blanketMesh,
      this.viewportMembrane,
      this.moonMesh,
      ...this.drawers.map((d) => d.group),
      ...this.gifts.filter((g) => !g.opened && g.charging === 0).map((g) => g.group),
      ...this.floorOrbs.filter((o) => !o.popped).map((o) => o.group)
    ];
  }

  _interactAtNDC(ndcX, ndcY) {
    this.pointerNDC.set(ndcX, ndcY);
    this.raycaster.setFromCamera(this.pointerNDC, this.camera);
    const hits = this.raycaster.intersectObjects(this._getInteractiveTargets(), true);
    if (hits.length === 0) return;

    const hit = hits[0];
    const kind = hit.object.userData.interactive;
    if (kind === 'gift') this._startGiftUnbox(hit.object.userData.giftIndex);
    else if (kind === 'orb') this._popFloorOrbToHeart(hit.object.userData.orbIndex);
    else if (kind === 'blanket') this.toggleBlanket();
    else if (kind === 'drawer') this.toggleDrawer(hit.object.userData.drawerIndex);
    else if (kind === 'tree') this.shakeTree();
    else if (kind === 'viewport') this.toggleSpacewalk(!this.state.inSpace);
    else if (kind === 'moon') this.triggerSanta();
  }

  _notify(msg) { if (this.callbacks.onToast) this.callbacks.onToast(msg); }
  _emitAction(codeStr) { if (this.callbacks.onAction) this.callbacks.onAction(codeStr); }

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
        if (down) { e.preventDefault(); if (!this.state.inSpace && !this.state.zeroG) this.jump(); }
        this.player.keys.up = down;
      }
      if (e.key === 'Shift' || k === 'q') this.player.keys.down = down;
      if (down && k === 'e') this._interactAtNDC(0, 0);
    };
    window.addEventListener('keydown', (e) => onKey(e, true));
    window.addEventListener('keyup', (e) => onKey(e, false));
    window.addEventListener('blur', () => { this.player.keys = { w: false, a: false, s: false, d: false, up: false, down: false }; });

    document.addEventListener('pointerlockchange', () => {
      this.state.pointerLocked = document.pointerLockElement === this.canvas;
      if (this.callbacks.onPointerLockChange) this.callbacks.onPointerLockChange(this.state.pointerLocked);
    });

    this.canvas.addEventListener('pointerdown', (e) => {
      if (this.state.pointerLocked) { this._interactAtNDC(0, 0); return; }
      this.dragState = { active: true, pointerId: e.pointerId, startX: e.clientX, startY: e.clientY, lastX: e.clientX, lastY: e.clientY, moved: false };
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
      if (Math.hypot(e.clientX - this.dragState.startX, e.clientY - this.dragState.startY) > 6) this.dragState.moved = true;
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
        this._interactAtNDC(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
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
    this._updateVFXAndCollectibles(dt);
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
      const forward = new THREE.Vector3(0, 0, -1).applyQuaternion(this.camera.quaternion);
      const right = new THREE.Vector3(1, 0, 0).applyQuaternion(this.camera.quaternion);
      const targetVel = new THREE.Vector3().addScaledVector(forward, moveF * this.player.spaceSpeed).addScaledVector(right, moveR * this.player.spaceSpeed);
      targetVel.y += vert * 5.0;
      this.player.vel.lerp(targetVel, Math.min(1, dt * 3.8));
      this.player.pos.addScaledVector(this.player.vel, dt);
      const dist = this.player.pos.length();
      if (dist > 62) this.player.pos.multiplyScalar(62 / dist);

      if (this.player.pos.z > -5.15 && this.player.pos.z < 5.0 && Math.abs(this.player.pos.x) < 4.0 && this.player.pos.y > -0.2 && this.player.pos.y < 3.5) {
        this.state.inSpace = false;
        this.audio.playSpaceTransition(false);
        this._notify('🏠 欢迎飞回暖琥珀圣诞生活舱！');
        if (this.callbacks.onStateChange) this.callbacks.onStateChange();
      }
      this._syncCamera(dt, 0);
      return;
    }

    const sinY = Math.sin(this.player.yaw);
    const cosY = Math.cos(this.player.yaw);
    const spd = this.state.zeroG ? 3.8 : this.player.moveSpeed;
    const accel = Math.min(1, dt * (this.state.zeroG ? 4.5 : 11));
    this.player.vel.x += ((-sinY * moveF + cosY * moveR) * spd - this.player.vel.x) * accel;
    this.player.vel.z += ((-cosY * moveF - sinY * moveR) * spd - this.player.vel.z) * accel;
    this.player.pos.x += this.player.vel.x * dt;
    this.player.pos.z += this.player.vel.z * dt;

    const inViewportCorridor = Math.abs(this.player.pos.x) < 3.85;
    this.player.pos.x = Math.max(-4.4, Math.min(4.4, this.player.pos.x));
    this.player.pos.z = Math.min(4.65, this.player.pos.z);

    if (!inViewportCorridor) {
      this.player.pos.z = Math.max(-4.7, this.player.pos.z);
    } else if (this.player.pos.z < -5.35) {
      this.state.inSpace = true;
      this.player.vel.z = -3.2;
      this.audio.playSpaceTransition(true);
      this._notify('🚀 穿过全景舷窗！你已进入深空，自由飞向地球与月球！');
      if (this.callbacks.onStateChange) this.callbacks.onStateChange();
    }

    const pushOut = (cx, cz, r) => {
      const dx = this.player.pos.x - cx, dz = this.player.pos.z - cz;
      const d = Math.hypot(dx, dz);
      if (d < r && d > 0.001) { this.player.pos.x = cx + (dx / d) * r; this.player.pos.z = cz + (dz / d) * r; }
    };
    pushOut(2.92, -3.05, 1.32);
    pushOut(-3.55, -0.55, 1.62);
    pushOut(4.1, 1.55, 1.25);

    if (this.state.zeroG) {
      this.player.vy += (vert * 3.5 - this.player.vy * 2.2) * dt;
      this.player.pos.y = Math.max(0.25, Math.min(1.85, this.player.pos.y + this.player.vy * dt + Math.sin(this.time * 1.6) * 0.08 * dt));
      this.player.onGround = false;
    } else if (!this.player.onGround || this.player.vy > 0 || this.player.pos.y > 0) {
      this.player.vy -= 15.0 * dt;
      this.player.pos.y += this.player.vy * dt;
      if (this.player.pos.y <= 0) { this.player.pos.y = 0; this.player.vy = 0; this.player.onGround = true; }
    }

    const horizSpeed = Math.hypot(this.player.vel.x, this.player.vel.z);
    if (horizSpeed > 0.4 && this.player.onGround && !this.state.zeroG) {
      this.player.bobPhase += dt * horizSpeed * 2.2;
      this.player.stepDist += horizSpeed * dt;
      if (this.player.stepDist > 1.35) { this.player.stepDist = 0; this.audio.playFootstep(); }
    }
    this._syncCamera(dt, horizSpeed);
  }

  _syncCamera(dt, horizSpeed) {
    const bobAmt = (!this.state.inSpace && !this.state.zeroG && this.player.onGround) ? Math.min(1, horizSpeed / 4) : 0;
    this.camera.position.set(this.player.pos.x, this.player.pos.y + this.player.eyeHeight + Math.sin(this.player.bobPhase) * 0.04 * bobAmt, this.player.pos.z);
    this.camera.rotation.order = 'YXZ';
    this.camera.rotation.y = this.player.yaw;
    this.camera.rotation.x = this.player.pitch;
  }

  _updateEnvironment(dt) {
    const p = this.presets[this.state.preset];
    const k = Math.min(1, dt * 2.5);
    this.amberStripMat.emissive.lerp(p.cabinGlow, k);
    this.cabinMainLight.color.lerp(p.cabinGlow, k);
    this.hemiLight.color.lerp(p.hemiSky, k);
    this.hemiLight.groundColor.lerp(p.hemiGround, k);

    this.earthMesh.rotation.y += dt * 0.045;
    this.earthClouds.rotation.y += dt * 0.068;
    this.moonPivot.rotation.y = Math.sin(this.time * 0.06) * 0.25;
    this.moonMesh.rotation.y += dt * 0.08;
    this.starField.rotation.y += dt * 0.002;

    // Gentle warm dust motes
    const mp = this.ambientMotes.geometry.attributes.position;
    for (let i = 0; i < this.moteMeta.length; i++) {
      const m = this.moteMeta[i];
      let y = mp.getY(i) + (this.state.zeroG ? 0.22 : 0.05) * m.spd * dt;
      let x = mp.getX(i) + Math.sin(this.time * 0.8 + m.phase) * 0.05 * dt;
      if (y > 3.7) y = 0.2;
      mp.setXYZ(i, x, y, mp.getZ(i));
    }
    mp.needsUpdate = true;

    // Rising Cocoa Steam Wisps
    if (Math.random() < dt * 3.5 && this.cocoaMug) {
      const sp = new THREE.Sprite(
        new THREE.SpriteMaterial({ map: this.glowTex, color: 0xfff3e0, transparent: true, opacity: 0.26, depthWrite: false })
      );
      sp.position.copy(this.cocoaMug.position).add(new THREE.Vector3((Math.random() - 0.5) * 0.05, 0.14, (Math.random() - 0.5) * 0.05));
      sp.scale.set(0.14, 0.14, 1);
      this.scene.add(sp);
      this.steamWisps.push({ sprite: sp, life: 1.0 });
    }
    for (let i = this.steamWisps.length - 1; i >= 0; i--) {
      const s = this.steamWisps[i];
      s.life -= dt * 0.65;
      s.sprite.position.y += dt * 0.28;
      s.sprite.position.x += Math.sin(this.time * 3 + i) * 0.04 * dt;
      s.sprite.scale.addScalar(dt * 0.16);
      s.sprite.material.opacity = Math.max(0, s.life * 0.25);
      if (s.life <= 0) { this.scene.remove(s.sprite); s.sprite.material.dispose(); this.steamWisps.splice(i, 1); }
    }

    if (this.santaState.active) {
      this.santaState.progress += dt * 0.1;
      const t = this.santaState.progress;
      this.santaGroup.position.set(-22 + t * 44, 3.5 + Math.sin(t * Math.PI * 2) * 2.0, -14 - Math.sin(t * Math.PI) * 5);
      if (t >= 1) { this.santaState.active = false; this.santaGroup.visible = false; }
    }
  }

  _updateCabinProps(dt) {
    // Tree spring wobble
    this.treeWobble.velX += (-32 * this.treeWobble.angleX - 4.2 * this.treeWobble.velX) * dt;
    this.treeWobble.velZ += (-32 * this.treeWobble.angleZ - 4.2 * this.treeWobble.velZ) * dt;
    this.treeWobble.angleX += this.treeWobble.velX * dt;
    this.treeWobble.angleZ += this.treeWobble.velZ * dt;
    this.treePivot.rotation.x = this.treeWobble.angleX;
    this.treePivot.rotation.z = this.treeWobble.angleZ;

    // Fairy Lights
    const palette = this.lightPalettes[this.state.lightMode] || this.lightPalettes.warm;
    for (const lt of this.treeLights) {
      const hex = palette[lt.idx % palette.length];
      lt.mat.color.setHex(hex);
      lt.mat.emissive.setHex(hex);
      const wave = 0.5 + 0.5 * Math.sin(this.time * 2.8 + lt.phase);
      lt.mat.emissiveIntensity = 0.75 + 0.75 * wave;
      if (lt.halo) {
        lt.halo.material.color.setHex(hex);
        lt.halo.material.opacity = 0.22 + 0.34 * wave;
      }
    }
    if (this.starPulse > 0) this.starPulse = Math.max(0, this.starPulse - dt * 1.4);
    this.starGroup.rotation.y = this.time * 0.75;
    this.starGroup.scale.setScalar(1 + Math.sin(this.time * 3.5) * 0.05 + this.starPulse * 0.28);

    // Realistic Wave-Curling Draped Quilt Blanket Lift Animation! (掀被子!)
    const targetB = this.state.blanketOpen ? 1 : 0;
    const prevB = this.blanketProgress;
    this.blanketProgress += (targetB - this.blanketProgress) * Math.min(1, dt * 6.0);
    if (Math.abs(this.blanketProgress - prevB) > 0.0005) {
      const qp = this.blanketMesh.geometry.attributes.position;
      const b = this.blanketProgress;
      for (let i = 0; i < qp.count; i++) {
        const bx = this.blanketBasePos[i * 3];
        const by = this.blanketBasePos[i * 3 + 1];
        const bz = this.blanketBasePos[i * 3 + 2]; // [-1.125 (head) -> +1.125 (foot)]
        const u = (1.125 - bz) / 2.25; // 1 at pillow end, 0 at foot end
        const lift = Math.pow(u, 1.35) * b;
        // Fold back smoothly toward foot of bed with billowing wave arch!
        const newZ = bz + lift * 1.65;
        const newY = by + Math.sin(lift * Math.PI) * 0.58 + lift * 0.24;
        const newX = bx * (1 - lift * 0.08);
        qp.setXYZ(i, newX, newY, newZ);
      }
      qp.needsUpdate = true;
      this.blanketMesh.geometry.computeVertexNormals();
    }

    // Sliding Desk Drawers
    for (const d of this.drawers) {
      d.zOffset += ((d.open ? 0.52 : 0) - d.zOffset) * Math.min(1, dt * 9);
      d.group.position.z = d.zOffset;
    }

    // Gift anticipation squash & charge-up before Gaussian detonation!
    for (let i = 0; i < this.gifts.length; i++) {
      const g = this.gifts[i];
      if (g.charging > 0) {
        g.charging += dt;
        const t = Math.min(1, g.charging / 0.24);
        const swell = 1 + Math.sin(t * Math.PI * 1.5) * 0.16;
        g.group.scale.set(swell, 1 - t * 0.16 + swell * 0.12, swell);
        g.boxMat.emissive.setHex(g.color);
        g.boxMat.emissiveIntensity = t * 0.65;
        if (g.charging >= 0.24) {
          g.group.scale.setScalar(1);
          g.boxMat.emissiveIntensity = 0;
          this._detonateGiftGaussian(i);
        }
      }
    }

    // Floor Orb Respawn
    for (const o of this.floorOrbs) {
      if (o.popped) {
        o.respawnTimer -= dt;
        if (o.respawnTimer <= 0) {
          o.popped = false;
          o.group.visible = true;
          o.group.position.copy(o.floatRef.homePos);
          o.floatRef.active = true;
        }
      }
    }
  }

  _updateFloatablesAndBells(dt) {
    for (const f of this.floatables) {
      if (!f.active) continue;
      const canFloat = !f.canFloatFn || f.canFloatFn();
      if (this.state.zeroG && canFloat) {
        f.obj.position.addScaledVector(f.vel, dt);
        f.obj.rotation.x += f.rotVel.x * dt;
        f.obj.rotation.y += f.rotVel.y * dt;
        f.obj.rotation.z += f.rotVel.z * dt;
        if (Math.abs(f.obj.position.x) > 4.2) { f.vel.x *= -0.88; f.obj.position.x = Math.sign(f.obj.position.x) * 4.2; }
        if (Math.abs(f.obj.position.z) > 4.3) { f.vel.z *= -0.88; f.obj.position.z = Math.sign(f.obj.position.z) * 4.3; }
        if (f.obj.position.y < 0.35 || f.obj.position.y > 3.45) { f.vel.y *= -0.88; f.obj.position.y = Math.max(0.35, Math.min(3.45, f.obj.position.y)); }
      } else {
        f.obj.position.lerp(f.homePos, Math.min(1, dt * 4.2));
        f.obj.rotation.x += (f.homeRot.x - f.obj.rotation.x) * Math.min(1, dt * 4.5);
        f.obj.rotation.y += (f.homeRot.y - f.obj.rotation.y) * Math.min(1, dt * 4.5);
        f.obj.rotation.z += (f.homeRot.z - f.obj.rotation.z) * Math.min(1, dt * 4.5);
      }
    }

    for (const b of this.fallenBells) {
      if (this.state.zeroG) {
        b.mesh.position.addScaledVector(b.vel, dt);
        b.mesh.rotation.x += b.rotVel.x * 0.4 * dt;
        b.mesh.rotation.y += b.rotVel.y * 0.4 * dt;
        if (Math.abs(b.mesh.position.x) > 4.2) b.vel.x *= -0.85;
        if (Math.abs(b.mesh.position.z) > 4.3) b.vel.z *= -0.85;
        if (b.mesh.position.y < 0.2 || b.mesh.position.y > 3.5) b.vel.y *= -0.85;
      } else if (b.mesh.position.y > 0.14 || Math.abs(b.vel.y) > 0.1) {
        b.vel.y -= 12.5 * dt;
        b.mesh.position.addScaledVector(b.vel, dt);
        b.mesh.rotation.x += b.rotVel.x * dt;
        b.mesh.rotation.z += b.rotVel.z * dt;
        if (b.mesh.position.y <= 0.14) {
          b.mesh.position.y = 0.14;
          if (Math.abs(b.vel.y) > 1.2 && b.bounces < 3) this.audio.playBellNote(b.note);
          b.bounces++;
          b.vel.y = -b.vel.y * 0.45;
          b.vel.x *= 0.65; b.vel.z *= 0.65;
          if (Math.abs(b.vel.y) < 0.3) b.vel.set(0, 0, 0);
        }
      }
    }
  }

  _updateVFXAndCollectibles(dt) {
    // Dynamic Flash Point Lights
    for (let i = this.flashLights.length - 1; i >= 0; i--) {
      const fl = this.flashLights[i];
      fl.life -= dt * 2.2;
      fl.light.intensity = Math.max(0, fl.life * fl.life * fl.maxI);
      if (fl.life <= 0) { this.scene.remove(fl.light); this.flashLights.splice(i, 1); }
    }

    // Shader Gaussian Splat Bursts & Sculpted 3D Crystal Hearts
    for (let i = this.vfxEffects.length - 1; i >= 0; i--) {
      const fx = this.vfxEffects[i];
      fx.age += dt;
      fx.mat.uniforms.uTime.value = this.time;

      if (fx.type === 'gaussian') {
        fx.life -= dt * 0.42;
        const p = fx.geo.attributes.position;
        for (let j = 0; j < fx.vels.length; j++) {
          const v = fx.vels[j];
          v.multiplyScalar(0.958);
          if (!this.state.zeroG) v.y -= 0.75 * dt;
          const vx = v.x;
          v.x = vx * Math.cos(dt * 1.4) - v.z * Math.sin(dt * 1.4);
          v.z = vx * Math.sin(dt * 1.4) + v.z * Math.cos(dt * 1.4);
          p.setXYZ(j, p.getX(j) + v.x * dt, p.getY(j) + v.y * dt, p.getZ(j) + v.z * dt);
        }
        p.needsUpdate = true;
        fx.mat.uniforms.uOpacity.value = Math.max(0, Math.min(1, fx.life * 1.3));

        // Shockwave halo expansion
        fx.ring.scale.setScalar(1 + fx.age * 7.5);
        fx.ringMat.opacity = Math.max(0, (1 - fx.age * 1.8) * 0.9);

        // 3D Metallic Confetti
        for (const cf of fx.confetti) {
          cf.vel.multiplyScalar(0.975);
          if (!this.state.zeroG) cf.vel.y -= 2.2 * dt;
          cf.mesh.position.addScaledVector(cf.vel, dt);
          if (cf.mesh.position.y < 0.06) { cf.mesh.position.y = 0.06; cf.vel.multiplyScalar(0.3); }
          cf.mesh.rotation.x += cf.rot.x * dt;
          cf.mesh.rotation.y += cf.rot.y * dt;
          cf.mat.opacity = Math.max(0, fx.life);
          cf.mat.transparent = true;
        }

        if (fx.life <= 0) {
          this.scene.remove(fx.points, fx.ring);
          fx.geo.dispose(); fx.mat.dispose();
          fx.ring.geometry.dispose(); fx.ringMat.dispose();
          fx.confetti.forEach((cf) => { this.scene.remove(cf.mesh); cf.mat.dispose(); });
          this.vfxEffects.splice(i, 1);
        }
      } else if (fx.type === 'heart') {
        fx.life -= dt * 0.24;
        const pop = 1 - Math.pow(1 - Math.min(1, fx.age * 3.0), 3);
        // Real double-beat "lub-dub" heartbeat curve!
        const beatCycle = (fx.age * 1.35) % 1.0;
        const lub = Math.exp(-Math.pow((beatCycle - 0.14) * 14, 2)) * 0.14;
        const dub = Math.exp(-Math.pow((beatCycle - 0.30) * 16, 2)) * 0.09;
        const beat = 1.0 + lub + dub;
        const liftY = fx.age * 0.38;

        // Sculpted Rose-Quartz Crystal Heart Core
        const hMesh = fx.heartObj.mesh;
        const fadeOut = Math.min(1, fx.life * 2.5);
        hMesh.scale.setScalar(pop * beat * fadeOut * 1.15);
        hMesh.position.set(fx.origin.x, fx.origin.y + liftY, fx.origin.z);
        hMesh.rotation.y += dt * 0.85;
        fx.heartObj.mat.opacity = fadeOut * 0.92;

        // 460 Heart Aura & Spiraling Stardust Ribbon Splats
        const p = fx.geo.attributes.position;
        const spin = fx.age * 0.85;
        const cs = Math.cos(spin), sn = Math.sin(spin);
        for (let j = 0; j < fx.heartOffsets.length; j++) {
          const ov = fx.heartOffsets[j];
          const rx = ov.x * cs - ov.z * sn;
          const rz = ov.x * sn + ov.z * cs;
          const drift = j >= 260 ? 1.0 : beat;
          p.setXYZ(
            j,
            fx.origin.x + rx * pop * drift,
            fx.origin.y + ov.y * pop * drift + liftY,
            fx.origin.z + rz * pop * drift
          );
        }
        p.needsUpdate = true;
        fx.mat.uniforms.uOpacity.value = Math.max(0, fadeOut);

        fx.ring.scale.setScalar(1 + fx.age * 6.5);
        fx.ringMat.opacity = Math.max(0, (1 - fx.age * 2.1) * 0.85);

        if (fx.life <= 0) {
          this.scene.remove(hMesh, fx.points, fx.ring);
          fx.heartObj.geo.dispose(); fx.heartObj.mat.dispose();
          fx.geo.dispose(); fx.mat.dispose();
          fx.ring.geometry.dispose(); fx.ringMat.dispose();
          this.vfxEffects.splice(i, 1);
        }
      }
    }

    // Floating Unboxed Collectibles
    for (let i = this.floatingCollectibles.length - 1; i >= 0; i--) {
      const c = this.floatingCollectibles[i];
      c.age += dt;
      c.mesh.scale.setScalar(Math.min(1, c.age * 2.8));
      c.mesh.rotation.y += dt * 1.5;
      c.mesh.position.y = c.baseY + Math.sin(c.age * 2.5) * 0.12 + (this.state.zeroG ? 0.5 : 0);
      if (c.age > 14) {
        this.scene.remove(c.mesh);
        const g = this.gifts[c.giftIdx];
        if (g) { g.opened = false; g.group.visible = true; g.group.position.copy(g.floatRef.homePos); g.floatRef.active = true; }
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
    if (hits.length > 0 && hits[0].distance < 11) label = hits[0].object.userData.label || '';
    if (label !== this.lastHoverLabel) {
      this.lastHoverLabel = label;
      if (this.callbacks.onTargetChange) this.callbacks.onTargetChange(label);
    }
  }
}
