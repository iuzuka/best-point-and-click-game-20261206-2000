// Boot and the one loop: input is read every frame, the world advances in fixed
// 1/60 s steps (several in a slow frame, none in a fast one), and the renderer
// paints what is there. The game moves between four screens: title, play, paused
// and won.
//
// ?seed=N fixes the storm. ?shot=start|play|chest|end (with &seed=N) stages that
// scene instead of running the loop, paints it twice and sets window.__shotReady
// for a screenshot.
import { BEST_KEY, STEP } from './config.js';
import { createRandom } from './random.js';
import { createWorld, EVENT_LIGHT, EVENT_PICK, EVENT_TALK, EVENT_UNLOCK, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WON } from './world.js';
import { ACTION_CONFIRM, ACTION_PAUSE, ACTION_RESTART, createInput } from './input.js';
import { createRenderer } from './render.js';
import { createSound } from './sound.js';
import { stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall (a hidden tab) is dropped, not replayed. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);
const sound = createSound();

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
    // Storage can be off (private windows): the best then lasts this visit only.
  }
}

function playSound(event) {
  if (event & EVENT_LIGHT) sound.light();
  else if (event & EVENT_UNLOCK) sound.unlock();
  else if (event & EVENT_PICK) sound.pick();
  else if (event & EVENT_TALK) sound.talk();
}

function runShot(name) {
  const scene = stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world.state, scene.screen, world.dialogue, world.rain, readBest());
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

  function announce(message) {
    status.textContent = message;
  }

  function endGame() {
    screen = SCREEN_WON;
    const clicks = world.state.clicks;
    if (best === 0 || clicks < best) {
      best = clicks;
      world.state.best = best;
      saveBest(best);
    }
    announce(`The light is lit. ${clicks} clicks.`);
  }

  function handleClick() {
    const point = input.takeClick();
    if (!point) return;
    if (screen === SCREEN_TITLE) {
      playSound(world.start());
      screen = SCREEN_PLAY;
      announce('Playing. Light the lamp before dawn.');
      return;
    }
    if (screen === SCREEN_WON) return;
    if (screen === SCREEN_PAUSED) {
      screen = SCREEN_PLAY;
      announce('Playing.');
      return;
    }
    // Dialogue box first: a click there advances the keeper's lines.
    if (world.dialogue.current && input.hitDialogue(point)) {
      if (!world.dialogue.advance()) world.dialogue.clear();
      return;
    }
    const slot = input.hitSlot(point);
    if (slot) {
      playSound(world.select(slot));
      return;
    }
    const hotspot = input.hitHotspot(point);
    if (hotspot) {
      const event = world.useOn(hotspot);
      playSound(event);
      if (world.state.screen === SCREEN_WON) endGame();
      return;
    }
    playSound(world.lookAtFloor());
  }

  function handleActions() {
    const actions = input.takeActions();
    const digit = input.takeDigit();
    if (digit && screen === SCREEN_PLAY) playSound(world.select(digit));
    if (actions & ACTION_RESTART && (screen === SCREEN_WON || screen === SCREEN_PAUSED)) {
      world.reset();
      screen = SCREEN_TITLE;
      announce('The Keeper’s Last Light. Press Space or click to start.');
      return;
    }
    if (actions & ACTION_CONFIRM && screen === SCREEN_TITLE) {
      playSound(world.start());
      screen = SCREEN_PLAY;
      announce('Playing. Light the lamp before dawn.');
    } else if (actions & ACTION_PAUSE && screen === SCREEN_PLAY) {
      screen = SCREEN_PAUSED;
      announce('Paused.');
    } else if (actions & (ACTION_PAUSE | ACTION_CONFIRM) && screen === SCREEN_PAUSED) {
      screen = SCREEN_PLAY;
      announce('Playing.');
    }
  }

  function hover() {
    const point = input.hover;
    world.state.hovered = screen === SCREEN_PLAY ? input.hitHotspot(point) : null;
    canvas.style.cursor = world.state.hovered ? 'pointer' : 'default';
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    handleActions();
    handleClick();
    hover();
    if (screen === SCREEN_PLAY || screen === SCREEN_WON) {
      while (accumulator >= STEP && (screen === SCREEN_PLAY || screen === SCREEN_WON)) {
        world.step(STEP);
        accumulator -= STEP;
      }
    } else {
      accumulator = 0;
    }
    world.state.best = best;
    renderer.draw(world.state, screen, world.dialogue, world.rain, best);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && screen === SCREEN_PLAY) {
      screen = SCREEN_PAUSED;
      announce('Paused.');
    }
  });

  announce('The Keeper’s Last Light. Press Space or click to start.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
