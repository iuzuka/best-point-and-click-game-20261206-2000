// Every tuning number, colour and layout box in one place. The playfield is a fixed
// 1280x720 logical area; the renderer scales it to the window, so no rule below
// depends on the screen size.
export const FIELD = { width: 1280, height: 720 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** Hotspot rectangles in playfield coordinates: lamp, sea chest, storm window. */
export const HOTSPOTS = {
  lamp: { x: 560, y: 150, w: 160, h: 330, label: 'The Great Lamp' },
  chest: { x: 1010, y: 470, w: 190, h: 130, label: 'The Sea Chest' },
  window: { x: 60, y: 90, w: 230, h: 300, label: 'The Storm Window' },
  keeper: { x: 330, y: 260, w: 130, h: 300, label: 'Old Tomas' },
};

/** Inventory slots: the strip always holds exactly these two objects. */
export const INVENTORY = {
  key: { name: 'Brass Key', hint: 'Unlocks the sea chest' },
  matches: { name: 'Box of Matches', hint: 'Lights the great lamp' },
};

export const PALETTE = {
  wall: '#3a2f28',
  wallDark: '#2c231d',
  floor: '#4a3524',
  floorLight: '#5d452f',
  skyDusk: '#1d2a4a',
  skyHorizon: '#c96b2e',
  sea: '#16283e',
  brass: '#c9a227',
  brassDark: '#8a6d1d',
  glass: '#9fc4d8',
  lampGlow: '#ffd97a',
  lampCore: '#fff3c4',
  text: '#f2e8d5',
  muted: '#b8a88f',
  panel: '#241c15',
  panelEdge: '#6b5636',
  accent: '#e8b64c',
  danger: '#d96a4f',
};

/** The dialogue box and the inventory strip, in playfield coordinates. */
export const DIALOGUE_BOX = { x: 90, y: 548, w: 1100, h: 84 };
export const INVENTORY_BAR = { x: 90, y: 646, w: 1100, h: 58 };
export const SLOT = { w: 250, h: 44, gap: 16 };

export const FONT = 'Georgia, "Times New Roman", serif';
export const UI_FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best (fewest-clicks) win is kept between visits (this browser only). */
export const BEST_KEY = 'keepers-last-light.best-clicks';
