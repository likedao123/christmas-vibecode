import { ChristmasScene3D } from './scene3d.js';

/**
 * app3d.js — Wires 3D Scene, Camera Views, Audio & VibeCode Live REPL
 */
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
  while (codeLog.children.length > 42) {
    codeLog.removeChild(codeLog.firstChild);
  }
  codeLog.scrollTop = codeLog.scrollHeight;
}

const scene = new ChristmasScene3D(canvas, audio, {
  onToast: showToast,
  onAction: (codeStr) => appendLog(`> ${codeStr}`, 'code')
});

// ===== UI Elements =====
const btnMusic = document.getElementById('btn-music');
const musicIcon = document.getElementById('music-icon');
const btnOrbit = document.getElementById('btn-orbit');
const btnSanta = document.getElementById('btn-santa');
const btnFireworks = document.getElementById('btn-fireworks');
const btnTerminal = document.getElementById('btn-terminal');
const btnCloseTerminal = document.getElementById('btn-close-terminal');
const terminalPanel = document.getElementById('vibecode-panel');
const btnZen = document.getElementById('btn-zen');
const btnZenExit = document.getElementById('btn-zen-exit');

const presetGroup = document.getElementById('preset-group');
const lightGroup = document.getElementById('light-group');
const cameraGroup = document.getElementById('camera-group');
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

function syncUIFromState() {
  presetGroup.querySelectorAll('.pill').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.preset === scene.state.preset);
  });
  lightGroup.querySelectorAll('.pill').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.light === scene.state.lightMode);
  });
  btnOrbit.classList.toggle('active', scene.state.autoRotate);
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

btnOrbit.addEventListener('click', () => {
  const next = scene.setAutoRotate(!scene.state.autoRotate);
  syncUIFromState();
  audio.playSwitch();
  showToast(next ? '🔄 已开启 360° 自动环绕视角' : '⏸️ 已暂停自动环绕（仍可鼠标自由拖动）');
  appendLog(`> orbit(${next})`, 'ok');
});

btnSanta.addEventListener('click', () => {
  scene.triggerSanta();
  appendLog('> santa()', 'ok');
});

btnFireworks.addEventListener('click', () => {
  scene.launchFirework(undefined, 3);
  appendLog('> fireworks(3)', 'ok');
});

btnTerminal.addEventListener('click', () => toggleTerminal());
btnCloseTerminal.addEventListener('click', () => toggleTerminal(false));
btnZen.addEventListener('click', () => setZenMode(true));
btnZenExit.addEventListener('click', () => setZenMode(false));

// ===== Camera View Pills =====
cameraGroup.addEventListener('click', (e) => {
  const btn = e.target.closest('.cam-btn');
  if (!btn) return;
  const view = btn.dataset.view;
  scene.setCameraView(view);
  cameraGroup.querySelectorAll('.cam-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.view === view);
  });
  audio.playSwitch();
  appendLog(`> camera("${view}")`, 'ok');
});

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
sliderSnow.addEventListener('change', () => appendLog(`> snow(${sliderSnow.value})`, 'code'));

sliderWind.addEventListener('input', () => {
  const v = Number(sliderWind.value);
  scene.setWind(v);
  valWind.textContent = v;
});
sliderWind.addEventListener('change', () => appendLog(`> wind(${sliderWind.value})`, 'code'));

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
    if (b.dataset.orn !== 'clear') b.classList.toggle('active', b.dataset.orn === orn);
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

  const clean = cmd.replace(/;+$/, '').replace(/^(scene|tree)\./, '');
  const fnMatch = clean.match(/^([a-zA-Z_]+)\s*\((.*)\)$/);
  const spMatch = clean.match(/^([a-zA-Z_]+)(?:\s+(.+))?$/);

  const name = (fnMatch ? fnMatch[1] : spMatch ? spMatch[1] : '').toLowerCase();
  let arg = fnMatch ? fnMatch[2].trim() : (spMatch && spMatch[2] ? spMatch[2].trim() : '');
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
        appendLog(`✓ 3D 氛围预设已切换: ${arg.toLowerCase()}`, 'ok');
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
        appendLog(`✓ 3D 彩灯模式: ${arg.toLowerCase()}`, 'ok');
      } else {
        appendLog('! 可选彩灯: warm | candy | aurora | neon', 'warn');
      }
      break;
    }
    case 'camera':
    case 'cam':
    case 'view': {
      if (scene.setCameraView(arg.toLowerCase())) {
        cameraGroup.querySelectorAll('.cam-btn').forEach((b) => {
          b.classList.toggle('active', b.dataset.view === arg.toLowerCase());
        });
        audio.playSwitch();
        appendLog(`✓ 镜头已平滑移动至: ${arg.toLowerCase()}`, 'ok');
      } else {
        appendLog('! 可选镜头: overview | tree | cabin | snowman | top', 'warn');
      }
      break;
    }
    case 'orbit':
    case 'rotate': {
      const enabled = arg === '' ? !scene.state.autoRotate : (arg !== 'false' && arg !== '0' && arg !== 'off');
      scene.setAutoRotate(enabled);
      syncUIFromState();
      appendLog(`✓ 360° 自动环绕: ${enabled ? '开启' : '暂停'}`, 'ok');
      break;
    }
    case 'snow': {
      const val = arg === '' ? 80 : Number(arg);
      if (!Number.isNaN(val)) {
        scene.setSnow(val);
        syncUIFromState();
        appendLog(`✓ 3D 降雪强度: ${scene.state.snowIntensity}`, 'ok');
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
        appendLog(`✓ 3D 风速: ${scene.state.wind}`, 'ok');
      } else {
        appendLog('! 用法: wind(-80~80)', 'warn');
      }
      break;
    }
    case 'aurora': {
      const enabled = arg === '' ? !scene.state.auroraEnabled : (arg !== 'false' && arg !== '0' && arg !== 'off');
      scene.setAurora(enabled);
      appendLog(`✓ 3D 极光幕布已${enabled ? '开启' : '关闭'}`, 'ok');
      break;
    }
    case 'santa': {
      scene.triggerSanta();
      appendLog('✓ 3D 圣诞老人雪橇起飞！', 'ok');
      break;
    }
    case 'fireworks':
    case 'firework': {
      const count = Math.max(1, Math.min(12, Number(arg) || 3));
      scene.launchFirework(undefined, count);
      appendLog(`✓ 燃放 ${count} 发 3D 球形烟花！`, 'ok');
      break;
    }
    case 'wish':
    case 'lantern': {
      const text = arg || 'Merry Christmas 3D ✨';
      scene.launchWishLantern(text);
      appendLog(`✓ 已放飞 3D 天灯: "${text}"`, 'ok');
      break;
    }
    case 'decorate':
    case 'hang': {
      const count = Math.max(1, Math.min(25, Number(arg) || 8));
      scene.addRandomOrnaments(count);
      appendLog(`✓ 已在 3D 树身环绕挂上 ${count} 个挂件！`, 'ok');
      break;
    }
    case 'clear':
    case 'clearornaments': {
      scene.setOrnamentTool('clear');
      appendLog('✓ 已清空 3D 挂件', 'ok');
      break;
    }
    case 'star':
    case 'starmagic': {
      scene.triggerStarMagic();
      appendLog('✓ 点亮 3D 圣诞星河魔法！', 'ok');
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
      appendLog(`✓ 3D 木屋灯光已${scene.state.cabinLights ? '开启' : '关闭'}`, 'ok');
      break;
    }
    case 'help': {
      appendLog('3D 指令: camera("overview"|"tree"|"cabin"|"snowman"|"top"), orbit(true|false)', 'comment');
      appendLog('preset("cozy"|"aurora"|"cyber"|"blizzard"), lights("warm"|"candy"|"aurora"|"neon")', 'comment');
      appendLog('snow(0~100), wind(-80~80), aurora(true|false), santa(), fireworks(5)', 'comment');
      appendLog('wish("愿望"), decorate(8), clear(), star(), cabin(), music()', 'comment');
      break;
    }
    default: {
      appendLog(`✗ 未知指令 "${cmd}"，输入 help() 查看全部 3D 指令`, 'err');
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
    scene.launchFirework(undefined, 3);
  } else if (k === 'r') {
    const next = scene.setAutoRotate(!scene.state.autoRotate);
    syncUIFromState();
    showToast(next ? '🔄 已开启 360° 自动环绕' : '⏸️ 已暂停自动环绕');
  } else if (k === 'h') {
    setZenMode(!document.body.classList.contains('zen-mode'));
  } else if (k === '`') {
    e.preventDefault();
    toggleTerminal();
  }
});

syncUIFromState();
// Welcoming floating 3D wish lantern on entry
setTimeout(() => {
  scene.launchWishLantern('Merry Christmas 3D ✨');
}, 900);
