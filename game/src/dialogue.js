// The dialogue lines Old Tomas and the room speak. Each line is a speaker and a
// line of text; the game shows one at a time in the dialogue box.
export const LINES = {
  intro: [
    { speaker: 'TOMAS', text: 'The storm took the light, and the ships are out there in the dark. We have one night to put it back.' },
    { speaker: 'TOMAS', text: 'The great lamp needs its lens, and a flame. The spare lens is in the sea chest — if the key still turns.' },
  ],
  lampDark: { speaker: 'TOMAS', text: 'Cold and dark. The lamp needs its lens fitted first — then a flame. The spare lens sleeps in the sea chest.' },
  lampNeedsFlame: { speaker: 'TOMAS', text: 'The lens is in place, catching what little light there is. Now it needs a flame — strike a match to the wick.' },
  lampLit: { speaker: 'TOMAS', text: 'There she burns! The beam is out over the water. The ships will see it now.' },
  chestLocked: { speaker: 'TOMAS', text: 'Locked tight, and the sea air has swollen the wood. The brass key should fit it — try the key on the chest.' },
  chestOpen: [
    { speaker: 'TOMAS', text: 'The spare lens! Still warm from the summer sun, wrapped in sailcloth. I will fit it into the lamp myself.' },
    { speaker: 'TOMAS', text: 'Lens fitted. One thing left: a flame. Strike a match to the lamp, and mind your fingers.' },
  ],
  chestEmpty: { speaker: 'TOMAS', text: 'Nothing left in there but a coil of rope and the smell of salt. The lens is where it belongs now — in the lamp.' },
  windowStorm: { speaker: 'TOMAS', text: 'Rain hammers the glass like thrown gravel. Somewhere out there, ships are waiting for our light.' },
  keeperHintLens: { speaker: 'TOMAS', text: 'The chest, lad. The brass key opens it, and the lens inside belongs in the lamp.' },
  keeperHintFlame: { speaker: 'TOMAS', text: 'Lens is in. Strike a match — the matches in your pocket — and touch it to the lamp.' },
  keeperDone: { speaker: 'TOMAS', text: 'Forty years I kept this light, and tonight it nearly went out. You did well. The ships are safe.' },
  floor: { speaker: '', text: 'Worn floorboards, salt-stained. Forty years of a keeper’s boots have walked them smooth.' },
  won: { speaker: 'TOMAS', text: 'The light is lit. Listen — the storm is still shouting, but the ships can find their way home now.' },
};

/** A tiny queue: say() replaces the line, queue() lines several up. */
export function createDialogue() {
  let current = null;
  let queue = [];
  return {
    get current() { return current; },
    get queued() { return queue.length; },
    say(line) { current = line; queue = []; },
    queueLines(lines) { queue = lines.slice(); current = queue.shift() ?? null; },
    advance() {
      current = queue.shift() ?? null;
      return current !== null;
    },
    clear() { current = null; queue = []; },
  };
}
