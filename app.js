/**
 * app.js — Wires UI Controls, Keyboard Shortcuts & VibeCode Live Scene REPL
 */
(function () {
  const canvas = document.getElementById('scene');
  const toastLayer = document.getElementById('toast-layer');
  const codeLog = document.getElementById('code-log');

  const audio = new window.ChristmasAudio();

  function showToast(msg) {
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    toastLayer.appendChild(el);
    setTimeout(() => el.remove(), 3450);
  }

  function appendLog(text, type = 'code') {
    const line = document.createElement('div');
    line.className = `log-line ${type}`;
    line.textContent = text;
    codeLog.appendChild(line);
    // Keep log tidy
    while (codeLog.children.length > 42) {
      codeLog.removeChild(codeLog.firstChild);
    }
    codeLog.scrollTop = codeLog.scrollHeight;
  }

  const scene = new window.ChristmasScene(canvas, audio, {
    onToast: showToast,
    onAction: (codeStr) => appendLog(`> ${codeStr}`, 'code')
  });

  // ===== UI Elements =====
  const btnMusic = document.getElementById('btn-music');
  const musicIcon = document.getElementById('music-icon');
  const btnSanta = document.getElementById('btn-santa');
  const btnFireworks = document.getElementById('btn-fireworks');
  const btnTerminal = document.getElementById('btn-terminal');
  const btnCloseTerminal = document.getElementById('btn-close-terminal');
  const terminalPanel = document.getElementById('vibecode-panel');
  const btnZen = document.getElementById('btn-zen');
  const btnZenExit = document.getElementById('btn-zen-exit');

  const presetGroup = document.getElementById('preset-group');
  const lightGroup = document.getElementById('light-group');
  const ornamentBar = document.getElementById('ornament-bar');
  const sliderSnow = document.getElementById('slider-snow');
  const sliderWind = document.getElementById('slider-wind');
  const valSnow = document.getElementById('val-snow');
  const valWind = document.getElementById('val-wind');

  const wishForm = document.getElementById('wish-form');
  const wishInput = document.getElementById('wish-input');
  const replForm = document.getElementById('repl-form');
  const replInput = document.getElementById('repl-input');
  const quickSnippets = document.getElementById('quick-snippets');

  // ===== Sync UI helpers =====
  function syncUIFromState() {
    presetGroup.querySelectorAll('.pill').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.preset === scene.state.preset);
    });
    lightGroup.querySelectorAll('.pill').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.light === scene.state.lightMode);
    });
    sliderSnow.value = scene.state.snowIntensity;
    valSnow.textContent = scene.state.snowIntensity;
    sliderWind.value = scene.state.wind;
    valWind.textContent = scene.state.wind;
  }

  function updateMusicButton(playing) {
    btnMusic.classList.toggle('playing', playing);
    musicIcon.textContent = playing ? '🎵' : '🔇';
  }

  function toggleTerminal(forceState) {
    const shouldShow = forceState !== undefined
      ? forceState
      : terminalPanel.classList.contains('collapsed');
    terminalPanel.classList.toggle('collapsed', !shouldShow);
    btnTerminal.classList.toggle('active', shouldShow);
  }

  function setZenMode(enabled) {
    document.body.classList.toggle('zen-mode', enabled);
    btnZenExit.classList.toggle('hidden', !enabled);
  }

  // ===== Top Actions =====
  btnMusic.addEventListener('click', () => {
    const playing = audio.toggleMusic();
    updateMusicButton(playing);
    showToast(playing ? '🎵 圣诞八音盒旋律已开启' : '🔇 八音盒已静音');
    appendLog(`> music(${playing ? '"play"' : '"pause"'})`, 'ok');
  });

  btnSanta.addEventListener('click', () => {
    scene.triggerSanta();
    appendLog('> santa()', 'ok');
  });

  btnFireworks.addEventListener('click', () => {
    scene.launchFirework(undefined, undefined, 3);
    appendLog('> fireworks(3)', 'ok');
  });

  btnTerminal.addEventListener('click', () => toggleTerminal());
  btnCloseTerminal.addEventListener('click', () => toggleTerminal(false));
  btnZen.addEventListener('click', () => setZenMode(true));
  btnZenExit.addEventListener('click', () => setZenMode(false));

  // ===== Bottom Dock Controls =====
  presetGroup.addEventListener('click', (e) => {
    const btn = e.target.closest('.pill');
    if (!btn) return;
    const preset = btn.dataset.preset;
    scene.setPreset(preset);
    syncUIFromState();
    audio.playSwitch();
    appendLog(`> scene.preset("${preset}")`, 'ok');
  });

  lightGroup.addEventListener('click', (e) => {
    const btn = e.target.closest('.pill');
    if (!btn) return;
    const mode = btn.dataset.light;
    scene.setLightMode(mode);
    syncUIFromState();
    audio.playSwitch();
    appendLog(`> tree.lights("${mode}")`, 'ok');
  });

  sliderSnow.addEventListener('input', () => {
    const v = Number(sliderSnow.value);
    scene.setSnow(v);
    valSnow.textContent = v;
  });

  sliderSnow.addEventListener('change', () => {
    appendLog(`> snow(${sliderSnow.value})`, 'code');
  });

  sliderWind.addEventListener('input', () => {
    const v = Number(sliderWind.value);
    scene.setWind(v);
    valWind.textContent = v;
  });

  sliderWind.addEventListener('change', () => {
    appendLog(`> wind(${sliderWind.value})`, 'code');
  });

  // ===== Ornament Picker Bar =====
  ornamentBar.addEventListener('click', (e) => {
    const btn = e.target.closest('.orn-btn');
    if (!btn) return;
    const orn = btn.dataset.orn;
    if (orn === 'clear') {
      scene.setOrnamentTool('clear');
      appendLog('> tree.clearOrnaments()', 'warn');
      return;
    }
    scene.setOrnamentTool(orn);
    ornamentBar.querySelectorAll('.orn-btn').forEach((b) => {
      if (b.dataset.orn !== 'clear') {
        b.classList.toggle('active', b.dataset.orn === orn);
      }
    });
    audio.playSwitch();
  });

  // ===== Wish Lantern Form =====
  wishForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = wishInput.value.trim() || '圣诞快乐，万事胜意 ✨';
    scene.launchWishLantern(text);
    appendLog(`> wish("${text}")`, 'ok');
    wishInput.value = '';
  });

  // ===== VibeCode REPL Interpreter =====
  function runVibeCommand(raw) {
    const cmd = raw.trim();
    if (!cmd) return;
    appendLog(`> ${cmd}`, 'code');

    // Strip optional trailing semicolon & namespace prefixes (scene., tree.)
    const clean = cmd.replace(/;+$/, '').replace(/^(scene|tree)\./, '');

    // Match function style: name(arg) or space style: name arg
    const fnMatch = clean.match(/^([a-zA-Z_]+)\s*\((.*)\)$/);
    const spMatch = clean.match(/^([a-zA-Z_]+)(?:\s+(.+))?$/);

    const name = (fnMatch ? fnMatch[1] : spMatch ? spMatch[1] : '').toLowerCase();
    let arg = fnMatch ? fnMatch[2].trim() : (spMatch && spMatch[2] ? spMatch[2].trim() : '');
    // Strip wrapping quotes
    if ((arg.startsWith('"') && arg.endsWith('"')) || (arg.startsWith("'") && arg.endsWith("'"))) {
      arg = arg.slice(1, -1);
    }

    switch (name) {
      case 'preset':
      case 'theme':
      case 'vibe': {
        if (scene.setPreset(arg.toLowerCase())) {
          syncUIFromState();
          audio.playSwitch();
          appendLog(`✓ 已切换到氛围预设: ${arg.toLowerCase()}`, 'ok');
        } else {
          appendLog('! 可选预设: cozy | aurora | cyber | blizzard', 'warn');
        }
        break;
      }
      case 'lights':
      case 'light': {
        if (scene.setLightMode(arg.toLowerCase())) {
          syncUIFromState();
          audio.playSwitch();
          appendLog(`✓ 圣诞树彩灯模式: ${arg.toLowerCase()}`, 'ok');
        } else {
          appendLog('! 可选彩灯: warm | candy | aurora | neon', 'warn');
        }
        break;
      }
      case 'snow': {
        const val = arg === '' ? 80 : Number(arg);
        if (!Number.isNaN(val)) {
          scene.setSnow(val);
          syncUIFromState();
          appendLog(`✓ 降雪强度已设为 ${scene.state.snowIntensity}`, 'ok');
        } else {
          appendLog('! 用法: snow(0~100)', 'warn');
        }
        break;
      }
      case 'wind': {
        const val = arg === '' ? 35 : Number(arg);
        if (!Number.isNaN(val)) {
          scene.setWind(val);
          syncUIFromState();
          appendLog(`✓ 风速已设为 ${scene.state.wind}`, 'ok');
        } else {
          appendLog('! 用法: wind(-80~80)', 'warn');
        }
        break;
      }
      case 'aurora': {
        const enabled = arg === '' ? !scene.state.auroraEnabled : (arg !== 'false' && arg !== '0' && arg !== 'off');
        scene.setAurora(enabled);
        appendLog(`✓ 极光已${enabled ? '开启' : '关闭'}`, 'ok');
        break;
      }
      case 'santa': {
        scene.triggerSanta();
        appendLog('✓ 圣诞老人雪橇正在飞越夜空！', 'ok');
        break;
      }
      case 'fireworks':
      case 'firework': {
        const count = Math.max(1, Math.min(12, Number(arg) || 3));
        scene.launchFirework(undefined, undefined, count);
        appendLog(`✓ 燃放 ${count} 发圣诞烟花！`, 'ok');
        break;
      }
      case 'wish':
      case 'lantern': {
        const text = arg || 'Merry Christmas & Happy VibeCode!';
        scene.launchWishLantern(text);
        appendLog(`✓ 已放飞天灯: "${text}"`, 'ok');
        break;
      }
      case 'decorate':
      case 'hang': {
        const count = Math.max(1, Math.min(25, Number(arg) || 6));
        scene.addRandomOrnaments(count);
        appendLog(`✓ 已随机挂上 ${count} 个圣诞装饰！`, 'ok');
        break;
      }
      case 'clear':
      case 'clearornaments': {
        scene.setOrnamentTool('clear');
        appendLog('✓ 已清空自定义挂件', 'ok');
        break;
      }
      case 'star':
      case 'starmagic': {
        scene.triggerStarMagic();
        appendLog('✓ 点亮圣诞树顶星河魔法！', 'ok');
        break;
      }
      case 'music': {
        let playing;
        if (arg === 'play' || arg === 'on' || arg === 'true') {
          audio.startMusic();
          playing = true;
        } else if (arg === 'pause' || arg === 'stop' || arg === 'off' || arg === 'false') {
          audio.stopMusic();
          playing = false;
        } else {
          playing = audio.toggleMusic();
        }
        updateMusicButton(playing);
        appendLog(`✓ 八音盒音乐: ${playing ? '播放中' : '已静音'}`, 'ok');
        break;
      }
      case 'cabin': {
        scene.state.cabinLights = arg === '' ? !scene.state.cabinLights : (arg !== 'false' && arg !== 'off');
        audio.playSwitch();
        appendLog(`✓ 小屋灯光已${scene.state.cabinLights ? '开启' : '关闭'}`, 'ok');
        break;
      }
      case 'help': {
        appendLog('可用指令: preset("cozy"|"aurora"|"cyber"|"blizzard")', 'comment');
        appendLog('lights("warm"|"candy"|"aurora"|"neon"), snow(0~100), wind(-80~80)', 'comment');
        appendLog('aurora(true|false), santa(), fireworks(5), wish("愿望")', 'comment');
        appendLog('decorate(8), clear(), star(), cabin(), music()', 'comment');
        break;
      }
      default: {
        appendLog(`✗ 未知指令 "${cmd}"，输入 help() 查看全部指令`, 'err');
      }
    }
  }

  replForm.addEventListener('submit', (e) => {
    e.preventDefault();
    runVibeCommand(replInput.value);
    replInput.value = '';
  });

  quickSnippets.addEventListener('click', (e) => {
    const chip = e.target.closest('.snippet-chip');
    if (!chip) return;
    runVibeCommand(chip.dataset.cmd);
  });

  // ===== Keyboard Shortcuts =====
  window.addEventListener('keydown', (e) => {
    const tag = document.activeElement && document.activeElement.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;

    const k = e.key.toLowerCase();
    if (k === 'm') {
      const playing = audio.toggleMusic();
      updateMusicButton(playing);
      showToast(playing ? '🎵 圣诞八音盒旋律已开启' : '🔇 八音盒已静音');
    } else if (k === 's') {
      scene.triggerSanta();
    } else if (k === 'f') {
      scene.launchFirework(undefined, undefined, 3);
    } else if (k === 'h') {
      setZenMode(!document.body.classList.contains('zen-mode'));
    } else if (k === '`') {
      e.preventDefault();
      toggleTerminal();
    }
  });

  // Launch a welcoming festive sky lantern shortly after load
  syncUIFromState();
  setTimeout(() => {
    scene.lanterns.push({
      x: window.innerWidth * 0.66,
      y: window.innerHeight * 0.62,
      vx: 0.14,
      vy: -0.52,
      phase: 1.2,
      scale: 0.95,
      text: 'Merry Christmas ✨',
      alpha: 0
    });
  }, 600);
})();
