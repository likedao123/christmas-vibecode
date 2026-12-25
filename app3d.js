import { ChristmasScene3D } from './scene3d.js';

/**
 * app3d.js — Wires Spaceship Cabin UI, Mobile Virtual Joystick, Audio & VibeCode REPL
 */
const canvas = document.getElementById('scene');
const toastLayer = document.getElementById('toast-layer');
const codeLog = document.getElementById('code-log');
const crosshairDot = document.getElementById('crosshair-dot');
const targetHint = document.getElementById('target-hint');

const audio = new window.ChristmasAudio();

function showToast(msg) {
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = msg;
  toastLayer.appendChild(el);
  setTimeout(() => el.remove(), 3600);
}

function appendLog(text, type = 'code') {
  const line = document.createElement('div');
  line.className = `log-line ${type}`;
  line.textContent = text;
  codeLog.appendChild(line);
  while (codeLog.children.length > 40) codeLog.removeChild(codeLog.firstChild);
  codeLog.scrollTop = codeLog.scrollHeight;
}

// UI Elements
const btnZeroG = document.getElementById('btn-zerog');
const btnSpacewalk = document.getElementById('btn-spacewalk');
const spaceIcon = document.getElementById('space-icon');
const spaceLabel = document.getElementById('space-label');
const btnShake = document.getElementById('btn-shake');
const btnMusic = document.getElementById('btn-music');
const musicIcon = document.getElementById('music-icon');
const btnFps = document.getElementById('btn-fps');
const btnTerminal = document.getElementById('btn-terminal');
const btnCloseTerminal = document.getElementById('btn-close-terminal');
const terminalPanel = document.getElementById('vibecode-panel');
const btnZen = document.getElementById('btn-zen');
const btnZenExit = document.getElementById('btn-zen-exit');

const presetGroup = document.getElementById('preset-group');
const btnParty = document.getElementById('btn-party');
const btnSanta = document.getElementById('btn-santa');
const replForm = document.getElementById('repl-form');
const replInput = document.getElementById('repl-input');
const quickSnippets = document.getElementById('quick-snippets');

const btnFlyUp = document.getElementById('btn-fly-up');
const btnFlyDown = document.getElementById('btn-fly-down');
const btnAct = document.getElementById('btn-act');

function syncUI() {
  btnZeroG.classList.toggle('active', scene.state.zeroG);
  btnSpacewalk.classList.toggle('active', scene.state.inSpace);
  spaceIcon.textContent = scene.state.inSpace ? '🏠' : '🚀';
  spaceLabel.textContent = scene.state.inSpace ? '返回舱内' : '穿出舷窗';

  const showFlightBtns = scene.state.inSpace || scene.state.zeroG;
  btnFlyUp.classList.toggle('hidden', !showFlightBtns);
  btnFlyDown.classList.toggle('hidden', !showFlightBtns);

  presetGroup.querySelectorAll('.pill').forEach((b) => {
    b.classList.toggle('active', b.dataset.preset === scene.state.preset);
  });
}

const scene = new ChristmasScene3D(canvas, audio, {
  onToast: showToast,
  onAction: (codeStr) => appendLog(`> ${codeStr}`, 'code'),
  onStateChange: syncUI,
  onPointerLockChange: (locked) => {
    btnFps.classList.toggle('active', locked);
    if (locked) showToast('🎯 已锁定鼠标 FPS 视角（按 ESC 退出）');
  },
  onTargetChange: (label) => {
    crosshairDot.classList.toggle('active', Boolean(label));
    if (label) {
      targetHint.textContent = label;
      targetHint.classList.remove('hidden');
    } else {
      targetHint.classList.add('hidden');
    }
  }
});

// ===== Top & Bottom Button Events =====
btnZeroG.addEventListener('click', () => {
  scene.setZeroG(!scene.state.zeroG);
  appendLog(`> zeroG(${scene.state.zeroG})`, 'ok');
});

btnSpacewalk.addEventListener('click', () => {
  scene.toggleSpacewalk();
  appendLog(`> ${scene.state.inSpace ? 'space()' : 'cabin()'}`, 'ok');
});

btnShake.addEventListener('click', () => {
  scene.shakeTree();
});

btnMusic.addEventListener('click', () => {
  const playing = audio.toggleMusic();
  btnMusic.classList.toggle('playing', playing);
  musicIcon.textContent = playing ? '🎵' : '🔇';
  showToast(playing ? '🎵 飞船圣诞八音盒旋律已开启' : '🔇 八音盒已静音');
});

btnFps.addEventListener('click', () => scene.togglePointerLock());

function toggleTerminal(force) {
  const show = force !== undefined ? force : terminalPanel.classList.contains('collapsed');
  terminalPanel.classList.toggle('collapsed', !show);
  btnTerminal.classList.toggle('active', show);
}
btnTerminal.addEventListener('click', () => toggleTerminal());
btnCloseTerminal.addEventListener('click', () => toggleTerminal(false));

function setZen(enabled) {
  document.body.classList.toggle('zen-mode', enabled);
  btnZenExit.classList.toggle('hidden', !enabled);
}
btnZen.addEventListener('click', () => setZen(true));
btnZenExit.addEventListener('click', () => setZen(false));

presetGroup.addEventListener('click', (e) => {
  const btn = e.target.closest('.pill');
  if (!btn) return;
  scene.setPreset(btn.dataset.preset);
  syncUI();
  audio.playSwitch();
  appendLog(`> ship.preset("${btn.dataset.preset}")`, 'ok');
});

btnParty.addEventListener('click', () => {
  scene.popAllParty();
  appendLog('> party()', 'ok');
});

btnSanta.addEventListener('click', () => {
  scene.triggerSanta();
  appendLog('> santa()', 'ok');
});

// ===== Mobile Virtual Joystick =====
const joyZone = document.getElementById('joystick-zone');
const joyKnob = document.getElementById('joystick-knob');
let joyPointerId = null;
let joyCenter = { x: 0, y: 0 };
const maxRadius = 36;

joyZone.addEventListener('pointerdown', (e) => {
  e.stopPropagation();
  joyPointerId = e.pointerId;
  joyZone.setPointerCapture(e.pointerId);
  const rect = joyZone.getBoundingClientRect();
  joyCenter = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
  updateJoy(e.clientX, e.clientY);
});

joyZone.addEventListener('pointermove', (e) => {
  if (e.pointerId !== joyPointerId) return;
  e.stopPropagation();
  updateJoy(e.clientX, e.clientY);
});

const resetJoy = (e) => {
  if (e.pointerId !== joyPointerId) return;
  joyPointerId = null;
  joyKnob.style.transform = 'translate(0px, 0px)';
  scene.setMoveInput(0, 0);
};
joyZone.addEventListener('pointerup', resetJoy);
joyZone.addEventListener('pointercancel', resetJoy);

function updateJoy(cx, cy) {
  let dx = cx - joyCenter.x;
  let dy = cy - joyCenter.y;
  const dist = Math.hypot(dx, dy);
  if (dist > maxRadius) {
    dx = (dx / dist) * maxRadius;
    dy = (dy / dist) * maxRadius;
  }
  joyKnob.style.transform = `translate(${dx}px, ${dy}px)`;
  scene.setMoveInput(dx / maxRadius, -dy / maxRadius);
}

// Mobile Action & Vertical Flight Hold Buttons
btnAct.addEventListener('click', () => scene.triggerCenterAction());

const bindVertHold = (btn, dir) => {
  const start = (e) => { e.preventDefault(); scene.setVerticalInput(dir); };
  const stop = () => scene.setVerticalInput(0);
  btn.addEventListener('pointerdown', start);
  btn.addEventListener('pointerup', stop);
  btn.addEventListener('pointercancel', stop);
  btn.addEventListener('pointerleave', stop);
};
bindVertHold(btnFlyUp, 1);
bindVertHold(btnFlyDown, -1);

// ===== VibeCode REPL =====
function runVibeCommand(raw) {
  const cmd = raw.trim();
  if (!cmd) return;
  appendLog(`> ${cmd}`, 'code');
  const clean = cmd.replace(/;+$/, '').replace(/^(ship|scene|tree)\./, '');
  const fnMatch = clean.match(/^([a-zA-Z_]+)\s*\((.*)\)$/);
  const spMatch = clean.match(/^([a-zA-Z_]+)(?:\s+(.+))?$/);
  const name = (fnMatch ? fnMatch[1] : spMatch ? spMatch[1] : '').toLowerCase();
  let arg = fnMatch ? fnMatch[2].trim() : (spMatch && spMatch[2] ? spMatch[2].trim() : '');
  if ((arg.startsWith('"') && arg.endsWith('"')) || (arg.startsWith("'") && arg.endsWith("'"))) {
    arg = arg.slice(1, -1);
  }

  switch (name) {
    case 'zerog':
    case 'gravity': {
      const next = arg === '' ? !scene.state.zeroG : (arg !== 'false' && arg !== '0' && arg !== 'off');
      scene.setZeroG(next);
      appendLog(`✓ 全舱失重: ${next ? '开启' : '关闭'}`, 'ok');
      break;
    }
    case 'space':
    case 'spacewalk':
      scene.toggleSpacewalk(true);
      appendLog('✓ 已穿出舷窗进入深空！', 'ok');
      break;
    case 'cabin':
    case 'home':
      scene.toggleSpacewalk(false);
      appendLog('✓ 已返回暖琥珀生活舱！', 'ok');
      break;
    case 'shake':
      scene.shakeTree();
      appendLog('✓ 摇晃圣诞树，铃铛叮咚掉落！', 'ok');
      break;
    case 'blanket':
    case 'bed':
      scene.toggleBlanket();
      break;
    case 'drawer': {
      const idx = Math.max(0, Math.min(2, Number(arg) || 0));
      scene.toggleDrawer(idx);
      break;
    }
    case 'party':
      scene.popAllParty();
      appendLog('✓ 开启全舱失重圣诞狂欢！', 'ok');
      break;
    case 'santa':
      scene.triggerSanta();
      appendLog('✓ 太空圣诞老人起飞！', 'ok');
      break;
    case 'preset': {
      if (scene.setPreset(arg.toLowerCase())) {
        syncUI();
        appendLog(`✓ 舱内氛围: ${arg.toLowerCase()}`, 'ok');
      } else {
        appendLog('! 可选: amber | aurora | cyber | cozy', 'warn');
      }
      break;
    }
    case 'lights': {
      if (scene.setLightMode(arg.toLowerCase())) {
        appendLog(`✓ 彩灯模式: ${arg.toLowerCase()}`, 'ok');
      } else {
        appendLog('! 可选: warm | candy | aurora | neon', 'warn');
      }
      break;
    }
    case 'music': {
      const playing = audio.toggleMusic();
      btnMusic.classList.toggle('playing', playing);
      musicIcon.textContent = playing ? '🎵' : '🔇';
      appendLog(`✓ 八音盒: ${playing ? '播放中' : '静音'}`, 'ok');
      break;
    }
    case 'help':
      appendLog('指令: zeroG(), space(), cabin(), shake(), blanket(), drawer(0~2)', 'comment');
      appendLog('party(), santa(), preset("amber"|"aurora"|"cyber"|"cozy"), music()', 'comment');
      break;
    default:
      appendLog(`✗ 未知指令 "${cmd}"，输入 help() 查看全部指令`, 'err');
  }
}

replForm.addEventListener('submit', (e) => {
  e.preventDefault();
  runVibeCommand(replInput.value);
  replInput.value = '';
});

quickSnippets.addEventListener('click', (e) => {
  const chip = e.target.closest('.snippet-chip');
  if (chip) runVibeCommand(chip.dataset.cmd);
});

// ===== Keyboard Shortcuts =====
window.addEventListener('keydown', (e) => {
  const tag = document.activeElement && document.activeElement.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA') return;
  const k = e.key.toLowerCase();
  if (k === 'g') scene.setZeroG(!scene.state.zeroG);
  else if (k === 'p') scene.toggleSpacewalk();
  else if (k === 'm') {
    const playing = audio.toggleMusic();
    btnMusic.classList.toggle('playing', playing);
    musicIcon.textContent = playing ? '🎵' : '🔇';
    showToast(playing ? '🎵 飞船圣诞八音盒旋律已开启' : '🔇 八音盒已静音');
  } else if (k === 'l') scene.togglePointerLock();
  else if (k === 'h') setZen(!document.body.classList.contains('zen-mode'));
  else if (k === '`') { e.preventDefault(); toggleTerminal(); }
});

syncUI();
setTimeout(() => {
  showToast('🎄 欢迎登上深空暖琥珀圣诞飞船！试着点礼盒、小球、被子、抽屉，或直接穿过舷窗飞向地球 🚀');
}, 600);
