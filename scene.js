/**
 * ChristmasScene — Interactive High-DPI HTML5 Canvas Winter Wonderland Engine
 */
class ChristmasScene {
  constructor(canvas, audio, callbacks = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.audio = audio;
    this.callbacks = callbacks;

    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.w = window.innerWidth;
    this.h = window.innerHeight;
    this.time = 0;

    // Scene state
    this.state = {
      preset: 'cozy',
      lightMode: 'warm',
      snowIntensity: 60,
      wind: 20,
      auroraEnabled: true,
      cabinLights: true,
      selectedOrnament: 'bauble'
    };

    // Theme palettes
    this.presets = {
      cozy: {
        skyTop: [7, 13, 30],
        skyMid: [17, 30, 62],
        skyBot: [32, 48, 84],
        auroraAlpha: 0.42,
        auroraColors: ['rgba(94, 242, 192, 0.45)', 'rgba(88, 213, 255, 0.32)', 'rgba(155, 114, 255, 0.22)'],
        snowTint: '#edf5ff',
        hillFar: '#162847',
        hillMid: '#1f365c',
        hillFront: '#dce8f8',
        lightMode: 'warm',
        snow: 60,
        wind: 18
      },
      aurora: {
        skyTop: [4, 11, 24],
        skyMid: [9, 34, 54],
        skyBot: [18, 60, 74],
        auroraAlpha: 0.92,
        auroraColors: ['rgba(68, 255, 193, 0.65)', 'rgba(64, 214, 255, 0.5)', 'rgba(196, 108, 255, 0.38)'],
        snowTint: '#e2fff8',
        hillFar: '#102e42',
        hillMid: '#174059',
        hillFront: '#d6eff4',
        lightMode: 'aurora',
        snow: 48,
        wind: 10
      },
      cyber: {
        skyTop: [12, 6, 30],
        skyMid: [34, 12, 66],
        skyBot: [64, 20, 88],
        auroraAlpha: 0.78,
        auroraColors: ['rgba(255, 68, 178, 0.58)', 'rgba(66, 232, 255, 0.55)', 'rgba(164, 92, 255, 0.45)'],
        snowTint: '#f7e9ff',
        hillFar: '#241448',
        hillMid: '#311a5c',
        hillFront: '#dfd7f7',
        lightMode: 'neon',
        snow: 65,
        wind: -24
      },
      blizzard: {
        skyTop: [14, 24, 44],
        skyMid: [34, 52, 82],
        skyBot: [64, 86, 118],
        auroraAlpha: 0.22,
        auroraColors: ['rgba(160, 224, 255, 0.35)', 'rgba(210, 238, 255, 0.25)', 'rgba(120, 170, 255, 0.2)'],
        snowTint: '#ffffff',
        hillFar: '#283d5e',
        hillMid: '#3a547a',
        hillFront: '#eaf3ff',
        lightMode: 'candy',
        snow: 100,
        wind: 62
      }
    };

    // Light palettes
    this.lightPalettes = {
      warm: ['#ffd166', '#ffb703', '#fff3b0', '#ff8c42', '#ffe599'],
      candy: ['#ff4d6d', '#ffffff', '#38d9a9', '#ffd166', '#ff758f'],
      aurora: ['#5ef2c0', '#58d5ff', '#a98bff', '#72efdd', '#c77dff'],
      neon: ['#ff2a85', '#00f5ff', '#ffe600', '#b5179e', '#39ff14']
    };

    // Current interpolated sky colors
    this.curSky = {
      top: [...this.presets.cozy.skyTop],
      mid: [...this.presets.cozy.skyMid],
      bot: [...this.presets.cozy.skyBot],
      auroraAlpha: this.presets.cozy.auroraAlpha
    };

    // Entities
    this.stars = [];
    this.shootingStars = [];
    this.snowflakes = [];
    this.smoke = [];
    this.fireworks = [];
    this.sparkles = [];
    this.magicRings = [];
    this.lanterns = [];
    this.treeLights = [];
    this.ornaments = [];
    this.gifts = [];
    this.bgTrees = [];

    // Santa sleigh state
    this.santa = {
      active: false,
      x: -220,
      y: 120,
      baseY: 120,
      speed: 2.8
    };

    // Snowman interaction state
    this.snowman = {
      bounce: 0,
      hatTilt: 0,
      blush: 0,
      scarfIndex: 0,
      scarfColors: ['#e63946', '#2ec4b6', '#ff9f1c', '#9b5de5', '#3a86ff']
    };

    // Star topper animation state
    this.starPulse = 0;

    // Pointer state
    this.pointer = {
      x: -999,
      y: -999,
      down: false,
      vx: 0,
      vy: 0
    };

    // Coder + Christmas fortunes for gift boxes
    this.fortunes = [
      '🎁 礼物解锁：今年所有代码 0 Bug，上线一路绿灯！',
      '🎁 礼物解锁：获得「无限热可可 + 灵感暴击」圣诞 Buff ☕',
      '🎁 礼物解锁：圣诞老人把你的 TODO 清单全部打勾了 ✅',
      '🎁 礼物解锁：Merry VibeCode! 愿每个 commit 都带来惊喜 ✨',
      '🎁 礼物解锁：雪夜温暖加持，明天不用加班，尽情过节 🎄',
      '🎁 礼物解锁：隐藏彩蛋！点亮树顶星星可以触发星河烟花 🎆',
      '🎁 礼物解锁：新的一年，创意永不枯竭，Bug 自动退散 🚀'
    ];

    this.resize();
    this._initStaticEntities();
    this._bindEvents();
    this._startLoop();
  }

  resize() {
    this.w = window.innerWidth;
    this.h = window.innerHeight;
    this.canvas.width = Math.floor(this.w * this.dpr);
    this.canvas.height = Math.floor(this.h * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    this._computeLayout();
    this._rebuildTreeLights();
    this._rebuildBgTrees();
  }

  _computeLayout() {
    const groundY = this.h * 0.80;
    const treeHeight = Math.min(this.h * 0.50, Math.max(250, this.w * 0.34));
    const treeWidth = treeHeight * 0.66;

    this.layout = {
      groundY,
      moon: { x: this.w * 0.16, y: this.h * 0.19, r: Math.min(44, this.w * 0.04) },
      tree: {
        cx: this.w * 0.50,
        baseY: groundY + 14,
        topY: groundY + 14 - treeHeight,
        height: treeHeight,
        width: treeWidth
      },
      cabin: {
        x: this.w * 0.18,
        y: groundY - 6,
        w: Math.min(156, Math.max(108, this.w * 0.125)),
        h: Math.min(96, Math.max(70, this.w * 0.08))
      },
      snowman: {
        x: this.w * 0.77,
        y: groundY + 16,
        scale: Math.min(1.12, Math.max(0.75, this.w / 1280))
      }
    };

    // Position 5 gift boxes around the tree base
    const tx = this.layout.tree.cx;
    const ty = this.layout.tree.baseY;
    const spread = Math.min(125, this.layout.tree.width * 0.42);
    const giftSpecs = [
      { dx: -spread * 0.92, dy: 4, w: 38, h: 30, color: '#e63946', ribbon: '#ffd166' },
      { dx: -spread * 0.46, dy: 12, w: 46, h: 34, color: '#2a9d8f', ribbon: '#fff1d0' },
      { dx: 0, dy: 16, w: 40, h: 28, color: '#8338ec', ribbon: '#ffbe0b' },
      { dx: spread * 0.48, dy: 10, w: 44, h: 35, color: '#3a86ff', ribbon: '#ff5d73' },
      { dx: spread * 0.95, dy: 3, w: 34, h: 27, color: '#ff9f1c', ribbon: '#ffffff' }
    ];

    this.gifts = giftSpecs.map((g, idx) => {
      const prev = this.gifts[idx];
      return {
        ...g,
        x: tx + g.dx,
        y: ty + g.dy,
        opened: prev ? prev.opened : false,
        bounce: prev ? prev.bounce : 0
      };
    });
  }

  _initStaticEntities() {
    // Twinkling stars
    this.stars = Array.from({ length: 145 }, () => ({
      rx: Math.random(),
      ry: Math.random() * 0.62,
      r: 0.7 + Math.random() * 1.9,
      phase: Math.random() * Math.PI * 2,
      speed: 1.2 + Math.random() * 2.5
    }));

    // Multi-layer snow
    this._syncSnowCount();

    // Starter ornaments (stored in normalized tree coordinates so resize keeps them on the tree!)
    const starterTypes = ['bauble', 'gold', 'code', 'candy', 'bell'];
    this.ornaments = [
      { u: -0.26, v: 0.30, type: 'gold', color: '#ffd166', pop: 1, phase: 0.4 },
      { u: 0.24, v: 0.36, type: 'bauble', color: '#ff4d6d', pop: 1, phase: 1.2 },
      { u: -0.05, v: 0.46, type: 'code', color: '#5ef2c0', pop: 1, phase: 2.1 },
      { u: -0.45, v: 0.56, type: 'candy', color: '#ff5d73', pop: 1, phase: 2.8 },
      { u: 0.42, v: 0.60, type: 'bell', color: '#ffd166', pop: 1, phase: 3.5 },
      { u: -0.18, v: 0.68, type: 'bauble', color: '#58d5ff', pop: 1, phase: 4.1 },
      { u: 0.16, v: 0.74, type: 'code', color: '#ffd166', pop: 1, phase: 4.9 },
      { u: -0.58, v: 0.80, type: 'gold', color: '#ffd166', pop: 1, phase: 5.5 },
      { u: 0.54, v: 0.82, type: 'bauble', color: '#ff4d6d', pop: 1, phase: 0.9 }
    ];
    // Add a couple extra random tasteful ornaments
    for (let i = 0; i < 4; i++) {
      const v = 0.26 + Math.random() * 0.6;
      const u = (Math.random() * 2 - 1) * 0.72;
      this.ornaments.push({
        u, v,
        type: starterTypes[i % starterTypes.length],
        color: this._pickOrnamentColor(),
        pop: 1,
        phase: Math.random() * Math.PI * 2
      });
    }
  }

  _rebuildBgTrees() {
    this.bgTrees = [];
    const count = Math.max(12, Math.floor(this.w / 72));
    for (let i = 0; i < count; i++) {
      const rx = (i + Math.random() * 0.7) / count;
      // Leave breathing room around center tree & cabin
      if (Math.abs(rx - 0.5) < 0.14 || Math.abs(rx - 0.18) < 0.09) continue;
      this.bgTrees.push({
        rx,
        h: 46 + Math.random() * 64,
        w: 24 + Math.random() * 26,
        layer: Math.random() > 0.45 ? 1 : 0
      });
    }
  }

  _rebuildTreeLights() {
    this.treeLights = [];
    const rows = 7;
    let idx = 0;
    for (let r = 0; r < rows; r++) {
      const v = 0.14 + (r / (rows - 1)) * 0.74;
      const count = 4 + r * 2;
      for (let i = 0; i < count; i++) {
        const t = count === 1 ? 0 : (i / (count - 1)) * 2 - 1;
        // Slight garland arc droop
        const arcV = v + Math.cos(t * Math.PI * 0.5) * 0.032;
        this.treeLights.push({
          u: t * 0.86,
          v: arcV,
          idx: idx++,
          phase: Math.random() * Math.PI * 2
        });
      }
    }
  }

  _syncSnowCount() {
    const target = Math.floor(this.state.snowIntensity * 2.8);
    while (this.snowflakes.length < target) {
      this.snowflakes.push(this._createFlake(true));
    }
    if (this.snowflakes.length > target) {
      this.snowflakes.length = target;
    }
  }

  _createFlake(randomY = false) {
    const depth = Math.random(); // 0 = far, 1 = close bokeh
    return {
      x: Math.random() * this.w,
      y: randomY ? Math.random() * this.h : -12,
      r: 1.0 + depth * 3.4,
      depth,
      speedY: 0.45 + depth * 1.45,
      driftPhase: Math.random() * Math.PI * 2,
      driftAmp: 0.35 + depth * 0.75,
      vx: 0,
      vy: 0
    };
  }

  _pickOrnamentColor() {
    const colors = ['#ff4d6d', '#ffd166', '#5ef2c0', '#58d5ff', '#ff9f1c', '#c77dff', '#ffffff'];
    return colors[Math.floor(Math.random() * colors.length)];
  }

  // Convert normalized tree coords (u in [-1,1], v in [0,1]) to screen coords
  _treeUVToXY(u, v) {
    const t = this.layout.tree;
    const halfW = (t.width * 0.5) * (0.08 + v * 0.92);
    return {
      x: t.cx + u * halfW,
      y: t.topY + v * (t.height * 0.89)
    };
  }

  _isPointOnTree(x, y) {
    const t = this.layout.tree;
    const v = (y - t.topY) / (t.height * 0.89);
    if (v < 0.08 || v > 0.96) return null;
    const halfW = (t.width * 0.5) * (0.08 + v * 0.92);
    const u = (x - t.cx) / halfW;
    if (Math.abs(u) <= 0.92) {
      return { u, v };
    }
    return null;
  }

  // ===== Public Interactive API (used by UI + VibeCode Console) =====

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

  setOrnamentTool(type) {
    if (type === 'clear') {
      this.ornaments = [];
      this.audio.playSwitch();
      this._notify('🧹 已清空圣诞树挂件，重新点亮你的专属设计吧！');
      return;
    }
    this.state.selectedOrnament = type;
  }

  addRandomOrnaments(count = 6) {
    const types = ['bauble', 'gold', 'code', 'candy', 'bell'];
    const n = Math.max(1, Math.min(30, count));
    for (let i = 0; i < n; i++) {
      const v = 0.18 + Math.random() * 0.72;
      const u = (Math.random() * 2 - 1) * 0.78;
      const type = types[Math.floor(Math.random() * types.length)];
      this.ornaments.push({
        u, v, type,
        color: type === 'gold' ? '#ffd166' : type === 'code' ? '#5ef2c0' : this._pickOrnamentColor(),
        pop: 0.01,
        phase: Math.random() * Math.PI * 2
      });
    }
    this.audio.playOrnament();
  }

  triggerSanta() {
    this.santa.active = true;
    this.santa.x = -240;
    this.santa.baseY = this.h * (0.14 + Math.random() * 0.14);
    this.santa.y = this.santa.baseY;
    this.santa.speed = Math.max(2.6, this.w / 420);
    this.audio.playSleigh();
    this._notify('🛷 Ho Ho Ho! 圣诞老人驾着驯鹿雪橇飞过夜空！');
  }

  launchFirework(x, y, count = 1) {
    const palette = this.lightPalettes[this.state.lightMode] || this.lightPalettes.warm;
    for (let k = 0; k < count; k++) {
      setTimeout(() => {
        const fx = x !== undefined && count === 1
          ? x
          : this.w * (0.18 + Math.random() * 0.64);
        const fy = y !== undefined && count === 1
          ? y
          : this.h * (0.14 + Math.random() * 0.30);

        const baseColor = palette[Math.floor(Math.random() * palette.length)];
        const altColor = palette[Math.floor(Math.random() * palette.length)];
        const particles = [];
        const num = 46;
        for (let i = 0; i < num; i++) {
          const angle = (Math.PI * 2 * i) / num + (Math.random() - 0.5) * 0.15;
          const speed = 1.6 + Math.random() * 3.8;
          particles.push({
            x: fx,
            y: fy,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            life: 1,
            decay: 0.012 + Math.random() * 0.01,
            color: i % 2 === 0 ? baseColor : altColor,
            size: 1.8 + Math.random() * 1.8
          });
        }
        this.fireworks.push(particles);
        this.audio.playFirework();
      }, k * 230);
    }
  }

  launchWishLantern(text) {
    const clean = (text || 'Merry Christmas!').trim().slice(0, 28);
    this.lanterns.push({
      x: this.w * (0.28 + Math.random() * 0.44),
      y: this.layout.groundY - 12,
      vx: (Math.random() - 0.5) * 0.35,
      vy: -(0.65 + Math.random() * 0.38),
      phase: Math.random() * Math.PI * 2,
      scale: 0.85 + Math.random() * 0.25,
      text: clean,
      alpha: 0
    });
    this.audio.playLantern();
    this._notify(`🏮 许愿天灯「${clean}」已缓缓升向星空`);
  }

  triggerStarMagic() {
    const t = this.layout.tree;
    this.starPulse = 1;
    this.magicRings.push({
      x: t.cx,
      y: t.topY - 6,
      r: 8,
      maxR: Math.max(this.w, this.h) * 0.42,
      alpha: 0.95
    });
    this.audio.playStarMagic();
    this.launchFirework(undefined, undefined, 4);
    this._notify('⭐ 圣诞星河魔法已点亮！祝你圣诞快乐！');
  }

  _notify(msg) {
    if (this.callbacks.onToast) this.callbacks.onToast(msg);
  }

  _emitAction(codeStr) {
    if (this.callbacks.onAction) this.callbacks.onAction(codeStr);
  }

  // ===== Input & Hit Detection =====

  _bindEvents() {
    window.addEventListener('resize', () => this.resize());

    this.canvas.addEventListener('pointerdown', (e) => {
      const rect = this.canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      this.pointer.down = true;
      this.pointer.x = x;
      this.pointer.y = y;
      this._handleCanvasClick(x, y);
    });

    this.canvas.addEventListener('pointermove', (e) => {
      const rect = this.canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      this.pointer.vx = x - this.pointer.x;
      this.pointer.vy = y - this.pointer.y;
      this.pointer.x = x;
      this.pointer.y = y;

      if (this.pointer.down || Math.hypot(this.pointer.vx, this.pointer.vy) > 9) {
        this._spawnSparkle(x, y, this.pointer.down ? 3 : 1);
      }
      this._updateHoverCursor(x, y);
    });

    window.addEventListener('pointerup', () => {
      this.pointer.down = false;
    });
  }

  _updateHoverCursor(x, y) {
    const t = this.layout.tree;
    const starDist = Math.hypot(x - t.cx, y - (t.topY - 6));
    const sm = this.layout.snowman;
    const smDist = Math.hypot(x - sm.x, y - (sm.y - 44 * sm.scale));
    const cb = this.layout.cabin;
    const onCabin = x >= cb.x - cb.w * 0.5 && x <= cb.x + cb.w * 0.5 && y >= cb.y - cb.h && y <= cb.y;
    const onGift = this.gifts.some(g => Math.abs(x - g.x) <= g.w * 0.65 && y >= g.y - g.h && y <= g.y + 8);
    const onTree = !!this._isPointOnTree(x, y);

    if (starDist < 28 || smDist < 42 * sm.scale || onCabin || onGift || onTree) {
      this.canvas.style.cursor = 'pointer';
    } else {
      this.canvas.style.cursor = 'crosshair';
    }
  }

  _handleCanvasClick(x, y) {
    const t = this.layout.tree;

    // 1. Star topper hit
    if (Math.hypot(x - t.cx, y - (t.topY - 6)) < 30) {
      this.triggerStarMagic();
      this._emitAction('tree.starMagic()');
      return;
    }

    // 2. Gift box hit
    for (let i = 0; i < this.gifts.length; i++) {
      const g = this.gifts[i];
      if (Math.abs(x - g.x) <= g.w * 0.65 && y >= g.y - g.h - 6 && y <= g.y + 8) {
        g.opened = !g.opened;
        g.bounce = 1;
        this._spawnSparkle(g.x, g.y - g.h * 0.7, 18);
        this.audio.playGiftOpen();
        const msg = this.fortunes[Math.floor(Math.random() * this.fortunes.length)];
        this._notify(msg);
        this._emitAction(`gifts[${i}].open()`);
        return;
      }
    }

    // 3. Christmas Tree ornament placement
    const uv = this._isPointOnTree(x, y);
    if (uv) {
      const type = this.state.selectedOrnament;
      this.ornaments.push({
        u: uv.u,
        v: uv.v,
        type,
        color: type === 'gold' ? '#ffd166' : type === 'code' ? '#5ef2c0' : this._pickOrnamentColor(),
        pop: 0.01,
        phase: Math.random() * Math.PI * 2
      });
      this._spawnSparkle(x, y, 10);
      this.audio.playOrnament();
      this._emitAction(`tree.hang("${type}")`);
      return;
    }

    // 4. Snowman hit
    const sm = this.layout.snowman;
    if (Math.hypot(x - sm.x, y - (sm.y - 44 * sm.scale)) < 46 * sm.scale) {
      this.snowman.bounce = 1;
      this.snowman.hatTilt = 1;
      this.snowman.blush = 1;
      this.snowman.scarfIndex = (this.snowman.scarfIndex + 1) % this.snowman.scarfColors.length;
      this._spawnSparkle(sm.x, sm.y - 76 * sm.scale, 12);
      this.audio.playSnowman();
      this._notify('⛄ 雪人向你脱帽致意，还换了一条新围巾！');
      this._emitAction('snowman.cheer()');
      return;
    }

    // 5. Cabin hit (toggle cozy lights)
    const cb = this.layout.cabin;
    if (x >= cb.x - cb.w * 0.55 && x <= cb.x + cb.w * 0.55 && y >= cb.y - cb.h * 1.35 && y <= cb.y + 6) {
      this.state.cabinLights = !this.state.cabinLights;
      this.audio.playSwitch();
      this._notify(this.state.cabinLights ? '🏠 温暖的小屋炉火与屏幕已点亮' : '🏠 小屋进入静谧熄灯模式');
      this._emitAction(`cabin.lights(${this.state.cabinLights})`);
      return;
    }

    // 6. Moon hit -> summon Santa!
    const m = this.layout.moon;
    if (Math.hypot(x - m.x, y - m.y) < m.r * 1.45) {
      this.triggerSanta();
      this._emitAction('santa()');
      return;
    }

    // 7. Click open sky -> launch a firework right there!
    if (y < this.layout.groundY - 30) {
      this.launchFirework(x, y, 1);
      this._spawnSparkle(x, y, 10);
    } else {
      this._spawnSparkle(x, y, 14);
      this.audio.playOrnament();
    }
  }

  _spawnSparkle(x, y, count = 6) {
    const palette = this.lightPalettes[this.state.lightMode] || this.lightPalettes.warm;
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 0.5 + Math.random() * 2.2;
      this.sparkles.push({
        x, y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 0.4,
        life: 1,
        decay: 0.025 + Math.random() * 0.02,
        size: 1.5 + Math.random() * 2.2,
        color: palette[Math.floor(Math.random() * palette.length)]
      });
    }
  }

  // ===== Main Loop =====

  _startLoop() {
    let last = performance.now();
    const tick = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      this.time += dt;
      this._update(dt);
      this._render();
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  _lerp(a, b, t) {
    return a + (b - a) * t;
  }

  _update(dt) {
    const preset = this.presets[this.state.preset];
    // Smoothly interpolate sky colors
    for (let i = 0; i < 3; i++) {
      this.curSky.top[i] = this._lerp(this.curSky.top[i], preset.skyTop[i], dt * 2.5);
      this.curSky.mid[i] = this._lerp(this.curSky.mid[i], preset.skyMid[i], dt * 2.5);
      this.curSky.bot[i] = this._lerp(this.curSky.bot[i], preset.skyBot[i], dt * 2.5);
    }
    const targetAurora = this.state.auroraEnabled ? preset.auroraAlpha : 0;
    this.curSky.auroraAlpha = this._lerp(this.curSky.auroraAlpha, targetAurora, dt * 2.5);

    // Occasional shooting star
    if (Math.random() < dt * 0.22) {
      this.shootingStars.push({
        x: Math.random() * this.w * 0.8 + this.w * 0.1,
        y: Math.random() * this.h * 0.3,
        vx: 7 + Math.random() * 5,
        vy: 2.5 + Math.random() * 2.5,
        life: 1
      });
    }
    for (let i = this.shootingStars.length - 1; i >= 0; i--) {
      const s = this.shootingStars[i];
      s.x += s.vx;
      s.y += s.vy;
      s.life -= dt * 1.4;
      if (s.life <= 0) this.shootingStars.splice(i, 1);
    }

    // Santa sleigh
    if (this.santa.active) {
      this.santa.x += this.santa.speed;
      this.santa.y = this.santa.baseY + Math.sin(this.time * 2.2) * 16;
      if (Math.random() < 0.75) {
        this.sparkles.push({
          x: this.santa.x - 18,
          y: this.santa.y + 8 + (Math.random() - 0.5) * 10,
          vx: -0.8 - Math.random() * 0.8,
          vy: (Math.random() - 0.5) * 0.6,
          life: 1,
          decay: 0.022,
          size: 1.6 + Math.random() * 1.8,
          color: Math.random() > 0.3 ? '#ffd166' : '#ffffff'
        });
      }
      if (this.santa.x > this.w + 260) {
        this.santa.active = false;
      }
    }

    // Chimney smoke
    if (this.state.cabinLights && Math.random() < dt * 7) {
      const cb = this.layout.cabin;
      this.smoke.push({
        x: cb.x + cb.w * 0.24,
        y: cb.y - cb.h - 24,
        r: 5 + Math.random() * 5,
        alpha: 0.42,
        vy: -0.45 - Math.random() * 0.35
      });
    }
    const windFactor = this.state.wind * 0.032;
    for (let i = this.smoke.length - 1; i >= 0; i--) {
      const p = this.smoke[i];
      p.x += windFactor * 0.55 + Math.sin(this.time * 1.5 + i) * 0.25;
      p.y += p.vy;
      p.r += dt * 7;
      p.alpha -= dt * 0.16;
      if (p.alpha <= 0) this.smoke.splice(i, 1);
    }

    // Ornaments pop-in
    for (const o of this.ornaments) {
      if (o.pop < 1) {
        o.pop = Math.min(1, o.pop + dt * 4.2);
      }
    }

    // Gift & snowman spring decay
    for (const g of this.gifts) {
      if (g.bounce > 0) g.bounce = Math.max(0, g.bounce - dt * 2.4);
    }
    if (this.snowman.bounce > 0) this.snowman.bounce = Math.max(0, this.snowman.bounce - dt * 2.4);
    if (this.snowman.hatTilt > 0) this.snowman.hatTilt = Math.max(0, this.snowman.hatTilt - dt * 1.4);
    if (this.snowman.blush > 0) this.snowman.blush = Math.max(0, this.snowman.blush - dt * 0.45);
    if (this.starPulse > 0) this.starPulse = Math.max(0, this.starPulse - dt * 1.2);

    // Magic rings
    for (let i = this.magicRings.length - 1; i >= 0; i--) {
      const ring = this.magicRings[i];
      ring.r += (ring.maxR - ring.r) * dt * 2.8 + 3;
      ring.alpha -= dt * 0.85;
      if (ring.alpha <= 0) this.magicRings.splice(i, 1);
    }

    // Sky wish lanterns
    for (let i = this.lanterns.length - 1; i >= 0; i--) {
      const l = this.lanterns[i];
      l.alpha = Math.min(1, l.alpha + dt * 1.8);
      l.x += l.vx + windFactor * 0.28 + Math.sin(this.time * 1.4 + l.phase) * 0.35;
      l.y += l.vy;
      if (l.y < -120) this.lanterns.splice(i, 1);
    }

    // Fireworks
    for (let i = this.fireworks.length - 1; i >= 0; i--) {
      const burst = this.fireworks[i];
      let alive = false;
      for (const p of burst) {
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.982;
        p.vy = p.vy * 0.982 + 0.032;
        p.life -= p.decay;
        if (p.life > 0) alive = true;
      }
      if (!alive) this.fireworks.splice(i, 1);
    }

    // Sparkles
    for (let i = this.sparkles.length - 1; i >= 0; i--) {
      const p = this.sparkles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.02;
      p.life -= p.decay;
      if (p.life <= 0) this.sparkles.splice(i, 1);
    }

    // Snowflakes with wind & mouse swirl
    for (const f of this.snowflakes) {
      const dx = f.x - this.pointer.x;
      const dy = f.y - this.pointer.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 120 && dist > 1) {
        const force = (1 - dist / 120) * (this.pointer.down ? 1.8 : 0.7);
        f.vx += (dx / dist) * force + this.pointer.vx * 0.04;
        f.vy += (dy / dist) * force * 0.6 + this.pointer.vy * 0.02;
      }
      f.vx *= 0.95;
      f.vy *= 0.95;

      f.x += windFactor * (0.4 + f.depth * 0.9) + Math.sin(this.time * 1.2 + f.driftPhase) * f.driftAmp + f.vx;
      f.y += f.speedY + Math.abs(windFactor) * 0.25 + f.vy;

      if (f.y > this.h + 12) {
        f.y = -10;
        f.x = Math.random() * this.w;
      }
      if (f.x > this.w + 15) f.x = -12;
      if (f.x < -15) f.x = this.w + 12;
    }
  }

  // ===== Rendering =====

  _render() {
    const ctx = this.ctx;
    const preset = this.presets[this.state.preset];

    // 1. Sky Gradient
    const skyGrad = ctx.createLinearGradient(0, 0, 0, this.h);
    skyGrad.addColorStop(0, `rgb(${this.curSky.top.map(Math.round).join(',')})`);
    skyGrad.addColorStop(0.58, `rgb(${this.curSky.mid.map(Math.round).join(',')})`);
    skyGrad.addColorStop(1, `rgb(${this.curSky.bot.map(Math.round).join(',')})`);
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, this.w, this.h);

    // 2. Stars & Shooting Stars
    this._drawStars(ctx);
    this._drawShootingStars(ctx);

    // 3. Aurora Borealis
    if (this.curSky.auroraAlpha > 0.01) {
      this._drawAurora(ctx, preset.auroraColors, this.curSky.auroraAlpha);
    }

    // 4. Moon
    this._drawMoon(ctx);

    // 5. Santa's Sleigh
    if (this.santa.active) {
      this._drawSanta(ctx);
    }

    // 6. Fireworks (behind snow, above mountains)
    this._drawFireworks(ctx);

    // 7. Distant Mountains & Background Pines
    this._drawLandscapeBack(ctx, preset);

    // 8. Wish Lanterns
    this._drawLanterns(ctx);

    // 9. Foreground Snow Hill
    this._drawForegroundGround(ctx, preset);

    // 10. Cozy Cabin & Chimney Smoke
    this._drawSmoke(ctx);
    this._drawCabin(ctx);

    // 11. Interactive Snowman
    this._drawSnowman(ctx);

    // 12. Hero Interactive Christmas Tree & Gifts
    this._drawTree(ctx);
    this._drawGifts(ctx);

    // 13. Magic Rings & Cursor Sparkles
    this._drawMagicRings(ctx);
    this._drawSparkles(ctx);

    // 14. Multi-layer Snowfall
    this._drawSnow(ctx, preset.snowTint);
  }

  _drawStars(ctx) {
    ctx.save();
    for (const s of this.stars) {
      const alpha = 0.28 + 0.72 * (0.5 + 0.5 * Math.sin(this.time * s.speed + s.phase));
      ctx.fillStyle = `rgba(255, 250, 235, ${alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(s.rx * this.w, s.ry * this.h, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  _drawShootingStars(ctx) {
    ctx.save();
    for (const s of this.shootingStars) {
      const grad = ctx.createLinearGradient(s.x, s.y, s.x - s.vx * 9, s.y - s.vy * 9);
      grad.addColorStop(0, `rgba(255, 250, 225, ${s.life})`);
      grad.addColorStop(1, 'rgba(255, 250, 225, 0)');
      ctx.strokeStyle = grad;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(s.x, s.y);
      ctx.lineTo(s.x - s.vx * 9, s.y - s.vy * 9);
      ctx.stroke();
    }
    ctx.restore();
  }

  _drawAurora(ctx, colors, alpha) {
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.globalAlpha = alpha;

    for (let layer = 0; layer < 3; layer++) {
      const baseY = this.h * (0.14 + layer * 0.08);
      const amp = 28 + layer * 14;
      const freq = 0.0022 + layer * 0.0008;
      const speed = (0.45 + layer * 0.22) * (layer % 2 === 0 ? 1 : -1);

      const grad = ctx.createLinearGradient(0, baseY - 60, 0, baseY + 130);
      grad.addColorStop(0, 'rgba(0,0,0,0)');
      grad.addColorStop(0.45, colors[layer % colors.length]);
      grad.addColorStop(1, 'rgba(0,0,0,0)');

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(0, baseY + 140);
      for (let x = 0; x <= this.w + 30; x += 28) {
        const y = baseY
          + Math.sin(x * freq + this.time * speed) * amp
          + Math.cos(x * freq * 1.9 - this.time * speed * 0.7) * (amp * 0.45);
        ctx.lineTo(x, y);
      }
      ctx.lineTo(this.w, baseY + 160);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  _drawMoon(ctx) {
    const m = this.layout.moon;
    ctx.save();
    // Outer soft halo
    const halo = ctx.createRadialGradient(m.x, m.y, m.r * 0.5, m.x, m.y, m.r * 4.2);
    halo.addColorStop(0, 'rgba(255, 246, 206, 0.34)');
    halo.addColorStop(0.5, 'rgba(180, 215, 255, 0.1)');
    halo.addColorStop(1, 'rgba(180, 215, 255, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(m.x, m.y, m.r * 4.2, 0, Math.PI * 2);
    ctx.fill();

    // Moon disc
    const disc = ctx.createRadialGradient(m.x - m.r * 0.25, m.y - m.r * 0.25, m.r * 0.1, m.x, m.y, m.r);
    disc.addColorStop(0, '#fffdf2');
    disc.addColorStop(0.8, '#fae8b6');
    disc.addColorStop(1, '#e8cf8a');
    ctx.fillStyle = disc;
    ctx.beginPath();
    ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
    ctx.fill();

    // Subtle craters
    ctx.fillStyle = 'rgba(180, 150, 95, 0.18)';
    ctx.beginPath();
    ctx.arc(m.x - m.r * 0.28, m.y + m.r * 0.18, m.r * 0.22, 0, Math.PI * 2);
    ctx.arc(m.x + m.r * 0.26, m.y - m.r * 0.12, m.r * 0.15, 0, Math.PI * 2);
    ctx.arc(m.x + m.r * 0.12, m.y + m.r * 0.32, m.r * 0.11, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  _drawSanta(ctx) {
    const sx = this.santa.x;
    const sy = this.santa.y;
    ctx.save();
    ctx.translate(sx, sy);

    // Reins
    ctx.strokeStyle = 'rgba(255, 220, 140, 0.7)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(14, 2);
    ctx.quadraticCurveTo(58, 12, 118, -2);
    ctx.stroke();

    // Sleigh silhouette
    ctx.fillStyle = '#d62828';
    ctx.beginPath();
    ctx.moveTo(-26, 8);
    ctx.quadraticCurveTo(-18, -8, -4, -6);
    ctx.lineTo(14, -4);
    ctx.lineTo(18, 10);
    ctx.lineTo(-22, 10);
    ctx.closePath();
    ctx.fill();

    // Sleigh runner
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-28, 14);
    ctx.lineTo(22, 14);
    ctx.quadraticCurveTo(30, 14, 30, 6);
    ctx.stroke();

    // Santa hat & sack
    ctx.fillStyle = '#f4a261';
    ctx.beginPath();
    ctx.arc(-12, -8, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ff4d6d';
    ctx.beginPath();
    ctx.arc(2, -10, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(5, -13, 3, 0, Math.PI * 2);
    ctx.fill();

    // 3 Reindeer silhouettes
    const deerOffsets = [56, 86, 116];
    deerOffsets.forEach((dx, idx) => {
      const bob = Math.sin(this.time * 9 + idx * 1.4) * 3;
      ctx.save();
      ctx.translate(dx, -2 + bob);
      ctx.fillStyle = '#3d2618';
      // Body
      ctx.beginPath();
      ctx.ellipse(0, 2, 10, 4.5, -0.1, 0, Math.PI * 2);
      ctx.fill();
      // Neck & head
      ctx.beginPath();
      ctx.ellipse(9, -4, 4.5, 3, -0.3, 0, Math.PI * 2);
      ctx.fill();
      // Antlers
      ctx.strokeStyle = '#6c4932';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(8, -7);
      ctx.lineTo(6, -14);
      ctx.moveTo(8, -7);
      ctx.lineTo(11, -13);
      ctx.stroke();
      // Legs
      ctx.strokeStyle = '#3d2618';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-5, 5); ctx.lineTo(-9, 12);
      ctx.moveTo(5, 5); ctx.lineTo(9, 12);
      ctx.stroke();

      // Rudolph's glowing red nose on lead reindeer!
      if (idx === 2) {
        ctx.fillStyle = '#ff2a55';
        ctx.shadowColor = '#ff2a55';
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.arc(14, -4, 2.8, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    });

    ctx.restore();
  }

  _drawLandscapeBack(ctx, preset) {
    const gy = this.layout.groundY;

    // Distant Mountains
    ctx.save();
    ctx.fillStyle = preset.hillFar;
    ctx.beginPath();
    ctx.moveTo(0, this.h);
    ctx.lineTo(0, gy - 75);
    ctx.lineTo(this.w * 0.14, gy - 155);
    ctx.lineTo(this.w * 0.28, gy - 88);
    ctx.lineTo(this.w * 0.45, gy - 175);
    ctx.lineTo(this.w * 0.64, gy - 92);
    ctx.lineTo(this.w * 0.82, gy - 165);
    ctx.lineTo(this.w, gy - 96);
    ctx.lineTo(this.w, this.h);
    ctx.closePath();
    ctx.fill();

    // Mid rolling hill
    ctx.fillStyle = preset.hillMid;
    ctx.beginPath();
    ctx.moveTo(0, this.h);
    ctx.lineTo(0, gy - 32);
    ctx.quadraticCurveTo(this.w * 0.25, gy - 78, this.w * 0.52, gy - 26);
    ctx.quadraticCurveTo(this.w * 0.78, gy - 68, this.w, gy - 24);
    ctx.lineTo(this.w, this.h);
    ctx.closePath();
    ctx.fill();

    // Background pine silhouettes
    for (const tr of this.bgTrees) {
      const tx = tr.rx * this.w;
      const ty = gy - 12 - (tr.layer === 0 ? 18 : 2);
      ctx.fillStyle = tr.layer === 0 ? 'rgba(14, 34, 54, 0.72)' : 'rgba(17, 46, 62, 0.88)';
      ctx.beginPath();
      ctx.moveTo(tx, ty - tr.h);
      ctx.lineTo(tx - tr.w * 0.5, ty);
      ctx.lineTo(tx + tr.w * 0.5, ty);
      ctx.closePath();
      ctx.fill();

      // Snow tip
      ctx.fillStyle = 'rgba(225, 240, 255, 0.35)';
      ctx.beginPath();
      ctx.moveTo(tx, ty - tr.h);
      ctx.lineTo(tx - tr.w * 0.18, ty - tr.h * 0.65);
      ctx.lineTo(tx + tr.w * 0.18, ty - tr.h * 0.65);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  _drawForegroundGround(ctx, preset) {
    const gy = this.layout.groundY;
    ctx.save();
    const grad = ctx.createLinearGradient(0, gy - 25, 0, this.h);
    grad.addColorStop(0, preset.hillFront);
    grad.addColorStop(0.55, '#bdd3ee');
    grad.addColorStop(1, '#8ca8cf');

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(0, this.h);
    ctx.lineTo(0, gy - 6);
    ctx.bezierCurveTo(this.w * 0.26, gy - 32, this.w * 0.68, gy + 24, this.w, gy - 12);
    ctx.lineTo(this.w, this.h);
    ctx.closePath();
    ctx.fill();

    // Warm golden ambient snow glow under tree
    const t = this.layout.tree;
    const treeGlow = ctx.createRadialGradient(t.cx, t.baseY + 8, 12, t.cx, t.baseY + 8, t.width * 0.85);
    treeGlow.addColorStop(0, 'rgba(255, 209, 102, 0.32)');
    treeGlow.addColorStop(1, 'rgba(255, 209, 102, 0)');
    ctx.fillStyle = treeGlow;
    ctx.beginPath();
    ctx.ellipse(t.cx, t.baseY + 12, t.width * 0.85, 36, 0, 0, Math.PI * 2);
    ctx.fill();

    // Warm light spill from cabin windows
    if (this.state.cabinLights) {
      const cb = this.layout.cabin;
      const cabGlow = ctx.createRadialGradient(cb.x, cb.y + 8, 6, cb.x, cb.y + 8, cb.w * 0.95);
      cabGlow.addColorStop(0, 'rgba(255, 190, 92, 0.34)');
      cabGlow.addColorStop(1, 'rgba(255, 190, 92, 0)');
      ctx.fillStyle = cabGlow;
      ctx.beginPath();
      ctx.ellipse(cb.x, cb.y + 8, cb.w * 0.95, 26, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  _drawSmoke(ctx) {
    ctx.save();
    for (const p of this.smoke) {
      ctx.fillStyle = `rgba(225, 236, 255, ${Math.max(0, p.alpha)})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  _drawCabin(ctx) {
    const cb = this.layout.cabin;
    const left = cb.x - cb.w * 0.5;
    const top = cb.y - cb.h;
    ctx.save();

    // Chimney
    ctx.fillStyle = '#5c4742';
    ctx.fillRect(cb.x + cb.w * 0.16, top - 34, cb.w * 0.14, 38);
    ctx.fillStyle = '#e8f2ff';
    ctx.fillRect(cb.x + cb.w * 0.14, top - 37, cb.w * 0.18, 6);

    // Cabin walls
    ctx.fillStyle = '#4a3228';
    ctx.fillRect(left, top, cb.w, cb.h);

    // Horizontal log plank lines
    ctx.strokeStyle = 'rgba(24, 14, 10, 0.35)';
    ctx.lineWidth = 1.5;
    for (let y = top + 12; y < cb.y; y += 12) {
      ctx.beginPath();
      ctx.moveTo(left, y);
      ctx.lineTo(left + cb.w, y);
      ctx.stroke();
    }

    // Pitched Roof
    ctx.fillStyle = '#2d1e19';
    ctx.beginPath();
    ctx.moveTo(left - 14, top + 4);
    ctx.lineTo(cb.x, top - cb.h * 0.54);
    ctx.lineTo(left + cb.w + 14, top + 4);
    ctx.closePath();
    ctx.fill();

    // Thick Snow Blanket on Roof
    ctx.fillStyle = '#eef6ff';
    ctx.beginPath();
    ctx.moveTo(left - 16, top + 4);
    ctx.lineTo(cb.x, top - cb.h * 0.58);
    ctx.lineTo(left + cb.w + 16, top + 4);
    ctx.quadraticCurveTo(cb.x + cb.w * 0.25, top + 12, cb.x, top - cb.h * 0.36);
    ctx.quadraticCurveTo(cb.x - cb.w * 0.25, top + 12, left - 16, top + 4);
    ctx.closePath();
    ctx.fill();

    // Door
    const dw = cb.w * 0.22;
    const dh = cb.h * 0.52;
    const dx = cb.x - dw * 0.5;
    const dy = cb.y - dh;
    ctx.fillStyle = '#6c4230';
    ctx.fillRect(dx, dy, dw, dh);
    // Mini Christmas wreath on door
    ctx.strokeStyle = '#2a9d8f';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cb.x, dy + dh * 0.36, 6, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#e63946';
    ctx.beginPath();
    ctx.arc(cb.x, dy + dh * 0.36 + 5, 2, 0, Math.PI * 2);
    ctx.fill();

    // Warm Glowing Windows (Left & Right)
    const winW = cb.w * 0.22;
    const winH = cb.h * 0.28;
    const winY = top + cb.h * 0.28;
    const wins = [left + cb.w * 0.11, left + cb.w * 0.67];
    const flicker = 0.88 + 0.12 * Math.sin(this.time * 7.5);

    wins.forEach((wx, idx) => {
      if (this.state.cabinLights) {
        ctx.save();
        ctx.shadowColor = idx === 1 ? '#58d5ff' : '#ffb703';
        ctx.shadowBlur = 18;
        ctx.fillStyle = idx === 1
          ? `rgba(116, 232, 255, ${(0.82 * flicker).toFixed(2)})` // cozy coder monitor glow!
          : `rgba(255, 214, 112, ${(0.95 * flicker).toFixed(2)})`; // fireplace warm glow
        ctx.fillRect(wx, winY, winW, winH);
        ctx.restore();
      } else {
        ctx.fillStyle = '#1b2842';
        ctx.fillRect(wx, winY, winW, winH);
      }

      // Window frame & panes
      ctx.strokeStyle = '#2d1e19';
      ctx.lineWidth = 2;
      ctx.strokeRect(wx, winY, winW, winH);
      ctx.beginPath();
      ctx.moveTo(wx + winW * 0.5, winY);
      ctx.lineTo(wx + winW * 0.5, winY + winH);
      ctx.moveTo(wx, winY + winH * 0.5);
      ctx.lineTo(wx + winW, winY + winH * 0.5);
      ctx.stroke();
    });

    ctx.restore();
  }

  _drawSnowman(ctx) {
    const sm = this.layout.snowman;
    const bounceY = Math.sin(this.snowman.bounce * Math.PI) * 16;
    const s = sm.scale;

    ctx.save();
    ctx.translate(sm.x, sm.y - bounceY);
    ctx.scale(s, s);

    // Shadow
    ctx.fillStyle = 'rgba(20, 42, 74, 0.22)';
    ctx.beginPath();
    ctx.ellipse(0, 4 + bounceY / s, 30, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Bottom, mid, head snowballs
    const balls = [
      { y: -22, r: 26 },
      { y: -56, r: 20 },
      { y: -84, r: 14.5 }
    ];
    for (const b of balls) {
      const grad = ctx.createRadialGradient(-b.r * 0.3, b.y - b.r * 0.3, 2, 0, b.y, b.r);
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.8, '#e3eefc');
      grad.addColorStop(1, '#bfd4f0');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, b.y, b.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Twig arms
    ctx.strokeStyle = '#5c3c28';
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-18, -58); ctx.lineTo(-38, -70 - bounceY * 0.3);
    ctx.moveTo(-30, -65); ctx.lineTo(-34, -74);
    ctx.moveTo(18, -58); ctx.lineTo(38, -68 - bounceY * 0.3);
    ctx.moveTo(30, -64); ctx.lineTo(36, -73);
    ctx.stroke();

    // Coal buttons
    ctx.fillStyle = '#1e2738';
    [-46, -56, -65].forEach(by => {
      ctx.beginPath();
      ctx.arc(0, by, 2.3, 0, Math.PI * 2);
      ctx.fill();
    });

    // Colorful Scarf
    const scarfColor = this.snowman.scarfColors[this.snowman.scarfIndex];
    ctx.fillStyle = scarfColor;
    ctx.beginPath();
    ctx.roundRect(-14, -73, 28, 7, 3);
    ctx.fill();
    ctx.beginPath();
    ctx.roundRect(6, -69, 7, 18, 3);
    ctx.fill();

    // Eyes & Smile
    ctx.fillStyle = '#182232';
    ctx.beginPath();
    ctx.arc(-5, -87, 2, 0, Math.PI * 2);
    ctx.arc(5, -87, 2, 0, Math.PI * 2);
    ctx.fill();

    // Rosy cheeks when clicked
    if (this.snowman.blush > 0.02) {
      ctx.fillStyle = `rgba(255, 110, 140, ${(this.snowman.blush * 0.55).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(-8.5, -83, 3.2, 0, Math.PI * 2);
      ctx.arc(8.5, -83, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Carrot Nose
    ctx.fillStyle = '#ff7b00';
    ctx.beginPath();
    ctx.moveTo(0, -84);
    ctx.lineTo(13, -81);
    ctx.lineTo(0, -79);
    ctx.closePath();
    ctx.fill();

    // Top Hat (tips when clicked!)
    ctx.save();
    ctx.translate(0, -96);
    ctx.rotate(-Math.sin(this.snowman.hatTilt * Math.PI) * 0.42);
    ctx.fillStyle = '#1f293d';
    ctx.fillRect(-16, -2, 32, 4);
    ctx.fillRect(-10, -22, 20, 20);
    ctx.fillStyle = scarfColor;
    ctx.fillRect(-10, -7, 20, 4);
    ctx.restore();

    ctx.restore();
  }

  _drawTree(ctx) {
    const t = this.layout.tree;
    const sway = Math.sin(this.time * 1.1) * (this.state.wind * 0.06);
    ctx.save();

    // Trunk
    const trunkW = t.width * 0.14;
    const trunkH = t.height * 0.14;
    ctx.fillStyle = '#4e2f1e';
    ctx.fillRect(t.cx - trunkW * 0.5, t.baseY - trunkH + 4, trunkW, trunkH);

    // 5 lush layered evergreen tiers
    const tiers = 5;
    for (let i = tiers - 1; i >= 0; i--) {
      const progress = i / (tiers - 1);
      const tierTopY = t.topY + progress * t.height * 0.54;
      const tierBotY = t.topY + (0.28 + progress * 0.62) * t.height;
      const halfW = (t.width * 0.5) * (0.30 + progress * 0.72);
      const tierSway = sway * (1 - progress * 0.7);

      const grad = ctx.createLinearGradient(t.cx - halfW, tierTopY, t.cx + halfW, tierBotY);
      grad.addColorStop(0, '#165b45');
      grad.addColorStop(0.5, '#0f4c3a');
      grad.addColorStop(1, '#083328');

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(t.cx + tierSway, tierTopY);
      ctx.quadraticCurveTo(t.cx + halfW * 0.58 + tierSway * 0.4, (tierTopY + tierBotY) * 0.52, t.cx + halfW, tierBotY);
      // Soft scalloped bough bottom
      ctx.quadraticCurveTo(t.cx + halfW * 0.45, tierBotY + 12, t.cx, tierBotY + 4);
      ctx.quadraticCurveTo(t.cx - halfW * 0.45, tierBotY + 12, t.cx - halfW, tierBotY);
      ctx.quadraticCurveTo(t.cx - halfW * 0.58 + tierSway * 0.4, (tierTopY + tierBotY) * 0.52, t.cx + tierSway, tierTopY);
      ctx.closePath();
      ctx.fill();

      // Delicate snow frosting along bough edges
      ctx.strokeStyle = 'rgba(232, 245, 255, 0.34)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(t.cx - halfW * 0.94, tierBotY - 1);
      ctx.quadraticCurveTo(t.cx - halfW * 0.45, tierBotY + 9, t.cx, tierBotY + 2);
      ctx.quadraticCurveTo(t.cx + halfW * 0.45, tierBotY + 9, t.cx + halfW * 0.94, tierBotY - 1);
      ctx.stroke();
    }

    // Garland Fairy Lights
    const palette = this.lightPalettes[this.state.lightMode] || this.lightPalettes.warm;
    for (const lt of this.treeLights) {
      const pos = this._treeUVToXY(lt.u, lt.v);
      const color = palette[lt.idx % palette.length];
      let pulse;
      if (this.state.lightMode === 'neon') {
        pulse = 0.45 + 0.55 * Math.sin(this.time * 6 - lt.v * 10);
      } else if (this.state.lightMode === 'aurora') {
        pulse = 0.5 + 0.5 * Math.sin(this.time * 3.2 + lt.u * 4 + lt.v * 5);
      } else {
        pulse = 0.42 + 0.58 * Math.sin(this.time * 2.8 + lt.phase);
      }
      if (this.starPulse > 0) {
        pulse = Math.min(1, pulse + this.starPulse * 0.6);
      }

      const r = 2.6 + pulse * 1.8;
      // Glow halo
      const glow = ctx.createRadialGradient(pos.x, pos.y, 0.5, pos.x, pos.y, r * 4.2);
      glow.addColorStop(0, color);
      glow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.save();
      ctx.globalAlpha = 0.35 + pulse * 0.48;
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, r * 4.2, 0, Math.PI * 2);
      ctx.fill();

      // Bulb core
      ctx.globalAlpha = 0.7 + pulse * 0.3;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, r * 0.62, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Custom Interactive Ornaments
    for (const o of this.ornaments) {
      const pos = this._treeUVToXY(o.u, o.v);
      const swing = Math.sin(this.time * 2.1 + o.phase) * 2.2;
      const scale = o.pop < 1 ? (1 + Math.sin(o.pop * Math.PI) * 0.35) * o.pop : 1;
      this._drawOrnament(ctx, pos.x + swing, pos.y, o, scale);
    }

    // Glowing Tree-Topper Star
    this._drawTopperStar(ctx, t.cx + sway, t.topY - 6);

    ctx.restore();
  }

  _drawOrnament(ctx, x, y, o, scale) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    if (o.type === 'code') {
      // Glowing VibeCode </> ornament tag!
      ctx.shadowColor = o.color;
      ctx.shadowBlur = 12;
      ctx.fillStyle = 'rgba(10, 22, 42, 0.85)';
      ctx.strokeStyle = o.color;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(-14, -9, 28, 18, 6);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = o.color;
      ctx.font = 'bold 10px Consolas, monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('</>', 0, 0.5);
    } else if (o.type === 'candy') {
      // Mini candy cane
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(2, -4, 5, Math.PI, 0);
      ctx.lineTo(7, 9);
      ctx.stroke();

      ctx.strokeStyle = '#ff3b5c';
      ctx.lineWidth = 2;
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.arc(2, -4, 5, Math.PI, 0);
      ctx.lineTo(7, 9);
      ctx.stroke();
      ctx.setLineDash([]);
    } else if (o.type === 'bell') {
      // Festive Golden Bell
      ctx.fillStyle = '#ffd166';
      ctx.shadowColor = '#ffd166';
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.moveTo(0, -8);
      ctx.quadraticCurveTo(8, -5, 9, 6);
      ctx.lineTo(-9, 6);
      ctx.quadraticCurveTo(-8, -5, 0, -8);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#d97706';
      ctx.beginPath();
      ctx.arc(0, 7, 2.5, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Shiny Bauble / Gold Orb
      const r = o.type === 'gold' ? 8.5 : 7.5;
      const grad = ctx.createRadialGradient(-r * 0.35, -r * 0.35, 1, 0, 0, r);
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.35, o.color);
      grad.addColorStop(1, '#1a1026');
      ctx.fillStyle = grad;
      ctx.shadowColor = o.color;
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();

      // Cap
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#ffd166';
      ctx.fillRect(-2.5, -r - 2.5, 5, 3);
    }

    ctx.restore();
  }

  _drawTopperStar(ctx, x, y) {
    const pulse = 1 + 0.1 * Math.sin(this.time * 3.6) + this.starPulse * 0.45;
    ctx.save();
    ctx.translate(x, y);

    // Radial Aura
    const aura = ctx.createRadialGradient(0, 0, 2, 0, 0, 48 * pulse);
    aura.addColorStop(0, 'rgba(255, 240, 160, 0.85)');
    aura.addColorStop(0.45, 'rgba(255, 198, 64, 0.32)');
    aura.addColorStop(1, 'rgba(255, 198, 64, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, 48 * pulse, 0, Math.PI * 2);
    ctx.fill();

    // 5-Point Star
    ctx.scale(pulse, pulse);
    ctx.fillStyle = '#fff3b0';
    ctx.shadowColor = '#ffd166';
    ctx.shadowBlur = 18;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? 17 : 7.5;
      const ang = (Math.PI * i) / 5 - Math.PI / 2;
      const px = Math.cos(ang) * r;
      const py = Math.sin(ang) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  _drawGifts(ctx) {
    ctx.save();
    for (const g of this.gifts) {
      const hop = Math.sin(g.bounce * Math.PI) * 14;
      const gx = g.x - g.w * 0.5;
      const gy = g.y - g.h - hop;

      // Ground shadow
      ctx.fillStyle = 'rgba(15, 28, 52, 0.24)';
      ctx.beginPath();
      ctx.ellipse(g.x, g.y + 3, g.w * 0.55, 5, 0, 0, Math.PI * 2);
      ctx.fill();

      // Box body
      ctx.fillStyle = g.color;
      ctx.beginPath();
      ctx.roundRect(gx, gy, g.w, g.h, 4);
      ctx.fill();

      // Vertical & Horizontal ribbons
      ctx.fillStyle = g.ribbon;
      ctx.fillRect(g.x - 3.5, gy, 7, g.h);
      ctx.fillRect(gx, gy + g.h * 0.45, g.w, 6);

      // Lid (tilted slightly if opened!)
      ctx.save();
      ctx.translate(g.x, gy);
      if (g.opened) {
        ctx.translate(-g.w * 0.35, -8);
        ctx.rotate(-0.32);
      }
      ctx.fillStyle = g.color;
      ctx.beginPath();
      ctx.roundRect(-g.w * 0.54, -6, g.w * 1.08, 8, 3);
      ctx.fill();
      ctx.fillStyle = g.ribbon;
      ctx.fillRect(-4, -6, 8, 8);

      // Bow
      ctx.strokeStyle = g.ribbon;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.ellipse(-5, -10, 6, 3.5, -0.35, 0, Math.PI * 2);
      ctx.ellipse(5, -10, 6, 3.5, 0.35, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Subtle golden sparkle above opened gift
      if (g.opened) {
        ctx.fillStyle = 'rgba(255, 232, 132, 0.85)';
        ctx.beginPath();
        ctx.arc(g.x, gy - 4 - Math.sin(this.time * 4 + g.x) * 3, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  _drawLanterns(ctx) {
    ctx.save();
    for (const l of this.lanterns) {
      ctx.save();
      ctx.translate(l.x, l.y);
      ctx.scale(l.scale, l.scale);
      ctx.globalAlpha = l.alpha;

      // Soft ambient glow
      const glow = ctx.createRadialGradient(0, 0, 4, 0, 0, 44);
      glow.addColorStop(0, 'rgba(255, 196, 84, 0.55)');
      glow.addColorStop(1, 'rgba(255, 140, 40, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, 44, 0, Math.PI * 2);
      ctx.fill();

      // Paper lantern body
      const bodyGrad = ctx.createLinearGradient(0, -18, 0, 16);
      bodyGrad.addColorStop(0, '#ff8c42');
      bodyGrad.addColorStop(0.55, '#ffd166');
      bodyGrad.addColorStop(1, '#fff5cc');
      ctx.fillStyle = bodyGrad;
      ctx.beginPath();
      ctx.moveTo(-11, -16);
      ctx.quadraticCurveTo(-16, 0, -9, 14);
      ctx.lineTo(9, 14);
      ctx.quadraticCurveTo(16, 0, 11, -16);
      ctx.closePath();
      ctx.fill();

      // Rim & tiny flame
      ctx.fillStyle = '#5c2c12';
      ctx.fillRect(-8, 13, 16, 2.5);
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(0, 10, 2.4, 0, Math.PI * 2);
      ctx.fill();

      // Floating wish text label
      ctx.font = '600 12px "PingFang SC", "Microsoft YaHei", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(255, 246, 214, 0.94)';
      ctx.shadowColor = 'rgba(0, 0, 0, 0.7)';
      ctx.shadowBlur = 6;
      ctx.fillText(l.text, 0, -24);

      ctx.restore();
    }
    ctx.restore();
  }

  _drawFireworks(ctx) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const burst of this.fireworks) {
      for (const p of burst) {
        if (p.life <= 0) continue;
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * p.life + 0.6, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  _drawMagicRings(ctx) {
    ctx.save();
    for (const ring of this.magicRings) {
      ctx.strokeStyle = `rgba(255, 226, 130, ${Math.max(0, ring.alpha)})`;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(ring.x, ring.y, ring.r, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  _drawSparkles(ctx) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const p of this.sparkles) {
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  _drawSnow(ctx, tint) {
    ctx.save();
    ctx.fillStyle = tint;
    for (const f of this.snowflakes) {
      ctx.globalAlpha = 0.25 + f.depth * 0.68;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

window.ChristmasScene = ChristmasScene;
