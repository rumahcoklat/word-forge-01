// Word Forge — boot and the one loop. The forge advances in fixed 1/60 s steps
// while the round runs; input is read every frame and routed by screen. Four
// screens: title (the how-to-play panel), play, paused and round over.
//
// ?seed=N fixes the dealt tray. ?shot=start|play|end (with &seed=N) stages
// that scene instead of running the loop, paints it twice and sets
// window.__shotReady for a screenshot.
import { BEST_KEY, STEP } from './config.js';
import { createRandom } from './random.js';
import { createForge, EVENT_OVER } from './forge.js';
import {
  ACTION_CLEAR,
  ACTION_CONFIRM,
  ACTION_HINT,
  ACTION_PAUSE,
  ACTION_RESTART,
  createInput,
} from './input.js';
import {
  createRenderer,
  hitTest,
  SCREEN_OVER,
  SCREEN_PAUSED,
  SCREEN_PLAY,
  SCREEN_TITLE,
} from './render.js';
import { stageShot } from './shots.js';

const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const forge = createForge(createRandom(seed));
const renderer = createRenderer(canvas);

function fitCanvas() {
  // One canvas pixel per CSS pixel: the renderer lays out in CSS pixels, and a
  // 1280×720 window screenshots at exactly 1280×720.
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best score then lasts this visit only.
  }
}

function runShot(name) {
  const scene = stageShot(name, forge);
  let painted = 0;
  function paint() {
    renderer.draw(forge.state, scene.screen, scene.best);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas);
  let screen = SCREEN_TITLE;
  let best = readBest();
  let accumulator = 0;
  let last = performance.now();
  // A test hook, like the starter's window.__shotReady: automated play-throughs
  // read the forge's state through it. The game never reads it back.
  window.__wordForge = forge;

  // Screen readers (and anyone watching the page's text) hear the screen changes and each forge.
  function announce(message) {
    status.textContent = message;
  }

  function startGame() {
    forge.reset();
    accumulator = 0;
    screen = SCREEN_PLAY;
    announce('Playing. Forge two halves into a compound word.');
  }

  function endGame() {
    screen = SCREEN_OVER;
    if (forge.state.score > best) {
      best = forge.state.score;
      forge.state.newBest = true;
      saveBest(best);
    }
    announce(`Time's up. Score ${forge.state.score}. ${forge.state.forgedCount} words forged. Best ${best}.`);
  }

  function handleClicks() {
    const w = canvas.width;
    const h = canvas.height;
    for (const click of input.takeClicks()) {
      const hit = hitTest(screen, click.x, click.y, w, h, forge.state.tray.length);
      if (hit === null) continue;
      if (hit.kind === 'start') startGame();
      else if (hit.kind === 'again') startGame();
      else if (hit.kind === 'tile') {
        const tile = forge.state.tray[hit.index];
        if (tile !== undefined) forge.select(tile.id);
      } else if (hit.kind === 'forge') {
        const result = forge.forge();
        if (result === 'good' || result === 'level') announce(forge.state.message);
        else if (result === 'bad') announce(forge.state.message);
      } else if (hit.kind === 'hint') {
        if (forge.hint()) announce(forge.state.hint);
      }
    }
  }

  function handleActions() {
    const actions = input.takeActions();
    // Number keys first: a player who taps 6, 7, Enter in one burst expects
    // the two halves to be picked before Enter forges them.
    for (const index of input.takeTileKeys()) {
      if (screen !== SCREEN_PLAY) continue;
      const tile = forge.state.tray[index];
      if (tile !== undefined) forge.select(tile.id);
    }
    if (actions & ACTION_CONFIRM) {
      if (screen === SCREEN_TITLE || screen === SCREEN_OVER) startGame();
      else if (screen === SCREEN_PLAY) {
        const result = forge.forge();
        if (result !== 'none') announce(forge.state.message);
      }
    }
    if (actions & ACTION_PAUSE) {
      if (screen === SCREEN_PLAY) screen = SCREEN_PAUSED;
      else if (screen === SCREEN_PAUSED) screen = SCREEN_PLAY;
    }
    if (actions & ACTION_HINT && screen === SCREEN_PLAY) {
      if (forge.hint()) announce(forge.state.hint);
    }
    if (actions & ACTION_RESTART && (screen === SCREEN_OVER || screen === SCREEN_PAUSED)) startGame();
    if (actions & ACTION_CLEAR && screen === SCREEN_PLAY) {
      forge.state.selected = [];
    }
  }

  function frame(now) {
    const elapsed = Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    handleClicks();
    handleActions();
    if (screen === SCREEN_PLAY) {
      accumulator += elapsed;
      while (accumulator >= STEP) {
        accumulator -= STEP;
        if (forge.step(STEP) & EVENT_OVER) {
          endGame();
          break;
        }
      }
    }
    renderer.draw(forge.state, screen, best);
    requestAnimationFrame(frame);
  }

  window.addEventListener('resize', fitCanvas);
  fitCanvas();
  renderer.draw(forge.state, screen, best);
  requestAnimationFrame(frame);
}

fitCanvas();
if (shot !== null) runShot(shot);
else runGame();
