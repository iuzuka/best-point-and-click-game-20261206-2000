// Input only: mouse and keyboard in, actions out. Hit-testing is against the
// hotspot boxes and the inventory slots, in playfield coordinates.
import { DIALOGUE_BOX, HOTSPOTS, INVENTORY_BAR, SLOT } from './config.js';

export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;
export const ACTION_RESTART = 4;

export function createInput(canvas) {
  let actions = 0;
  let click = null;
  let hover = { x: -1, y: -1 };
  let keys = new Set();

  function toField(event) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = 1280 / rect.width;
    const scaleY = 720 / rect.height;
    return {
      x: (event.clientX - rect.left) * scaleX,
      y: (event.clientY - rect.top) * scaleY,
    };
  }

  canvas.addEventListener('pointermove', (event) => {
    hover = toField(event);
  });
  canvas.addEventListener('pointerdown', (event) => {
    click = toField(event);
  });
  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    keys.add(event.key.toLowerCase());
    if (event.key === ' ' || event.key === 'Enter') actions |= ACTION_CONFIRM;
    if (event.key === 'Escape') actions |= ACTION_PAUSE;
    if (event.key.toLowerCase() === 'r') actions |= ACTION_RESTART;
  });
  window.addEventListener('keyup', (event) => {
    keys.delete(event.key.toLowerCase());
  });

  function takeActions() {
    const taken = actions;
    actions = 0;
    return taken;
  }

  function takeClick() {
    const taken = click;
    click = null;
    return taken;
  }

  function hitHotspot(point) {
    for (const name of Object.keys(HOTSPOTS)) {
      const box = HOTSPOTS[name];
      if (point.x >= box.x && point.x <= box.x + box.w && point.y >= box.y && point.y <= box.y + box.h) return name;
    }
    return null;
  }

  function hitSlot(point) {
    const bar = INVENTORY_BAR;
    if (point.y < bar.y + 7 || point.y > bar.y + 7 + SLOT.h) return null;
    const items = ['key', 'matches'];
    for (let i = 0; i < items.length; i += 1) {
      const sx = bar.x + 130 + i * (SLOT.w + SLOT.gap);
      if (point.x >= sx && point.x <= sx + SLOT.w) return items[i];
    }
    return null;
  }

  function hitDialogue(point) {
    const box = DIALOGUE_BOX;
    return point.x >= box.x && point.x <= box.x + box.w && point.y >= box.y && point.y <= box.y + box.h;
  }

  function takeDigit() {
    if (keys.has('1')) { keys.delete('1'); return 'key'; }
    if (keys.has('2')) { keys.delete('2'); return 'matches'; }
    return null;
  }

  return { takeActions, takeClick, takeDigit, hitHotspot, hitSlot, hitDialogue, get hover() { return hover; } };
}
