import * as THREE from './vendor/three.module.min.js';
import { OrbitControls } from './vendor/OrbitControls.js';

/**
 * ChristmasScene3D — Full-3D Interactive Three.js Winter Wonderland Engine
 */
export class ChristmasScene3D {
  constructor(canvas, audio, callbacks = {}) {
    this.canvas = canvas;
    this.audio = audio;
    this.callbacks = callbacks;

    this.state = {
      preset: 'cozy',
      lightMode: 'warm',
      snowIntensity: 65,
      wind: 20,
      auroraEnabled: true,
      cabinLights: true,
      autoRotate: true,
      selectedOrnament: 'bauble'
    };

    this.presets = {
      cozy: {
        skyTop: new THREE.Color('#060c1f'),
        skyMid: new THREE.Color('#13244b'),
        skyBot: new THREE.Color('#273d6e'),
        fogColor: new THREE.Color('#13213e'),
        fogDensity: 0.015,
        hemiSky: new THREE.Color('#8bb8ff'),
        hemiGround: new THREE.Color('#26324d'),
        auroraA: new THREE.Color('#4af2c1'),
        auroraB: new THREE.Color('#47c6ff'),
        auroraOpacity: 0.45,
        lightMode: 'warm',
        snow: 65,
        wind: 18
      },
      aurora: {
        skyTop: new THREE.Color('#030a18'),
        skyMid: new THREE.Color('#09273f'),
        skyBot: new THREE.Color('#154a5c'),
        fogColor: new THREE.Color('#0d2c3f'),
        fogDensity: 0.013,
        hemiSky: new THREE.Color('#70ffd8'),
        hemiGround: new THREE.Color('#1a3548'),
        auroraA: new THREE.Color('#3effc4'),
        auroraB: new THREE.Color('#a46eff'),
        auroraOpacity: 0.9,
        lightMode: 'aurora',
        snow: 50,
        wind: 12
      },
      cyber: {
        skyTop: new THREE.Color('#0b041f'),
        skyMid: new THREE.Color('#280c4f'),
        skyBot: new THREE.Color('#4d166b'),
        fogColor: new THREE.Color('#240d42'),
        fogDensity: 0.014,
        hemiSky: new THREE.Color('#ff70d9'),
        hemiGround: new THREE.Color('#241442'),
        auroraA: new THREE.Color('#ff2e97'),
        auroraB: new THREE.Color('#00f0ff'),
        auroraOpacity: 0.8,
        lightMode: 'neon',
        snow: 65,
        wind: -24
      },
      blizzard: {
        skyTop: new THREE.Color('#132038'),
        skyMid: new THREE.Color('#2a4268'),
        skyBot: new THREE.Color('#537299'),
        fogColor: new THREE.Color('#395478'),
        fogDensity: 0.026,
        hemiSky: new THREE.Color('#d6ebff'),
        hemiGround: new THREE.Color('#425878'),
        auroraA: new THREE.Color('#9cd8ff'),
        auroraB: new THREE.Color('#ffffff'),
        auroraOpacity: 0.2,
        lightMode: 'candy',
        snow: 100,
        wind: 64
      }
    };

    this.lightPalettes = {
      warm: [0xffd166, 0xffb703, 0xfff3b0, 0xff8c42, 0xffe599],
      candy: [0xff4d6d, 0xffffff, 0x38d9a9, 0xffd166, 0xff758f],
      aurora: [0x5ef2c0, 0x58d5ff, 0xa98bff, 0x72efdd, 0xc77dff],
      neon: [0xff2a85, 0x00f5ff, 0xffe600, 0xb5179e, 0x39ff14]
    };

    this.fortunes = [
      '🎁 礼物解锁：今年所有代码 0 Bug，上线一路绿灯！',
      '🎁 礼物解锁：获得「无限热可可 + 灵感暴击」圣诞 Buff ☕',
      '🎁 礼物解锁：圣诞老人把你的 TODO 清单全部打勾了 ✅',
      '🎁 礼物解锁：Merry VibeCode 3D! 愿每个 commit 都充满惊喜 ✨',
      '🎁 礼物解锁：360° 全景雪夜温暖加持，节日快乐 🎄',
      '🎁 礼物解锁：隐藏彩蛋！点击树顶 3D 星星触发星河烟花 🎆',
      '🎁 礼物解锁：新的一年创意无限，代码丝滑如雪 🚀'
    ];

    this.cameraViews = {
      overview: { pos: new THREE.Vector3(0, 6.2, 16.5), target: new THREE.Vector3(0, 3.2, 0) },
      tree: { pos: new THREE.Vector3(0.4, 4.4, 9.6), target: new THREE.Vector3(0, 3.8, 0) },
      cabin: { pos: new THREE.Vector3(-4.2, 3.2, 8.8), target: new THREE.Vector3(-7.4, 1.9, -2.5) },
      snowman: { pos: new THREE.Vector3(4.5, 2.8, 8.2), target: new THREE.Vector3(5.6, 1.6, 2.2) },
      top: { pos: new THREE.Vector3(0, 18.5, 11.5), target: new THREE.Vector3(0, 2.0, 0) }
    };
    this.cameraAnim = null;

    this.clock = new THREE.Clock();
    this.time = 0;

    // Interactive object registries
    this.treeFoliageMeshes = [];
    this.treeLights = [];
    this.ornaments = [];
    this.gifts = [];
    this.smokePuffs = [];
    this.fireworks = [];
    this.sparkles = [];
    this.magicRings = [];
    this.lanterns = [];

    this.starPulse = 0;
    this.snowmanState = {
      bounce: 0,
      hatTilt: 0,
      blush: 0,
      scarfIndex: 0,
      scarfColors: [0xe63946, 0x2ec4b6, 0xff9f1c, 0x9b5de5, 0x3a86ff]
    };

    this.santaState = {
      active: false,
      progress: 0
    };

    this.raycaster = new THREE.Raycaster();
    this.pointerNDC = new THREE.Vector2();
    this.pointerDownPos = { x: 0, y: 0 };

    this._initRenderer();
    this._initTextures();
    this._initLights();
    this._buildSkyAndAurora();
    this._buildTerrainAndForest();
    this._buildChristmasTree();
    this._buildCabin();
    this._buildSnowman();
    this._buildGifts();
    this._buildSantaSleigh();
    this._buildSnowSystem();
    this._populateStarterOrnaments();
    this._bindEvents();

    this._animate();
  }

  _initRenderer() {
    this.scene = new THREE.Scene();
    const p = this.presets.cozy;
    this.scene.fog = new THREE.FogExp2(p.fogColor.getHex(), p.fogDensity);

    this.camera = new THREE.PerspectiveCamera(
      46,
      window.innerWidth / window.innerHeight,
      0.1,
      260
    );
    this.camera.position.copy(this.cameraViews.overview.pos);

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
    this.renderer.toneMappingExposure = 1.16;

    this.controls = new OrbitControls(this.camera, this.canvas);
    this.controls.target.copy(this.cameraViews.overview.target);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.06;
    this.controls.minDistance = 5.5;
    this.controls.maxDistance = 32;
    this.controls.maxPolarAngle = Math.PI * 0.485;
    this.controls.minPolarAngle = 0.14;
    this.controls.autoRotate = this.state.autoRotate;
    this.controls.autoRotateSpeed = 0.45;
    this.controls.update();
  }

  _initTextures() {
    // Soft radial glow sprite texture
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const g = c.getContext('2d');
    const grad = g.createRadialGradient(64, 64, 2, 64, 64, 62);
    grad.addColorStop(0, 'rgba(255,255,255,1)');
    grad.addColorStop(0.28, 'rgba(255,255,255,0.75)');
    grad.addColorStop(0.65, 'rgba(255,255,255,0.18)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, 128, 128);
    this.glowTex = new THREE.CanvasTexture(c);

    // Crisp soft snowflake texture
    const sc = document.createElement('canvas');
    sc.width = 64;
    sc.height = 64;
    const sg = sc.getContext('2d');
    const sgrad = sg.createRadialGradient(32, 32, 2, 32, 32, 30);
    sgrad.addColorStop(0, 'rgba(255,255,255,1)');
    sgrad.addColorStop(0.55, 'rgba(235,245,255,0.85)');
    sgrad.addColorStop(1, 'rgba(235,245,255,0)');
    sg.fillStyle = sgrad;
    sg.fillRect(0, 0, 64, 64);
    this.snowTex = new THREE.CanvasTexture(sc);

    // Holographic </> VibeCode ornament texture
    const cc = document.createElement('canvas');
    cc.width = 128;
    cc.height = 84;
    const cg = cc.getContext('2d');
    cg.fillStyle = 'rgba(10, 22, 42, 0.92)';
    cg.beginPath();
    cg.roundRect(6, 6, 116, 72, 18);
    cg.fill();
    cg.strokeStyle = '#5ef2c0';
    cg.lineWidth = 5;
    cg.stroke();
    cg.fillStyle = '#5ef2c0';
    cg.font = 'bold 42px Consolas, monospace';
    cg.textAlign = 'center';
    cg.textBaseline = 'middle';
    cg.fillText('</>', 64, 44);
    this.codeBadgeTex = new THREE.CanvasTexture(cc);
    this.codeBadgeTex.colorSpace = THREE.SRGBColorSpace;
  }

  _initLights() {
    const p = this.presets.cozy;
    this.hemiLight = new THREE.HemisphereLight(p.hemiSky, p.hemiGround, 0.85);
    this.scene.add(this.hemiLight);

    // Crisp Moonlight with soft shadows
    this.moonLight = new THREE.DirectionalLight(0xd9e8ff, 1.25);
    this.moonLight.position.set(-18, 24, 14);
    this.moonLight.castShadow = true;
    this.moonLight.shadow.mapSize.set(2048, 2048);
    this.moonLight.shadow.camera.near = 2;
    this.moonLight.shadow.camera.far = 70;
    const d = 22;
    this.moonLight.shadow.camera.left = -d;
    this.moonLight.shadow.camera.right = d;
    this.moonLight.shadow.camera.top = d;
    this.moonLight.shadow.camera.bottom = -d;
    this.moonLight.shadow.bias = -0.0005;
    this.scene.add(this.moonLight);

    // Warm Tree core glow light
    this.treeWarmLight = new THREE.PointLight(0xffcb66, 3.2, 18, 1.4);
    this.treeWarmLight.position.set(0, 3.8, 0.6);
    this.scene.add(this.treeWarmLight);

    // Star Topper Point Light
    this.starLight = new THREE.PointLight(0xffe17d, 2.8, 14, 1.5);
    this.starLight.position.set(0, 8.6, 0);
    this.scene.add(this.starLight);
  }

  _buildSkyAndAurora() {
    const p = this.presets.cozy;
    // Gradient Sky Dome
    this.skyUniforms = {
      uTop: { value: p.skyTop.clone() },
      uMid: { value: p.skyMid.clone() },
      uBot: { value: p.skyBot.clone() }
    };
    const skyGeo = new THREE.SphereGeometry(125, 32, 24);
    const skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: this.skyUniforms,
      vertexShader: `
        varying vec3 vWorldPos;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform vec3 uTop;
        uniform vec3 uMid;
        uniform vec3 uBot;
        varying vec3 vWorldPos;
        void main() {
          float h = clamp(normalize(vWorldPos).y, 0.0, 1.0);
          vec3 col = mix(uBot, uMid, smoothstep(0.0, 0.35, h));
          col = mix(col, uTop, smoothstep(0.32, 0.88, h));
          gl_FragColor = vec4(col, 1.0);
        }
      `
    });
    this.scene.add(new THREE.Mesh(skyGeo, skyMat));

    // 3D Starfield
    const starCount = 1200;
    const starPos = new Float32Array(starCount * 3);
    const starCol = new Float32Array(starCount * 3);
    const tmpCol = new THREE.Color();
    for (let i = 0; i < starCount; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(0.08 + Math.random() * 0.92);
      const r = 82 + Math.random() * 28;
      starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      starPos[i * 3 + 1] = r * Math.cos(phi);
      starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);

      tmpCol.setHSL(0.12 + Math.random() * 0.5, 0.25, 0.8 + Math.random() * 0.2);
      starCol[i * 3] = tmpCol.r;
      starCol[i * 3 + 1] = tmpCol.g;
      starCol[i * 3 + 2] = tmpCol.b;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    starGeo.setAttribute('color', new THREE.BufferAttribute(starCol, 3));
    const starMat = new THREE.PointsMaterial({
      size: 1.45,
      map: this.glowTex,
      vertexColors: true,
      transparent: true,
      opacity: 0.92,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    this.starField = new THREE.Points(starGeo, starMat);
    this.scene.add(this.starField);

    // 3D Moon + Halo (clickable -> summons Santa!)
    this.moonGroup = new THREE.Group();
    this.moonGroup.position.set(-24, 23, -38);
    const moonMesh = new THREE.Mesh(
      new THREE.SphereGeometry(3.2, 28, 28),
      new THREE.MeshBasicMaterial({ color: 0xfff4cf })
    );
    moonMesh.userData = { interactive: 'moon' };
    this.moonMesh = moonMesh;
    this.moonGroup.add(moonMesh);

    const moonHalo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: this.glowTex,
        color: 0xffe9a6,
        transparent: true,
        opacity: 0.48,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    moonHalo.scale.set(19, 19, 1);
    this.moonGroup.add(moonHalo);
    this.scene.add(this.moonGroup);

    // 3D Flowing Aurora Borealis Curtains (curved open cylinder ribbons)
    this.auroraUniforms = {
      uTime: { value: 0 },
      uColorA: { value: p.auroraA.clone() },
      uColorB: { value: p.auroraB.clone() },
      uOpacity: { value: p.auroraOpacity }
    };
    const auroraMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      uniforms: this.auroraUniforms,
      vertexShader: `
        uniform float uTime;
        varying vec2 vUv;
        void main() {
          vUv = uv;
          vec3 pos = position;
          float wave = sin(uv.x * 16.0 + uTime * 0.7) * 2.8 + cos(uv.x * 26.0 - uTime * 0.5) * 1.4;
          pos.z += wave;
          pos.y += sin(uv.x * 10.0 + uTime * 0.45) * 1.8;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform vec3 uColorA;
        uniform vec3 uColorB;
        uniform float uOpacity;
        varying vec2 vUv;
        void main() {
          float bands = 0.5 + 0.5 * sin(vUv.x * 38.0 + uTime * 1.1 + sin(vUv.x * 12.0 - uTime * 0.6) * 2.0);
          float shimmer = 0.55 + 0.45 * sin(vUv.x * 80.0 - uTime * 2.0);
          float vertFade = smoothstep(0.0, 0.28, vUv.y) * smoothstep(1.0, 0.15, vUv.y);
          float edgeFade = smoothstep(0.0, 0.12, vUv.x) * smoothstep(1.0, 0.88, vUv.x);
          vec3 col = mix(uColorA, uColorB, vUv.y * 0.8 + 0.2 * bands);
          float alpha = vertFade * edgeFade * (0.35 + 0.65 * bands * shimmer) * uOpacity;
          gl_FragColor = vec4(col, alpha);
        }
      `
    });

    const aurora1 = new THREE.Mesh(
      new THREE.CylinderGeometry(52, 56, 20, 96, 8, true, Math.PI * 0.65, Math.PI * 1.15),
      auroraMat
    );
    aurora1.position.set(0, 26, -8);
    this.scene.add(aurora1);

    const aurora2 = new THREE.Mesh(
      new THREE.CylinderGeometry(42, 46, 15, 72, 6, true, Math.PI * 0.9, Math.PI * 0.9),
      auroraMat
    );
    aurora2.position.set(4, 22, -4);
    aurora2.rotation.y = 0.7;
    this.scene.add(aurora2);
  }

  _groundHeightAt(x, z) {
    const r = Math.hypot(x, z);
    if (r < 11.5) return Math.sin(x * 0.25) * Math.cos(z * 0.25) * 0.14;
    const t = Math.min(1, (r - 11.5) / 28);
    const hill = Math.pow(t, 1.55) * 5.2;
    const ripple = (Math.sin(x * 0.17 + 0.8) + Math.cos(z * 0.19 - 0.4)) * 0.95 * t;
    return hill + ripple;
  }

  _buildTerrainAndForest() {
    // Snowy Ground Plane with sculpted perimeter hills
    const groundGeo = new THREE.CircleGeometry(56, 72);
    groundGeo.rotateX(-Math.PI / 2);
    // Subdivide nicely using PlaneGeometry clipped or Radial rings — use high-seg PlaneGeometry!
    const planeGeo = new THREE.PlaneGeometry(115, 115, 96, 96);
    planeGeo.rotateX(-Math.PI / 2);
    const pos = planeGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      pos.setY(i, this._groundHeightAt(x, z));
    }
    planeGeo.computeVertexNormals();

    const snowMat = new THREE.MeshStandardMaterial({
      color: 0xeaf4ff,
      roughness: 0.78,
      metalness: 0.05
    });
    const ground = new THREE.Mesh(planeGeo, snowMat);
    ground.receiveShadow = true;
    this.scene.add(ground);

    // Distant Snowy Mountain Peaks Ring
    const mtnMat = new THREE.MeshStandardMaterial({
      color: 0x385278,
      roughness: 0.92,
      flatShading: true
    });
    const capMat = new THREE.MeshStandardMaterial({
      color: 0xdcecff,
      roughness: 0.8,
      flatShading: true
    });
    for (let i = 0; i < 16; i++) {
      const angle = (i / 16) * Math.PI * 2 + (Math.random() - 0.5) * 0.2;
      const dist = 42 + Math.random() * 12;
      const h = 14 + Math.random() * 14;
      const rad = 8 + Math.random() * 6;

      const mtn = new THREE.Group();
      const base = new THREE.Mesh(new THREE.ConeGeometry(rad, h, 7), mtnMat);
      base.position.y = h * 0.5 - 1;
      mtn.add(base);

      const cap = new THREE.Mesh(new THREE.ConeGeometry(rad * 0.42, h * 0.42, 7), capMat);
      cap.position.y = h * 0.79 - 1;
      mtn.add(cap);

      mtn.position.set(Math.cos(angle) * dist, 1.5, Math.sin(angle) * dist);
      mtn.rotation.y = Math.random() * Math.PI;
      this.scene.add(mtn);
    }

    // Surrounding Snow-Dusted 3D Pine Forest
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x4a2f1e, roughness: 0.95 });
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x114937, roughness: 0.85, flatShading: true });
    const frostMat = new THREE.MeshStandardMaterial({ color: 0xe6f2ff, roughness: 0.75, flatShading: true });

    const treePositions = [];
    for (let i = 0; i < 30; i++) {
      const angle = (i / 30) * Math.PI * 2 + (Math.random() - 0.5) * 0.18;
      const radius = 12.5 + Math.random() * 15;
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;
      // Keep camera front corridor & cabin clearing open
      if (z > 9 && Math.abs(x) < 6) continue;
      if (Math.hypot(x + 7.5, z + 2.5) < 4.5) continue;
      treePositions.push([x, z, 0.8 + Math.random() * 0.95]);
    }

    for (const [x, z, sc] of treePositions) {
      const g = new THREE.Group();
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.26, 1.2, 7), trunkMat);
      trunk.position.y = 0.6;
      trunk.castShadow = true;
      g.add(trunk);

      for (let t = 0; t < 3; t++) {
        const cone = new THREE.Mesh(
          new THREE.ConeGeometry(1.45 - t * 0.34, 1.9 - t * 0.22, 8),
          leafMat
        );
        cone.position.y = 1.6 + t * 1.05;
        cone.castShadow = true;
        cone.receiveShadow = true;
        g.add(cone);

        if (t === 2) {
          const snowTop = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.72, 8), frostMat);
          snowTop.position.y = 4.18;
          g.add(snowTop);
        }
      }

      const y = this._groundHeightAt(x, z);
      g.position.set(x, y - 0.08, z);
      g.scale.setScalar(sc);
      g.rotation.y = Math.random() * Math.PI * 2;
      this.scene.add(g);
    }

    // Cozy Glowing 3D Pathway Lamp Posts
    const lampSpots = [
      [-4.2, 3.6],
      [-2.8, 5.2],
      [3.8, 5.0]
    ];
    const postMat = new THREE.MeshStandardMaterial({ color: 0x262c3a, metalness: 0.5, roughness: 0.4 });
    const glassMat = new THREE.MeshBasicMaterial({ color: 0xffe49e });
    for (const [lx, lz] of lampSpots) {
      const lg = new THREE.Group();
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 2.2, 8), postMat);
      post.position.y = 1.1;
      post.castShadow = true;
      lg.add(post);

      const cap = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.25, 6), postMat);
      cap.position.y = 2.45;
      lg.add(cap);

      const bulb = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.13, 0.34, 6), glassMat);
      bulb.position.y = 2.2;
      lg.add(bulb);

      const halo = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: this.glowTex,
          color: 0xffc864,
          transparent: true,
          opacity: 0.72,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        })
      );
      halo.position.y = 2.2;
      halo.scale.set(2.0, 2.0, 1);
      lg.add(halo);

      lg.position.set(lx, this._groundHeightAt(lx, lz) - 0.05, lz);
      this.scene.add(lg);
    }
  }

  _buildChristmasTree() {
    this.treeGroup = new THREE.Group();
    this.scene.add(this.treeGroup);

    // Sturdy Trunk
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.42, 0.62, 1.6, 12),
      new THREE.MeshStandardMaterial({ color: 0x4f2e1d, roughness: 0.92 })
    );
    trunk.position.y = 0.8;
    trunk.castShadow = true;
    trunk.receiveShadow = true;
    this.treeGroup.add(trunk);

    // 6 Lush Layered Evergreen Bough Tiers
    const tiers = [
      { y: 2.05, r: 3.15, h: 2.25 },
      { y: 3.30, r: 2.65, h: 2.10 },
      { y: 4.45, r: 2.15, h: 1.95 },
      { y: 5.50, r: 1.65, h: 1.75 },
      { y: 6.45, r: 1.18, h: 1.55 },
      { y: 7.30, r: 0.72, h: 1.35 }
    ];

    const pineMat = new THREE.MeshStandardMaterial({
      color: 0x115840,
      roughness: 0.76,
      metalness: 0.05,
      flatShading: true
    });
    const snowTrimMat = new THREE.MeshStandardMaterial({
      color: 0xeaf5ff,
      roughness: 0.7,
      metalness: 0.05
    });

    tiers.forEach((tier, idx) => {
      const geo = new THREE.ConeGeometry(tier.r, tier.h, 14, 2);
      // Slight organic waviness on lower edge vertices for scalloped pine boughs
      const p = geo.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const vx = p.getX(i);
        const vy = p.getY(i);
        const vz = p.getZ(i);
        if (vy < -tier.h * 0.25) {
          const ang = Math.atan2(vz, vx);
          const wave = 1 + Math.sin(ang * 7 + idx) * 0.07;
          p.setX(i, vx * wave);
          p.setZ(i, vz * wave);
          p.setY(i, vy + Math.cos(ang * 7 + idx) * 0.09);
        }
      }
      geo.computeVertexNormals();

      const mesh = new THREE.Mesh(geo, pineMat);
      mesh.position.y = tier.y;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.userData = { interactive: 'tree' };
      this.treeGroup.add(mesh);
      this.treeFoliageMeshes.push(mesh);

      // Subtle snow-frosted ring accent
      const rim = new THREE.Mesh(
        new THREE.TorusGeometry(tier.r * 0.92, 0.055, 6, 22),
        snowTrimMat
      );
      rim.rotation.x = Math.PI / 2;
      rim.position.y = tier.y - tier.h * 0.48;
      this.treeGroup.add(rim);
    });

    // Spiral Glowing 3D Fairy Lights (92 bulbs!)
    const bulbGeo = new THREE.SphereGeometry(0.085, 8, 8);
    const totalBulbs = 92;
    const palette = this.lightPalettes[this.state.lightMode];
    for (let i = 0; i < totalBulbs; i++) {
      const t = i / (totalBulbs - 1); // 0 bottom -> 1 top
      const turns = 6.5;
      const angle = t * Math.PI * 2 * turns;
      const y = 1.15 + t * 6.55;
      const radius = 3.08 * (1 - t * 0.85) + 0.08;

      const colHex = palette[i % palette.length];
      const mat = new THREE.MeshBasicMaterial({ color: colHex });
      const bulb = new THREE.Mesh(bulbGeo, mat);
      bulb.position.set(Math.cos(angle) * radius, y, Math.sin(angle) * radius);

      const halo = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: this.glowTex,
          color: colHex,
          transparent: true,
          opacity: 0.75,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        })
      );
      halo.scale.set(0.68, 0.68, 1);
      bulb.add(halo);

      this.treeGroup.add(bulb);
      this.treeLights.push({ mesh: bulb, mat, halo, idx: i, t, phase: Math.random() * Math.PI * 2 });
    }

    // 3D Extruded Star Topper
    const starShape = new THREE.Shape();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? 0.56 : 0.25;
      const ang = (i * Math.PI) / 5 - Math.PI / 2;
      const sx = Math.cos(ang) * r;
      const sy = Math.sin(ang) * r;
      if (i === 0) starShape.moveTo(sx, sy);
      else starShape.lineTo(sx, sy);
    }
    starShape.closePath();

    const starGeo = new THREE.ExtrudeGeometry(starShape, {
      depth: 0.14,
      bevelEnabled: true,
      bevelThickness: 0.05,
      bevelSize: 0.04,
      bevelSegments: 2
    });
    starGeo.center();

    this.starMesh = new THREE.Mesh(
      starGeo,
      new THREE.MeshStandardMaterial({
        color: 0xffe680,
        emissive: 0xffb703,
        emissiveIntensity: 1.5,
        metalness: 0.6,
        roughness: 0.2
      })
    );
    this.starMesh.position.set(0, 8.28, 0);
    this.starMesh.userData = { interactive: 'star' };
    this.treeGroup.add(this.starMesh);

    this.starHalo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: this.glowTex,
        color: 0xffd166,
        transparent: true,
        opacity: 0.82,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    this.starHalo.scale.set(2.9, 2.9, 1);
    this.starMesh.add(this.starHalo);

    // Container for user-hung 3D ornaments
    this.ornamentGroup = new THREE.Group();
    this.treeGroup.add(this.ornamentGroup);
  }

  _buildCabin() {
    this.cabinGroup = new THREE.Group();
    const cx = -7.4;
    const cz = -2.5;
    const cy = this._groundHeightAt(cx, cz);
    this.cabinGroup.position.set(cx, cy - 0.08, cz);
    this.cabinGroup.rotation.y = 0.52;

    const wallMat = new THREE.MeshStandardMaterial({ color: 0x5c3a29, roughness: 0.88 });
    const roofMat = new THREE.MeshStandardMaterial({ color: 0x2d1e19, roughness: 0.85 });
    const snowRoofMat = new THREE.MeshStandardMaterial({ color: 0xf0f7ff, roughness: 0.72 });

    // Main Cabin Box
    const body = new THREE.Mesh(new THREE.BoxGeometry(4.4, 2.7, 3.6), wallMat);
    body.position.y = 1.35;
    body.castShadow = true;
    body.receiveShadow = true;
    body.userData = { interactive: 'cabin' };
    this.cabinGroup.add(body);

    // Pitched Roof (4-sided prism / cone rotated 45deg, scaled cleanly)
    const roofGeo = new THREE.ConeGeometry(3.75, 2.1, 4);
    roofGeo.rotateY(Math.PI / 4);
    const roof = new THREE.Mesh(roofGeo, roofMat);
    roof.scale.set(1.12, 1, 0.94);
    roof.position.y = 3.65;
    roof.castShadow = true;
    roof.userData = { interactive: 'cabin' };
    this.cabinGroup.add(roof);

    // Thick Snow Layer on Roof
    const snowRoof = new THREE.Mesh(roofGeo, snowRoofMat);
    snowRoof.scale.set(1.15, 0.96, 0.97);
    snowRoof.position.y = 3.80;
    snowRoof.receiveShadow = true;
    snowRoof.userData = { interactive: 'cabin' };
    this.cabinGroup.add(snowRoof);

    // Stone Chimney
    const chimney = new THREE.Mesh(
      new THREE.BoxGeometry(0.68, 1.85, 0.68),
      new THREE.MeshStandardMaterial({ color: 0x5d4c48, roughness: 0.95 })
    );
    chimney.position.set(1.25, 3.85, -0.5);
    chimney.castShadow = true;
    chimney.userData = { interactive: 'cabin' };
    this.cabinGroup.add(chimney);
    this.chimneyTopLocal = new THREE.Vector3(1.25, 4.85, -0.5);

    // Wooden Door + Christmas Wreath
    const door = new THREE.Mesh(
      new THREE.BoxGeometry(0.95, 1.7, 0.14),
      new THREE.MeshStandardMaterial({ color: 0x7a4830, roughness: 0.85 })
    );
    door.position.set(0, 0.85, 1.82);
    door.userData = { interactive: 'cabin' };
    this.cabinGroup.add(door);

    const wreath = new THREE.Mesh(
      new THREE.TorusGeometry(0.24, 0.07, 8, 16),
      new THREE.MeshStandardMaterial({ color: 0x1f8a65, roughness: 0.7 })
    );
    wreath.position.set(0, 1.25, 1.92);
    this.cabinGroup.add(wreath);

    const bow = new THREE.Mesh(
      new THREE.SphereGeometry(0.08, 8, 8),
      new THREE.MeshStandardMaterial({ color: 0xe63946, roughness: 0.4 })
    );
    bow.position.set(0, 1.03, 1.96);
    this.cabinGroup.add(bow);

    // Glowing Windows: Left = Warm Fireplace, Right = Cyan VibeCode Monitor!
    this.warmWinMat = new THREE.MeshStandardMaterial({
      color: 0xffd166,
      emissive: 0xffa822,
      emissiveIntensity: 1.9
    });
    this.codeWinMat = new THREE.MeshStandardMaterial({
      color: 0x70ecff,
      emissive: 0x3ad5ff,
      emissiveIntensity: 1.7
    });

    const winLeft = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.86, 0.12), this.warmWinMat);
    winLeft.position.set(-1.32, 1.5, 1.82);
    winLeft.userData = { interactive: 'cabin' };
    this.cabinGroup.add(winLeft);

    const winRight = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.86, 0.12), this.codeWinMat);
    winRight.position.set(1.32, 1.5, 1.82);
    winRight.userData = { interactive: 'cabin' };
    this.cabinGroup.add(winRight);

    // Side window
    const winSide = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.86, 1.05), this.warmWinMat);
    winSide.position.set(2.22, 1.5, 0);
    winSide.userData = { interactive: 'cabin' };
    this.cabinGroup.add(winSide);

    // Warm light spilling out of cabin onto snow
    this.cabinLight = new THREE.PointLight(0xffb547, 3.6, 12, 1.6);
    this.cabinLight.position.set(0.2, 1.8, 3.2);
    this.cabinGroup.add(this.cabinLight);

    this.scene.add(this.cabinGroup);
  }

  _buildSnowman() {
    this.snowmanGroup = new THREE.Group();
    const sx = 5.6;
    const sz = 2.2;
    this.snowmanBaseY = this._groundHeightAt(sx, sz) - 0.04;
    this.snowmanGroup.position.set(sx, this.snowmanBaseY, sz);
    this.snowmanGroup.rotation.y = -0.45;

    const snowMat = new THREE.MeshStandardMaterial({ color: 0xf4f9ff, roughness: 0.65 });
    const coalMat = new THREE.MeshStandardMaterial({ color: 0x1b2333, roughness: 0.8 });

    // 3 Snowballs
    const b1 = new THREE.Mesh(new THREE.SphereGeometry(0.92, 20, 16), snowMat);
    b1.position.y = 0.82;
    b1.castShadow = true;
    b1.receiveShadow = true;
    b1.userData = { interactive: 'snowman' };
    this.snowmanGroup.add(b1);

    const b2 = new THREE.Mesh(new THREE.SphereGeometry(0.68, 18, 14), snowMat);
    b2.position.y = 2.02;
    b2.castShadow = true;
    b2.userData = { interactive: 'snowman' };
    this.snowmanGroup.add(b2);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.48, 18, 14), snowMat);
    head.position.y = 2.95;
    head.castShadow = true;
    head.userData = { interactive: 'snowman' };
    this.snowmanGroup.add(head);

    // Coal buttons & eyes
    [1.75, 2.02, 2.28].forEach((by) => {
      const btn = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 8), coalMat);
      btn.position.set(0, by, 0.66);
      this.snowmanGroup.add(btn);
    });
    [-0.16, 0.16].forEach((ex) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), coalMat);
      eye.position.set(ex, 3.04, 0.44);
      this.snowmanGroup.add(eye);
    });

    // Blush cheeks
    this.blushMat = new THREE.MeshBasicMaterial({ color: 0xff6b8b, transparent: true, opacity: 0 });
    [-0.26, 0.26].forEach((bx) => {
      const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), this.blushMat);
      cheek.position.set(bx, 2.92, 0.41);
      this.snowmanGroup.add(cheek);
    });

    // Carrot Nose
    const nose = new THREE.Mesh(
      new THREE.ConeGeometry(0.08, 0.46, 10),
      new THREE.MeshStandardMaterial({ color: 0xff7b00, roughness: 0.6 })
    );
    nose.rotation.x = Math.PI / 2;
    nose.position.set(0, 2.94, 0.65);
    this.snowmanGroup.add(nose);

    // Scarf (color cycles on click!)
    this.scarfMat = new THREE.MeshStandardMaterial({
      color: this.snowmanState.scarfColors[0],
      roughness: 0.75
    });
    const scarfRing = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.11, 8, 20), this.scarfMat);
    scarfRing.rotation.x = Math.PI / 2;
    scarfRing.position.y = 2.55;
    this.snowmanGroup.add(scarfRing);

    const scarfTail = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.65, 0.1), this.scarfMat);
    scarfTail.position.set(0.32, 2.25, 0.36);
    scarfTail.rotation.z = 0.2;
    this.snowmanGroup.add(scarfTail);

    // Twig Arms
    const armMat = new THREE.MeshStandardMaterial({ color: 0x5c3c28, roughness: 0.9 });
    const armL = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 1.15, 6), armMat);
    armL.position.set(-0.92, 2.22, 0);
    armL.rotation.z = 1.1;
    this.snowmanGroup.add(armL);

    const armR = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 1.15, 6), armMat);
    armR.position.set(0.92, 2.22, 0);
    armR.rotation.z = -1.1;
    this.snowmanGroup.add(armR);

    // Top Hat (pivots on click!)
    this.snowmanHat = new THREE.Group();
    this.snowmanHat.position.set(0, 3.38, 0);
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.56, 0.08, 16), coalMat);
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.37, 0.62, 16), coalMat);
    crown.position.y = 0.34;
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.375, 0.375, 0.12, 16), this.scarfMat);
    band.position.y = 0.12;
    this.snowmanHat.add(brim, crown, band);
    this.snowmanHat.traverse((o) => { if (o.isMesh) o.userData = { interactive: 'snowman' }; });
    this.snowmanGroup.add(this.snowmanHat);

    this.scene.add(this.snowmanGroup);
  }

  _buildGifts() {
    const specs = [
      { angle: -2.2, dist: 2.35, size: [0.85, 0.72, 0.85], color: 0xe63946, ribbon: 0xffd166 },
      { angle: -1.1, dist: 2.6, size: [1.0, 0.82, 0.95], color: 0x2a9d8f, ribbon: 0xfff1d0 },
      { angle: 0.15, dist: 2.45, size: [0.9, 0.68, 0.88], color: 0x8338ec, ribbon: 0xffbe0b },
      { angle: 1.15, dist: 2.55, size: [0.95, 0.86, 0.95], color: 0x3a86ff, ribbon: 0xff5d73 },
      { angle: 2.25, dist: 2.3, size: [0.78, 0.66, 0.78], color: 0xff9f1c, ribbon: 0xffffff },
      { angle: 3.1, dist: 2.5, size: [0.88, 0.75, 0.88], color: 0xff4d6d, ribbon: 0x5ef2c0 }
    ];

    specs.forEach((sp, idx) => {
      const gx = Math.cos(sp.angle) * sp.dist;
      const gz = Math.sin(sp.angle) * sp.dist;
      const gy = this._groundHeightAt(gx, gz);
      const [w, h, d] = sp.size;

      const group = new THREE.Group();
      group.position.set(gx, gy, gz);
      group.rotation.y = sp.angle + 0.4;

      const boxMat = new THREE.MeshStandardMaterial({ color: sp.color, roughness: 0.42, metalness: 0.12 });
      const ribMat = new THREE.MeshStandardMaterial({ color: sp.ribbon, roughness: 0.35, metalness: 0.3 });

      const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), boxMat);
      body.position.y = h * 0.5;
      body.castShadow = true;
      body.receiveShadow = true;
      group.add(body);

      const rib1 = new THREE.Mesh(new THREE.BoxGeometry(w + 0.03, h + 0.02, 0.15), ribMat);
      rib1.position.y = h * 0.5;
      const rib2 = new THREE.Mesh(new THREE.BoxGeometry(0.15, h + 0.02, d + 0.03), ribMat);
      rib2.position.y = h * 0.5;
      group.add(rib1, rib2);

      // Hinged Lid Group
      const lidGroup = new THREE.Group();
      lidGroup.position.set(0, h, -d * 0.5);

      const lid = new THREE.Mesh(new THREE.BoxGeometry(w + 0.1, 0.16, d + 0.1), boxMat);
      lid.position.set(0, 0.08, d * 0.5);
      lid.castShadow = true;
      lidGroup.add(lid);

      const bow1 = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.045, 6, 12), ribMat);
      bow1.position.set(-0.12, 0.24, d * 0.5);
      bow1.rotation.y = 0.4;
      const bow2 = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.045, 6, 12), ribMat);
      bow2.position.set(0.12, 0.24, d * 0.5);
      bow2.rotation.y = -0.4;
      lidGroup.add(bow1, bow2);

      group.add(lidGroup);
      group.traverse((o) => { if (o.isMesh) o.userData = { interactive: 'gift', giftIndex: idx }; });

      this.scene.add(group);
      this.gifts.push({ group, lidGroup, baseY: gy, opened: false, bounce: 0, lidAngle: 0 });
    });
  }

  _buildSantaSleigh() {
    this.santaGroup = new THREE.Group();
    this.santaGroup.visible = false;

    const redMat = new THREE.MeshStandardMaterial({ color: 0xd62828, roughness: 0.4, emissive: 0x3b0707 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xffd166, metalness: 0.7, roughness: 0.25, emissive: 0x453000 });
    const deerMat = new THREE.MeshStandardMaterial({ color: 0x6b442a, roughness: 0.8 });

    // Sleigh body + runners
    const sleighBody = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.75, 0.95), redMat);
    const runnerL = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.08, 0.08), goldMat);
    runnerL.position.set(0.1, -0.5, 0.46);
    const runnerR = runnerL.clone();
    runnerR.position.z = -0.46;
    const sack = new THREE.Mesh(new THREE.SphereGeometry(0.45, 10, 10), new THREE.MeshStandardMaterial({ color: 0xc97b36 }));
    sack.position.set(-0.35, 0.55, 0);
    const santaHead = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 10), new THREE.MeshStandardMaterial({ color: 0xffd6ba }));
    santaHead.position.set(0.32, 0.65, 0);
    const santaHat = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.5, 10), redMat);
    santaHat.position.set(0.26, 1.0, 0);
    santaHat.rotation.z = 0.25;

    this.santaGroup.add(sleighBody, runnerL, runnerR, sack, santaHead, santaHat);

    // 3 Reindeer in front (+X forward)
    this.reindeerList = [];
    [2.5, 4.1, 5.7].forEach((dx, idx) => {
      const deer = new THREE.Group();
      deer.position.set(dx, 0.1, 0);
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.4, 0.36), deerMat);
      const head = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.3, 0.28), deerMat);
      head.position.set(0.48, 0.32, 0);
      deer.add(body, head);

      // Rudolph's glowing red nose on lead reindeer!
      if (idx === 2) {
        const nose = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), new THREE.MeshBasicMaterial({ color: 0xff1e42 }));
        nose.position.set(0.7, 0.34, 0);
        const noseHalo = new THREE.Sprite(
          new THREE.SpriteMaterial({
            map: this.glowTex,
            color: 0xff2a55,
            transparent: true,
            opacity: 0.9,
            blending: THREE.AdditiveBlending,
            depthWrite: false
          })
        );
        noseHalo.scale.set(1.2, 1.2, 1);
        nose.add(noseHalo);
        deer.add(nose);
      }
      this.santaGroup.add(deer);
      this.reindeerList.push(deer);
    });

    const sleighGlow = new THREE.PointLight(0xffd166, 3.0, 14);
    this.santaGroup.add(sleighGlow);
    this.scene.add(this.santaGroup);
  }

  _buildSnowSystem() {
    this.maxSnow = 2200;
    const positions = new Float32Array(this.maxSnow * 3);
    this.snowMeta = [];
    for (let i = 0; i < this.maxSnow; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 60;
      positions[i * 3 + 1] = Math.random() * 28;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 60;
      this.snowMeta.push({
        speed: 0.75 + Math.random() * 1.45,
        phase: Math.random() * Math.PI * 2,
        amp: 0.25 + Math.random() * 0.55
      });
    }
    this.snowGeo = new THREE.BufferGeometry();
    this.snowGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    this.snowMat = new THREE.PointsMaterial({
      size: 0.34,
      map: this.snowTex,
      color: 0xffffff,
      transparent: true,
      opacity: 0.88,
      depthWrite: false
    });
    this.snowPoints = new THREE.Points(this.snowGeo, this.snowMat);
    this._syncSnowCount();
    this.scene.add(this.snowPoints);
  }

  _syncSnowCount() {
    const drawCount = Math.floor((this.state.snowIntensity / 100) * this.maxSnow);
    this.snowGeo.setDrawRange(0, drawCount);
  }

  _createOrnamentMesh(type, colorHex) {
    const group = new THREE.Group();
    if (type === 'code') {
      const sprite = new THREE.Sprite(
        new THREE.SpriteMaterial({ map: this.codeBadgeTex, transparent: true })
      );
      sprite.scale.set(0.68, 0.45, 1);
      group.add(sprite);
    } else if (type === 'gold') {
      const crystal = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.22, 0),
        new THREE.MeshStandardMaterial({
          color: 0xffd166,
          emissive: 0xaa6c00,
          emissiveIntensity: 0.55,
          metalness: 0.85,
          roughness: 0.15
        })
      );
      group.add(crystal);
    } else if (type === 'candy') {
      const stick = new THREE.Mesh(
        new THREE.CylinderGeometry(0.055, 0.055, 0.42, 8),
        new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3 })
      );
      const stripe = new THREE.Mesh(
        new THREE.TorusGeometry(0.058, 0.02, 6, 12),
        new THREE.MeshStandardMaterial({ color: 0xff3355, roughness: 0.3 })
      );
      stripe.rotation.x = Math.PI / 2;
      const hook = new THREE.Mesh(
        new THREE.TorusGeometry(0.11, 0.05, 8, 12, Math.PI),
        new THREE.MeshStandardMaterial({ color: 0xff3355, roughness: 0.3 })
      );
      hook.position.set(0.11, 0.21, 0);
      group.add(stick, stripe, hook);
      group.rotation.z = 0.25;
    } else if (type === 'bell') {
      const bellMat = new THREE.MeshStandardMaterial({
        color: 0xffd166,
        metalness: 0.78,
        roughness: 0.22,
        emissive: 0x5c3800
      });
      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.3, 12), bellMat);
      const clapper = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), bellMat);
      clapper.position.y = -0.15;
      group.add(cone, clapper);
    } else {
      const ball = new THREE.Mesh(
        new THREE.SphereGeometry(0.2, 16, 14),
        new THREE.MeshStandardMaterial({
          color: colorHex,
          metalness: 0.65,
          roughness: 0.18,
          emissive: colorHex,
          emissiveIntensity: 0.22
        })
      );
      const cap = new THREE.Mesh(
        new THREE.CylinderGeometry(0.06, 0.07, 0.08, 8),
        new THREE.MeshStandardMaterial({ color: 0xffd166, metalness: 0.8, roughness: 0.2 })
      );
      cap.position.y = 0.2;
      group.add(ball, cap);
    }
    return group;
  }

  _pickOrnamentColor() {
    const colors = [0xff4d6d, 0xffd166, 0x5ef2c0, 0x58d5ff, 0xff9f1c, 0xc77dff, 0xffffff];
    return colors[Math.floor(Math.random() * colors.length)];
  }

  _addOrnamentAt(worldPos, type = this.state.selectedOrnament, instant = false) {
    const color = type === 'gold' ? 0xffd166 : type === 'code' ? 0x5ef2c0 : this._pickOrnamentColor();
    const mesh = this._createOrnamentMesh(type, color);
    mesh.position.copy(worldPos);
    mesh.scale.setScalar(instant ? 1 : 0.01);
    this.ornamentGroup.add(mesh);
    this.ornaments.push({ mesh, pop: instant ? 1 : 0.01, phase: Math.random() * Math.PI * 2 });
  }

  _populateStarterOrnaments() {
    const types = ['bauble', 'gold', 'code', 'candy', 'bell'];
    for (let i = 0; i < 18; i++) {
      const t = 0.12 + (i / 18) * 0.78;
      const angle = i * 2.39996; // golden angle around 360° tree!
      const y = 1.3 + t * 6.2;
      const r = 3.05 * (1 - t * 0.86) + 0.06;
      const pos = new THREE.Vector3(Math.cos(angle) * r, y, Math.sin(angle) * r);
      this._addOrnamentAt(pos, types[i % types.length], true);
    }
  }

  // ===== Public Interactive API (Shared by UI + VibeCode REPL) =====

  setPreset(name) {
    const p = this.presets[name];
    if (!p) return false;
    this.state.preset = name;
    this.state.lightMode = p.lightMode;
    this.state.snowIntensity = p.snow;
    this.state.wind = p.wind;
    this._syncSnowCount();
    return true;
  }

  setLightMode(mode) {
    if (!this.lightPalettes[mode]) return false;
    this.state.lightMode = mode;
    return true;
  }

  setSnow(val) {
    this.state.snowIntensity = Math.max(0, Math.min(100, Number(val) || 0));
    this._syncSnowCount();
  }

  setWind(val) {
    this.state.wind = Math.max(-80, Math.min(80, Number(val) || 0));
  }

  setAurora(enabled) {
    this.state.auroraEnabled = Boolean(enabled);
  }

  setAutoRotate(enabled) {
    this.state.autoRotate = Boolean(enabled);
    this.controls.autoRotate = this.state.autoRotate;
    return this.state.autoRotate;
  }

  setCameraView(name) {
    const view = this.cameraViews[name];
    if (!view) return false;
    this.cameraAnim = {
      startPos: this.camera.position.clone(),
      endPos: view.pos.clone(),
      startTarget: this.controls.target.clone(),
      endTarget: view.target.clone(),
      t: 0
    };
    return true;
  }

  setOrnamentTool(type) {
    if (type === 'clear') {
      while (this.ornamentGroup.children.length > 0) {
        this.ornamentGroup.remove(this.ornamentGroup.children[0]);
      }
      this.ornaments = [];
      this.audio.playSwitch();
      this._notify('🧹 已清空 3D 圣诞树挂件，旋转视角自由挂上新装饰吧！');
      return;
    }
    this.state.selectedOrnament = type;
  }

  addRandomOrnaments(count = 6) {
    const types = ['bauble', 'gold', 'code', 'candy', 'bell'];
    const n = Math.max(1, Math.min(30, count));
    for (let i = 0; i < n; i++) {
      const t = 0.08 + Math.random() * 0.82;
      const angle = Math.random() * Math.PI * 2;
      const y = 1.25 + t * 6.3;
      const r = 3.08 * (1 - t * 0.86) + 0.06;
      const pos = new THREE.Vector3(Math.cos(angle) * r, y, Math.sin(angle) * r);
      this._addOrnamentAt(pos, types[Math.floor(Math.random() * types.length)], false);
    }
    this.audio.playOrnament();
  }

  triggerSanta() {
    this.santaState.active = true;
    this.santaState.progress = 0;
    this.santaGroup.visible = true;
    this.audio.playSleigh();
    this._notify('🛷 Ho Ho Ho! 3D 圣诞老人驯鹿雪橇正掠过雪夜上空！');
  }

  launchFirework(originVec, count = 1) {
    const palette = this.lightPalettes[this.state.lightMode] || this.lightPalettes.warm;
    for (let k = 0; k < count; k++) {
      setTimeout(() => {
        const origin = originVec && count === 1
          ? originVec.clone()
          : new THREE.Vector3(
              (Math.random() - 0.5) * 18,
              10.5 + Math.random() * 6.5,
              -4 - Math.random() * 12
            );

        const num = 72;
        const pos = new Float32Array(num * 3);
        const col = new Float32Array(num * 3);
        const vels = [];
        const c1 = new THREE.Color(palette[Math.floor(Math.random() * palette.length)]);
        const c2 = new THREE.Color(palette[Math.floor(Math.random() * palette.length)]);

        for (let i = 0; i < num; i++) {
          pos[i * 3] = origin.x;
          pos[i * 3 + 1] = origin.y;
          pos[i * 3 + 2] = origin.z;

          const u = Math.random();
          const v = Math.random();
          const theta = u * 2 * Math.PI;
          const phi = Math.acos(2 * v - 1);
          const speed = 3.5 + Math.random() * 5.2;
          vels.push(new THREE.Vector3(
            Math.sin(phi) * Math.cos(theta) * speed,
            Math.cos(phi) * speed,
            Math.sin(phi) * Math.sin(theta) * speed
          ));

          const c = i % 2 === 0 ? c1 : c2;
          col[i * 3] = c.r;
          col[i * 3 + 1] = c.g;
          col[i * 3 + 2] = c.b;
        }

        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
        geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
        const mat = new THREE.PointsMaterial({
          size: 0.55,
          map: this.glowTex,
          vertexColors: true,
          transparent: true,
          opacity: 1,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        });
        const points = new THREE.Points(geo, mat);
        this.scene.add(points);
        this.fireworks.push({ points, geo, mat, vels, life: 1 });
        this.audio.playFirework();
      }, k * 240);
    }
  }

  launchWishLantern(text) {
    const clean = (text || 'Merry Christmas 3D ✨').trim().slice(0, 28);
    const group = new THREE.Group();

    const body = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.2, 0.54, 10),
      new THREE.MeshBasicMaterial({ color: 0xffc864 })
    );
    group.add(body);

    const halo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: this.glowTex,
        color: 0xffa834,
        transparent: true,
        opacity: 0.78,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    halo.scale.set(1.9, 1.9, 1);
    group.add(halo);

    // Floating crisp Canvas label sprite above lantern
    const lc = document.createElement('canvas');
    lc.width = 512;
    lc.height = 96;
    const lg = lc.getContext('2d');
    lg.font = 'bold 34px "PingFang SC", "Microsoft YaHei", sans-serif';
    lg.textAlign = 'center';
    lg.textBaseline = 'middle';
    lg.shadowColor = 'rgba(0, 0, 0, 0.85)';
    lg.shadowBlur = 12;
    lg.fillStyle = '#fff5d6';
    lg.fillText(clean, 256, 48);
    const labelTex = new THREE.CanvasTexture(lc);
    labelTex.colorSpace = THREE.SRGBColorSpace;
    const labelSprite = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: labelTex, transparent: true, depthWrite: false })
    );
    labelSprite.scale.set(4.2, 0.8, 1);
    labelSprite.position.y = 0.68;
    group.add(labelSprite);

    const angle = Math.random() * Math.PI * 2;
    const dist = 3.2 + Math.random() * 3.5;
    group.position.set(Math.cos(angle) * dist, 1.2, Math.sin(angle) * dist);
    this.scene.add(group);

    this.lanterns.push({
      group,
      vy: 1.0 + Math.random() * 0.45,
      phase: Math.random() * Math.PI * 2,
      life: 0
    });
    this.audio.playLantern();
    this._notify(`🏮 3D 许愿天灯「${clean}」已缓缓升向星空`);
  }

  triggerStarMagic() {
    this.starPulse = 1;
    // 3D expanding golden shockwave torus ring
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xffe484,
      transparent: true,
      opacity: 0.95,
      blending: THREE.AdditiveBlending
    });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.08, 10, 48), ringMat);
    ring.position.set(0, 8.28, 0);
    ring.rotation.x = Math.PI / 2;
    this.scene.add(ring);
    this.magicRings.push({ mesh: ring, mat: ringMat, scale: 1, life: 1 });

    this.audio.playStarMagic();
    this.launchFirework(undefined, 5);
    this._notify('⭐ 3D 圣诞星河魔法已点亮！祝你圣诞快乐！');
  }

  _spawnSparkles3D(origin, count = 18) {
    const palette = this.lightPalettes[this.state.lightMode] || this.lightPalettes.warm;
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const vels = [];
    for (let i = 0; i < count; i++) {
      pos[i * 3] = origin.x;
      pos[i * 3 + 1] = origin.y;
      pos[i * 3 + 2] = origin.z;
      vels.push(new THREE.Vector3(
        (Math.random() - 0.5) * 3.8,
        1.2 + Math.random() * 3.2,
        (Math.random() - 0.5) * 3.8
      ));
      const c = new THREE.Color(palette[Math.floor(Math.random() * palette.length)]);
      col[i * 3] = c.r;
      col[i * 3 + 1] = c.g;
      col[i * 3 + 2] = c.b;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const mat = new THREE.PointsMaterial({
      size: 0.35,
      map: this.glowTex,
      vertexColors: true,
      transparent: true,
      opacity: 1,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const points = new THREE.Points(geo, mat);
    this.scene.add(points);
    this.sparkles.push({ points, geo, mat, vels, life: 1 });
  }

  _notify(msg) {
    if (this.callbacks.onToast) this.callbacks.onToast(msg);
  }

  _emitAction(codeStr) {
    if (this.callbacks.onAction) this.callbacks.onAction(codeStr);
  }

  // ===== Pointer Raycasting (Distinguishes Orbit Drag vs Click) =====

  _bindEvents() {
    window.addEventListener('resize', () => {
      this.camera.aspect = window.innerWidth / window.innerHeight;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(window.innerWidth, window.innerHeight);
    });

    this.canvas.addEventListener('pointerdown', (e) => {
      this.pointerDownPos = { x: e.clientX, y: e.clientY };
      this.cameraAnim = null; // user manual control overrides transition
    });

    this.canvas.addEventListener('pointerup', (e) => {
      const dist = Math.hypot(e.clientX - this.pointerDownPos.x, e.clientY - this.pointerDownPos.y);
      if (dist > 6) return; // Was an orbit/pan drag, not a click
      this._handleClick(e.clientX, e.clientY);
    });
  }

  _handleClick(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    this.pointerNDC.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    this.pointerNDC.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.pointerNDC, this.camera);

    // Collect interactive targets
    const targets = [
      this.starMesh,
      this.moonMesh,
      ...this.treeFoliageMeshes,
      this.cabinGroup,
      this.snowmanGroup,
      ...this.gifts.map((g) => g.group)
    ];

    const hits = this.raycaster.intersectObjects(targets, true);
    if (hits.length > 0) {
      const hit = hits[0];
      const kind = hit.object.userData.interactive;

      if (kind === 'star') {
        this.triggerStarMagic();
        this._emitAction('tree.starMagic()');
        return;
      }
      if (kind === 'moon') {
        this.triggerSanta();
        this._emitAction('santa()');
        return;
      }
      if (kind === 'gift') {
        const idx = hit.object.userData.giftIndex;
        const g = this.gifts[idx];
        g.opened = !g.opened;
        g.bounce = 1;
        this._spawnSparkles3D(g.group.position.clone().add(new THREE.Vector3(0, 0.9, 0)), 22);
        this.audio.playGiftOpen();
        const msg = this.fortunes[Math.floor(Math.random() * this.fortunes.length)];
        this._notify(msg);
        this._emitAction(`gifts[${idx}].open()`);
        return;
      }
      if (kind === 'snowman') {
        this.snowmanState.bounce = 1;
        this.snowmanState.hatTilt = 1;
        this.snowmanState.blush = 1;
        this.snowmanState.scarfIndex = (this.snowmanState.scarfIndex + 1) % this.snowmanState.scarfColors.length;
        this.scarfMat.color.setHex(this.snowmanState.scarfColors[this.snowmanState.scarfIndex]);
        this._spawnSparkles3D(this.snowmanGroup.position.clone().add(new THREE.Vector3(0, 3.2, 0)), 16);
        this.audio.playSnowman();
        this._notify('⛄ 3D 雪人开心地跳起来并换了新围巾！');
        this._emitAction('snowman.cheer()');
        return;
      }
      if (kind === 'cabin') {
        this.state.cabinLights = !this.state.cabinLights;
        this.audio.playSwitch();
        this._notify(this.state.cabinLights ? '🏠 3D 木屋壁炉与屏幕灯光已点亮' : '🏠 3D 木屋已熄灯');
        this._emitAction(`cabin.lights(${this.state.cabinLights})`);
        return;
      }
      if (kind === 'tree') {
        // Place 3D ornament slightly outward along surface normal!
        const placePos = hit.point.clone();
        const radial = new THREE.Vector3(placePos.x, 0, placePos.z).normalize();
        placePos.addScaledVector(radial, 0.12);
        this._addOrnamentAt(placePos, this.state.selectedOrnament, false);
        this._spawnSparkles3D(placePos, 12);
        this.audio.playOrnament();
        this._emitAction(`tree.hang("${this.state.selectedOrnament}")`);
        return;
      }
    }

    // Clicked open sky -> launch a 3D firework along the clicked ray!
    const ray = this.raycaster.ray;
    if (ray.direction.y > -0.05) {
      const targetPos = ray.origin.clone().addScaledVector(ray.direction, 22);
      targetPos.y = Math.max(8, Math.min(20, targetPos.y));
      this.launchFirework(targetPos, 1);
    }
  }

  // ===== Main Animation Loop =====

  _animate() {
    requestAnimationFrame(() => this._animate());
    const dt = Math.min(0.05, this.clock.getDelta());
    this.time += dt;

    this._updateEnvironment(dt);
    this._updateTreeAndProps(dt);
    this._updateParticles(dt);
    this._updateCamera(dt);

    this.controls.update();
    this.renderer.render(this.scene, this.camera);
  }

  _updateEnvironment(dt) {
    const p = this.presets[this.state.preset];
    const lerpRate = Math.min(1, dt * 2.5);

    this.skyUniforms.uTop.value.lerp(p.skyTop, lerpRate);
    this.skyUniforms.uMid.value.lerp(p.skyMid, lerpRate);
    this.skyUniforms.uBot.value.lerp(p.skyBot, lerpRate);
    this.scene.fog.color.lerp(p.fogColor, lerpRate);
    this.scene.fog.density += (p.fogDensity - this.scene.fog.density) * lerpRate;
    this.hemiLight.color.lerp(p.hemiSky, lerpRate);
    this.hemiLight.groundColor.lerp(p.hemiGround, lerpRate);

    this.auroraUniforms.uTime.value = this.time;
    this.auroraUniforms.uColorA.value.lerp(p.auroraA, lerpRate);
    this.auroraUniforms.uColorB.value.lerp(p.auroraB, lerpRate);
    const targetAurOp = this.state.auroraEnabled ? p.auroraOpacity : 0;
    this.auroraUniforms.uOpacity.value += (targetAurOp - this.auroraUniforms.uOpacity.value) * lerpRate;

    this.starField.rotation.y = this.time * 0.008;
  }

  _updateTreeAndProps(dt) {
    // Gentle tree sway in wind
    const swayAmt = (this.state.wind / 80) * 0.045;
    this.treeGroup.rotation.z = Math.sin(this.time * 1.4) * swayAmt;

    // Animated 3D Fairy Lights
    const palette = this.lightPalettes[this.state.lightMode] || this.lightPalettes.warm;
    for (const lt of this.treeLights) {
      const hex = palette[lt.idx % palette.length];
      lt.mat.color.setHex(hex);
      lt.halo.material.color.setHex(hex);

      let pulse;
      if (this.state.lightMode === 'neon') {
        pulse = 0.4 + 0.6 * Math.sin(this.time * 6.5 - lt.t * 14);
      } else if (this.state.lightMode === 'aurora') {
        pulse = 0.45 + 0.55 * Math.sin(this.time * 3.4 + lt.t * 9 + lt.phase);
      } else {
        pulse = 0.45 + 0.55 * Math.sin(this.time * 2.8 + lt.phase);
      }
      if (this.starPulse > 0) pulse = Math.min(1, pulse + this.starPulse * 0.6);

      lt.halo.material.opacity = 0.25 + pulse * 0.68;
      const sc = 0.48 + pulse * 0.34;
      lt.halo.scale.set(sc, sc, 1);
    }

    // Star Topper spin & pulse
    if (this.starPulse > 0) this.starPulse = Math.max(0, this.starPulse - dt * 1.1);
    this.starMesh.rotation.y = this.time * 0.9;
    const starSc = 1 + Math.sin(this.time * 3.5) * 0.06 + this.starPulse * 0.35;
    this.starMesh.scale.setScalar(starSc);
    this.starLight.intensity = 2.6 + Math.sin(this.time * 4) * 0.4 + this.starPulse * 5;

    // Ornaments pop-in
    for (const o of this.ornaments) {
      if (o.pop < 1) {
        o.pop = Math.min(1, o.pop + dt * 4.5);
        const overshoot = o.pop < 1 ? (1 + Math.sin(o.pop * Math.PI) * 0.35) * o.pop : 1;
        o.mesh.scale.setScalar(overshoot);
      }
    }

    // Gifts bounce & hinged lid animation
    for (const g of this.gifts) {
      if (g.bounce > 0) g.bounce = Math.max(0, g.bounce - dt * 2.6);
      g.group.position.y = g.baseY + Math.sin(g.bounce * Math.PI) * 0.65;
      const targetAngle = g.opened ? -1.15 : 0;
      g.lidAngle += (targetAngle - g.lidAngle) * Math.min(1, dt * 8);
      g.lidGroup.rotation.x = g.lidAngle;
    }

    // Snowman hop, hat tip, blush
    if (this.snowmanState.bounce > 0) this.snowmanState.bounce = Math.max(0, this.snowmanState.bounce - dt * 2.5);
    if (this.snowmanState.hatTilt > 0) this.snowmanState.hatTilt = Math.max(0, this.snowmanState.hatTilt - dt * 1.5);
    if (this.snowmanState.blush > 0) this.snowmanState.blush = Math.max(0, this.snowmanState.blush - dt * 0.45);
    this.snowmanGroup.position.y = this.snowmanBaseY + Math.sin(this.snowmanState.bounce * Math.PI) * 0.9;
    this.snowmanHat.rotation.z = -Math.sin(this.snowmanState.hatTilt * Math.PI) * 0.5;
    this.blushMat.opacity = this.snowmanState.blush * 0.72;

    // Cabin flicker & smoke
    const flicker = 0.88 + 0.12 * Math.sin(this.time * 8.5);
    this.warmWinMat.emissiveIntensity = this.state.cabinLights ? 1.8 * flicker : 0.04;
    this.codeWinMat.emissiveIntensity = this.state.cabinLights ? 1.65 : 0.04;
    this.cabinLight.intensity = this.state.cabinLights ? 3.6 * flicker : 0;

    if (this.state.cabinLights && Math.random() < dt * 6) {
      const puffMat = new THREE.MeshBasicMaterial({ color: 0xdfeaff, transparent: true, opacity: 0.45 });
      const puff = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 8), puffMat);
      const worldChimney = this.chimneyTopLocal.clone().applyMatrix4(this.cabinGroup.matrixWorld);
      puff.position.copy(worldChimney);
      this.scene.add(puff);
      this.smokePuffs.push({ mesh: puff, mat: puffMat, life: 1, scale: 1 });
    }

    // Santa's 3D Sleigh flight arc
    if (this.santaState.active) {
      this.santaState.progress += dt * 0.11;
      const t = this.santaState.progress;
      const angle = (t - 0.5) * Math.PI * 1.45;
      const radius = 19;
      const x = Math.sin(angle) * radius;
      const z = -Math.cos(angle) * radius + 4;
      const y = 11.5 + Math.sin(t * Math.PI) * 3.5 + Math.sin(this.time * 3) * 0.4;
      const prevPos = this.santaGroup.position.clone();
      this.santaGroup.position.set(x, y, z);
      // Orient sleigh tangent along flight path (+X forward)
      if (t > 0.01) {
        const dir = this.santaGroup.position.clone().sub(prevPos);
        this.santaGroup.rotation.y = Math.atan2(-dir.z, dir.x);
      }
      this.reindeerList.forEach((d, idx) => {
        d.position.y = 0.1 + Math.sin(this.time * 9 + idx * 1.5) * 0.18;
      });
      if (Math.random() < 0.6) {
        this._spawnSparkles3D(this.santaGroup.position.clone(), 2);
      }
      if (t >= 1) {
        this.santaState.active = false;
        this.santaGroup.visible = false;
      }
    }
  }

  _updateParticles(dt) {
    const windX = this.state.wind * 0.08;

    // 3D Snowfall
    const pos = this.snowGeo.attributes.position;
    const count = this.snowGeo.drawRange.count;
    for (let i = 0; i < count; i++) {
      const meta = this.snowMeta[i];
      let x = pos.getX(i) + (windX + Math.sin(this.time * 1.3 + meta.phase) * meta.amp) * dt;
      let y = pos.getY(i) - (meta.speed + Math.abs(windX) * 0.12) * dt;
      let z = pos.getZ(i) + Math.cos(this.time * 1.1 + meta.phase) * meta.amp * 0.6 * dt;

      if (y < 0) {
        y = 26 + Math.random() * 2;
        x = (Math.random() - 0.5) * 60;
        z = (Math.random() - 0.5) * 60;
      }
      if (x > 30) x = -30;
      if (x < -30) x = 30;
      pos.setXYZ(i, x, y, z);
    }
    pos.needsUpdate = true;

    // Chimney Smoke Puffs
    for (let i = this.smokePuffs.length - 1; i >= 0; i--) {
      const s = this.smokePuffs[i];
      s.life -= dt * 0.34;
      s.scale += dt * 1.25;
      s.mesh.position.y += dt * 1.4;
      s.mesh.position.x += windX * 0.25 * dt;
      s.mesh.scale.setScalar(s.scale);
      s.mat.opacity = Math.max(0, s.life * 0.42);
      if (s.life <= 0) {
        this.scene.remove(s.mesh);
        s.mesh.geometry.dispose();
        s.mat.dispose();
        this.smokePuffs.splice(i, 1);
      }
    }

    // 3D Fireworks
    for (let i = this.fireworks.length - 1; i >= 0; i--) {
      const fw = this.fireworks[i];
      fw.life -= dt * 0.68;
      const p = fw.geo.attributes.position;
      for (let j = 0; j < fw.vels.length; j++) {
        const v = fw.vels[j];
        v.multiplyScalar(0.975);
        v.y -= 2.6 * dt;
        p.setXYZ(j, p.getX(j) + v.x * dt, p.getY(j) + v.y * dt, p.getZ(j) + v.z * dt);
      }
      p.needsUpdate = true;
      fw.mat.opacity = Math.max(0, fw.life);
      if (fw.life <= 0) {
        this.scene.remove(fw.points);
        fw.geo.dispose();
        fw.mat.dispose();
        this.fireworks.splice(i, 1);
      }
    }

    // 3D Sparkles
    for (let i = this.sparkles.length - 1; i >= 0; i--) {
      const sp = this.sparkles[i];
      sp.life -= dt * 1.4;
      const p = sp.geo.attributes.position;
      for (let j = 0; j < sp.vels.length; j++) {
        const v = sp.vels[j];
        v.y -= 3.8 * dt;
        p.setXYZ(j, p.getX(j) + v.x * dt, p.getY(j) + v.y * dt, p.getZ(j) + v.z * dt);
      }
      p.needsUpdate = true;
      sp.mat.opacity = Math.max(0, sp.life);
      if (sp.life <= 0) {
        this.scene.remove(sp.points);
        sp.geo.dispose();
        sp.mat.dispose();
        this.sparkles.splice(i, 1);
      }
    }

    // Star Magic 3D Rings
    for (let i = this.magicRings.length - 1; i >= 0; i--) {
      const r = this.magicRings[i];
      r.life -= dt * 0.85;
      r.scale += dt * 14;
      r.mesh.scale.setScalar(r.scale);
      r.mat.opacity = Math.max(0, r.life * 0.9);
      if (r.life <= 0) {
        this.scene.remove(r.mesh);
        r.mesh.geometry.dispose();
        r.mat.dispose();
        this.magicRings.splice(i, 1);
      }
    }

    // 3D Sky Wish Lanterns
    for (let i = this.lanterns.length - 1; i >= 0; i--) {
      const l = this.lanterns[i];
      l.life += dt;
      l.group.position.y += l.vy * dt;
      l.group.position.x += (windX * 0.18 + Math.sin(this.time * 1.5 + l.phase) * 0.35) * dt;
      l.group.position.z += Math.cos(this.time * 1.2 + l.phase) * 0.25 * dt;
      if (l.group.position.y > 34) {
        this.scene.remove(l.group);
        this.lanterns.splice(i, 1);
      }
    }
  }

  _updateCamera(dt) {
    if (!this.cameraAnim) return;
    this.cameraAnim.t = Math.min(1, this.cameraAnim.t + dt * 1.4);
    const e = 1 - Math.pow(1 - this.cameraAnim.t, 3); // cubic ease-out
    this.camera.position.lerpVectors(this.cameraAnim.startPos, this.cameraAnim.endPos, e);
    this.controls.target.lerpVectors(this.cameraAnim.startTarget, this.cameraAnim.endTarget, e);
    if (this.cameraAnim.t >= 1) {
      this.cameraAnim = null;
    }
  }
}
