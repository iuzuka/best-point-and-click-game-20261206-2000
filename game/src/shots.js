// The screenshot scenes behind ?shot=start|play|chest|end. Each one stages a real
// state of the game — the same verbs a player uses, called in the same order —
// then freezes time, so the frame is what a short game really looks like and the
// same seed always gives the same frame.
import { SCREEN_PLAY, SCREEN_WON } from './world.js';

/**
 * Set `world` to the named scene and return the screen to draw over it.
 * start: the title over the untouched room. play: mid-game, the lens fitted,
 * the matches selected, the keeper mid-hint. chest: the chest just opened.
 * end: the lamp lit and the win panel up.
 */
export function stageShot(name, world) {
  const { state, dialogue } = world;
  world.reset();
  world.start();
  state.time = 2.0;
  state.startedAt = 0;
  if (name === 'play') {
    world.select('key');
    world.useOn('chest');
    world.select('matches');
    state.time = 2.0;
    return { screen: SCREEN_PLAY };
  }
  if (name === 'chest') {
    world.select('key');
    world.useOn('chest');
    // Show the second line of the chest moment: the lens is fitted, a flame is next.
    dialogue.advance();
    state.time = 2.0;
    return { screen: SCREEN_PLAY };
  }
  if (name === 'end') {
    world.select('key');
    world.useOn('chest');
    world.select('matches');
    world.useOn('lamp');
    state.time = 6.0;
    state.beamAngle = -0.35;
    state.startedAt = 0;
    state.wonAt = 6.0;
    state.clicks = 2;
    dialogue.clear();
    return { screen: SCREEN_WON };
  }
  // start (and any other name): the title over the room, intro line queued away.
  world.reset();
  state.time = 2.0;
  dialogue.clear();
  return { screen: 'title' };
}
