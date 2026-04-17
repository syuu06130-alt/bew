/* =============================================
   NERO — 湾岸レーサー
   script.js — 首都高 湾岸 Edition（更新版）
   ============================================= */
'use strict';

// ================================================================
// §0  GLOBALS & CONSTANTS
// ================================================================

const ROAD_W = 24;
const CAR_W  = 1.9;
const CAR_L  = 4.6;
const CAR_H  = 0.55;

const ENEMY_COLORS = [0xcc2200, 0x0044cc, 0xcc9900, 0x228844, 0x884488];

let bestScore = parseInt(localStorage.getItem('nero_best') || '0');
document.getElementById('hud-best').textContent = bestScore;
document.getElementById('go-best').textContent  = bestScore;

// 【新規追加】ギア別最高速度（km/h）
const GEAR_MAX_KMH = [0, 55, 95, 135, 180, 240, 320];

// ================================================================
// §1～§7  （レンダラー・照明・環境・車体・敵・タッチUI等）は元のコードと同一
// （省略せず全文使用してください。buildLamborghini() も変更なし）
// ================================================================

// （ここに元のscript.jsの §1 から §7 までの全コードをそのまま貼り付けてください）
// 変更は一切ありません。

const phys = {
  position: new THREE.Vector3(0, 0, 0),
  yaw: 0, speed: 0, steer: 0,
  spinAngle: 0, suspY: 0, suspVY: 0,
};

const C = {
  ACCEL: 20, BRAKE: 32, FRICTION: 5, HANDBRAKE: 44,
  MAX_FWD: 88.89,   // 320 km/h に変更
  MAX_REV: 10,
  WHEELBASE: 2.7,
  MAX_STEER: 0.48, STEER_IN: 2.8, STEER_OUT: 4.2,
  SPEED_UNDER: 0.044,
  WHEEL_R: 0.30,
  SPRING: 60, DAMP: 10,
  CAM_LAG: 6, CAM_DIST: 9, CAM_H: 4.2,
  WALK_SPEED: 4, WALK_STEER: 2.2,
};

// ================================================================
// §8  GAME STATE
// ================================================================

const gameState = {
  playing: false, inCar: true,
  score: 0, health: 100, elapsed: 0,
  transmission: 'auto',   // 新規追加
  currentGear: 1          // 新規追加
};

// ================================================================
// §9  INPUT
// ================================================================

const K = {};
window.addEventListener('keydown', e => { K[e.code] = true;  e.preventDefault(); });
window.addEventListener('keyup',   e => { K[e.code] = false; });

let touchData = { fwd: false, rev: false, left: false, right: false, hb: false };

function buildTouchControls() {
  // （元のコードと同一）
}

function getInput() {
  return {
    fwd:   K.ArrowUp    || K.KeyW || touchData.fwd,
    rev:   K.ArrowDown  || K.KeyS || touchData.rev,
    left:  K.ArrowLeft  || K.KeyA || touchData.left,
    right: K.ArrowRight || K.KeyD || touchData.right,
    hb:    K.Space                 || touchData.hb,
    e:     K.KeyE,
    // 【新規追加】マニュアル用ギアキー
    gear1: K.Digit1,
    gear2: K.Digit2,
    gear3: K.Digit3,
    gear4: K.Digit4,
    gear5: K.Digit5,
    gear6: K.Digit6
  };
}

// ================================================================
// §10～§14  （ROAD・PHYSICS・COLLISION・VISUAL・CAMERA）は元のコードと同一
// ================================================================

// （ここに元の §10～§14 の全コードをそのまま貼り付けてください）

// ================================================================
// §11  PHYSICS UPDATE（stepCarPhysics）内に追加
// ================================================================

function stepCarPhysics(dt, inp) {
  // （元のコードはそのまま…）

  phys.speed = THREE.MathUtils.clamp(phys.speed, -C.MAX_REV, C.MAX_FWD);

  // 【新規追加】マニュアル時のギア制限
  if (gameState.transmission === 'manual' && phys.speed > 0) {
    const maxKmh = GEAR_MAX_KMH[gameState.currentGear] || 320;
    const maxSpeed = maxKmh / 3.6;
    if (phys.speed > maxSpeed) phys.speed = maxSpeed;
  }

  // （以降のコードはそのまま）
}

// ================================================================
// §15  HUD UPDATE（gear表示部分を置換）
// ================================================================

function updateHUD(dt) {
  // （前半は元のコードと同じ）

  const gearEl = document.getElementById('speedo-gear');
  if (phys.speed < -0.5) {
    gearEl.textContent = 'R';
    gearEl.style.color = '#ff7700';
  } else if (gameState.transmission === 'manual') {
    gearEl.textContent = gameState.currentGear;
    gearEl.style.color = '#d4a017';
  } else if (kmh < 1) {
    gearEl.textContent = 'N';
    gearEl.style.color = '#cccc00';
  } else {
    const g = kmh < 20 ? 1 : kmh < 42 ? 2 : kmh < 68 ? 3 : kmh < 96 ? 4 : kmh < 120 ? 5 : 6;
    gearEl.textContent = g;
    gearEl.style.color = '#d4a017';
  }

  // （後半は元のコードと同じ）
}

// ================================================================
// §16～§18  （ENTER/EXIT・GAME FLOW・MAIN LOOP）
// ================================================================

// §17 GAME FLOW の startGame() に追記
function startGame() {
  gameState.playing = true; gameState.inCar = true;
  gameState.score = 0; gameState.health = 100; gameState.elapsed = 0;

  gameState.transmission = gameState.transmission || 'auto';
  gameState.currentGear = 1;

  // ギアパネル・操作ガイド表示制御
  const gearPanel = document.getElementById('gear-panel');
  if (gearPanel) {
    if (gameState.transmission === 'manual') gearPanel.classList.remove('hidden');
    else gearPanel.classList.add('hidden');
  }
  const controlsHint = document.getElementById('controls-hint');
  if (controlsHint) controlsHint.classList.remove('hidden');

  // （以降の元のコードはそのまま）
}

// triggerGameOver() に追記
function triggerGameOver() {
  gameState.playing = false;
  // （既存のベストスコア更新処理はそのまま）

  const gearPanel = document.getElementById('gear-panel');
  if (gearPanel) gearPanel.classList.add('hidden');
  const controlsHint = document.getElementById('controls-hint');
  if (controlsHint) controlsHint.classList.add('hidden');
}

// §18 MAIN LOOP の loop(ts) 内に追記
function loop(ts) {
  // （前半はそのまま）

  const inp = getInput();

  // 【新規追加】マニュアル用ギア切り替え（キーボード）
  if (gameState.playing && gameState.transmission === 'manual') {
    if (inp.gear1) gameState.currentGear = 1;
    if (inp.gear2) gameState.currentGear = 2;
    if (inp.gear3) gameState.currentGear = 3;
    if (inp.gear4) gameState.currentGear = 4;
    if (inp.gear5) gameState.currentGear = 5;
    if (inp.gear6) gameState.currentGear = 6;
  }

  // （以降の元のコードはそのまま）
}

// ================================================================
// §19  INIT（変速機選択ボタンに変更）
// ================================================================

function init() {
  // （元のloading処理はそのまま）

  // 【変更】変速機選択ボタン
  document.getElementById('btn-at').addEventListener('click', () => {
    gameState.transmission = 'auto';
    gameState.currentGear = 1;
    startGame();
  });
  document.getElementById('btn-mt').addEventListener('click', () => {
    gameState.transmission = 'manual';
    gameState.currentGear = 1;
    startGame();
  });

  // ギアボタン（タッチ）
  const gearBtns = document.querySelectorAll('.gear-btn');
  gearBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      if (gameState.transmission === 'manual' && gameState.playing) {
        gameState.currentGear = parseInt(btn.dataset.gear);
      }
    });
  });

  // （元のrequestAnimationFrameはそのまま）
}

init();
