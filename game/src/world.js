// The world: everything the game remembers, and every verb the player can do.
// Screens: title, play, paused, won. The puzzle is a short chain — fit the spare
// lens from the sea chest into the great lamp, then light it with a match.
import { createDialogue, LINES } from './dialogue.js';
import { createRandom } from './random.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_WON = 'won';

/** What the player did last, so the renderer can flash a hotspot and the sound can answer. */
export const EVENT_NONE = 0;
export const EVENT_PICK = 1;
export const EVENT_UNLOCK = 2;
export const EVENT_LIGHT = 4;
export const EVENT_TALK = 8;

export function createWorld(seed) {
  const random = createRandom(seed);
  // Rain is seeded once: the same seed always draws the same storm.
  const rain = [];
  for (let i = 0; i < 90; i += 1) {
    rain.push({ x: random() * 1280, y: random() * 720, speed: 420 + random() * 260, len: 14 + random() * 18 });
  }
  const lightningAt = 3 + random() * 5;

  const dialogue = createDialogue();
  const state = {
    screen: SCREEN_TITLE,
    time: 0,
    clicks: 0,
    startedAt: 0,
    wonAt: 0,
    chestOpen: false,
    lensFitted: false,
    lampLit: false,
    selected: null,
    hovered: null,
    flash: null,
    flashUntil: 0,
    lightning: 0,
    nextLightning: lightningAt,
    beamAngle: -0.5,
    best: 0,
  };

  function reset() {
    state.screen = SCREEN_TITLE;
    state.time = 0;
    state.clicks = 0;
    state.startedAt = 0;
    state.wonAt = 0;
    state.chestOpen = false;
    state.lensFitted = false;
    state.lampLit = false;
    state.selected = null;
    state.hovered = null;
    state.flash = null;
    state.flashUntil = 0;
    state.lightning = 0;
    state.nextLightning = lightningAt;
    state.beamAngle = -0.5;
    dialogue.clear();
  }

  function start() {
    reset();
    state.screen = SCREEN_PLAY;
    state.startedAt = state.time;
    dialogue.queueLines(LINES.intro);
    return EVENT_TALK;
  }

  function win() {
    state.lampLit = true;
    state.wonAt = state.time;
    state.screen = SCREEN_WON;
    dialogue.say(LINES.won);
    return EVENT_LIGHT;
  }

  /** Use the selected inventory item on a hotspot, or examine the hotspot bare-handed. */
  function useOn(hotspot) {
    state.clicks += 1;
    state.flash = hotspot;
    state.flashUntil = state.time + 0.6;
    if (hotspot === 'lamp') return useLamp();
    if (hotspot === 'chest') return useChest();
    if (hotspot === 'window') {
      state.lightning = 0.35;
      dialogue.say(LINES.windowStorm);
      return EVENT_TALK;
    }
    if (hotspot === 'keeper') return talkToKeeper();
    return EVENT_NONE;
  }

  function useLamp() {
    if (state.lampLit) {
      dialogue.say(LINES.lampLit);
      return EVENT_TALK;
    }
    if (!state.lensFitted) {
      dialogue.say(LINES.lampDark);
      return EVENT_TALK;
    }
    if (state.selected === 'matches') {
      state.selected = null;
      return win();
    }
    dialogue.say(LINES.lampNeedsFlame);
    return EVENT_TALK;
  }

  function useChest() {
    if (state.chestOpen) {
      dialogue.say(LINES.chestEmpty);
      return EVENT_TALK;
    }
    if (state.selected === 'key') {
      state.chestOpen = true;
      state.lensFitted = true;
      state.selected = null;
      dialogue.queueLines(LINES.chestOpen);
      return EVENT_UNLOCK;
    }
    dialogue.say(LINES.chestLocked);
    return EVENT_TALK;
  }

  function talkToKeeper() {
    if (state.lampLit) dialogue.say(LINES.keeperDone);
    else if (state.lensFitted) dialogue.say(LINES.keeperHintFlame);
    else dialogue.say(LINES.keeperHintLens);
    return EVENT_TALK;
  }

  function lookAtFloor() {
    state.clicks += 1;
    dialogue.say(LINES.floor);
    return EVENT_TALK;
  }

  function select(item) {
    state.selected = state.selected === item ? null : item;
    return EVENT_PICK;
  }

  /** Fixed-step update: rain falls, lightning comes and goes, the lit beam sweeps. */
  function step(dt) {
    state.time += dt;
    for (const drop of rain) {
      drop.y += drop.speed * dt;
      drop.x += drop.speed * dt * 0.18;
      if (drop.y > 720) { drop.y = -20; drop.x = Math.random() * 1280; }
    }
    if (state.lightning > 0) state.lightning = Math.max(0, state.lightning - dt);
    else {
      state.nextLightning -= dt;
      if (state.nextLightning <= 0) {
        state.lightning = 0.3;
        state.nextLightning = 4 + Math.random() * 6;
      }
    }
    if (state.lampLit) state.beamAngle += dt * 0.35;
    if (state.flash && state.time > state.flashUntil) state.flash = null;
  }

  return {
    state,
    dialogue,
    rain,
    reset,
    start,
    win,
    useOn,
    lookAtFloor,
    select,
    step,
  };
}
