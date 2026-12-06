// Drawing only: the world's state and the current screen in, pixels out. The
// 1280x720 playfield is scaled to fit the window and centred, the margin filled
// with the backdrop colour. Everything is drawn with canvas shapes and gradients:
// a painted lamp room at dusk, the keeper, the great lamp, the sea chest, the
// storm window, the dialogue box and the inventory strip.
import { DIALOGUE_BOX, FIELD, FONT, HOTSPOTS, INVENTORY, INVENTORY_BAR, PALETTE, SLOT, UI_FONT } from './config.js';
import { SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WON } from './world.js';

export { SCREEN_TITLE, SCREEN_PLAY, SCREEN_PAUSED, SCREEN_WON };

function wrapText(context, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line === '' ? word : `${line} ${word}`;
    if (context.measureText(test).width > maxWidth && line !== '') {
      lines.push(line);
      line = word;
    } else line = test;
  }
  if (line !== '') lines.push(line);
  return lines;
}

export function createRenderer(canvas) {
  const context = canvas.getContext('2d');
  const view = { scale: 1, x: 0, y: 0 };

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    const width = Math.round(window.innerWidth * ratio);
    const height = Math.round(window.innerHeight * ratio);
    canvas.width = width;
    canvas.height = height;
    view.scale = Math.min(width / FIELD.width, height / FIELD.height);
    view.x = (width - FIELD.width * view.scale) / 2;
    view.y = (height - FIELD.height * view.scale) / 2;
  }

  function text(value, x, y, size, color, align = 'left', font = UI_FONT, weight = '') {
    context.font = `${weight} ${size}px ${font}`.trim();
    context.fillStyle = color;
    context.textAlign = align;
    context.textBaseline = 'alphabetic';
    context.fillText(value, x, y);
  }

  function roundRect(x, y, w, h, r) {
    context.beginPath();
    context.moveTo(x + r, y);
    context.arcTo(x + w, y, x + w, y + h, r);
    context.arcTo(x + w, y + h, x, y + h, r);
    context.arcTo(x, y + h, x, y, r);
    context.arcTo(x, y, x + w, y, r);
    context.closePath();
  }

  function drawWall() {
    context.fillStyle = PALETTE.wall;
    context.fillRect(0, 0, FIELD.width, FIELD.height);
    // Stone courses: faint horizontal seams and a darker wainscot.
    context.fillStyle = PALETTE.wallDark;
    for (let y = 60; y < 470; y += 62) context.fillRect(0, y, FIELD.width, 3);
    context.fillRect(0, 470, FIELD.width, 6);
    context.fillStyle = '#241b14';
    context.fillRect(0, 470, FIELD.width, 250);
    // Wooden floor planks.
    context.fillStyle = PALETTE.floor;
    context.fillRect(0, 476, FIELD.width, 244);
    context.fillStyle = PALETTE.floorLight;
    for (let y = 500; y < 720; y += 44) context.fillRect(0, y, FIELD.width, 3);
    context.fillStyle = 'rgba(0,0,0,0.18)';
    for (let x = 120; x < FIELD.width; x += 260) context.fillRect(x, 476, 3, 244);
    // A worn rug under the lamp.
    context.fillStyle = '#5e2f2a';
    roundRect(430, 560, 420, 130, 12);
    context.fill();
    context.strokeStyle = '#c9a227';
    context.lineWidth = 3;
    roundRect(446, 574, 388, 102, 8);
    context.stroke();
  }

  function drawStormWindow(state, rain) {
    const w = HOTSPOTS.window;
    // Arched window frame.
    context.save();
    context.beginPath();
    context.moveTo(w.x, w.y + w.h);
    context.lineTo(w.x, w.y + 70);
    context.quadraticCurveTo(w.x + w.w / 2, w.y - 40, w.x + w.w, w.y + 70);
    context.lineTo(w.x + w.w, w.y + w.h);
    context.closePath();
    context.clip();
    // Dusk sky over the sea.
    const sky = context.createLinearGradient(0, w.y, 0, w.y + w.h);
    sky.addColorStop(0, '#232c52');
    sky.addColorStop(0.55, '#7a4a3a');
    sky.addColorStop(0.75, PALETTE.skyHorizon);
    sky.addColorStop(1, PALETTE.sea);
    context.fillStyle = sky;
    context.fillRect(w.x, w.y, w.w, w.h);
    // Low sun dying on the horizon.
    context.fillStyle = '#e8a04c';
    context.beginPath();
    context.arc(w.x + w.w * 0.62, w.y + w.h * 0.62, 26, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = 'rgba(232,160,76,0.35)';
    context.beginPath();
    context.arc(w.x + w.w * 0.62, w.y + w.h * 0.62, 44, 0, Math.PI * 2);
    context.fill();
    // The sea, with a distant ship waiting for the light.
    context.fillStyle = PALETTE.sea;
    context.fillRect(w.x, w.y + w.h * 0.68, w.w, w.h * 0.32);
    context.fillStyle = '#0e1a2c';
    context.beginPath();
    context.moveTo(w.x + 30, w.y + w.h * 0.72);
    context.lineTo(w.x + 78, w.y + w.h * 0.72);
    context.lineTo(w.x + 70, w.y + w.h * 0.66);
    context.lineTo(w.x + 44, w.y + w.h * 0.66);
    context.closePath();
    context.fill();
    context.fillStyle = '#ffd97a';
    context.fillRect(w.x + 52, w.y + w.h * 0.7, 3, 3);
    // Rain, clipped to the window.
    context.strokeStyle = 'rgba(200,220,240,0.55)';
    context.lineWidth = 1.5;
    context.beginPath();
    for (const drop of rain) {
      if (drop.x < w.x - 20 || drop.x > w.x + w.w + 20 || drop.y < w.y - 20 || drop.y > w.y + w.h + 20) continue;
      context.moveTo(drop.x, drop.y);
      context.lineTo(drop.x - 3, drop.y + drop.len);
    }
    context.stroke();
    // Lightning flash.
    if (state.lightning > 0) {
      context.fillStyle = `rgba(230,240,255,${state.lightning * 1.6})`;
      context.fillRect(w.x, w.y, w.w, w.h);
    }
    context.restore();
    // Mullions and frame.
    context.strokeStyle = '#1d150f';
    context.lineWidth = 8;
    context.beginPath();
    context.moveTo(w.x, w.y + w.h);
    context.lineTo(w.x, w.y + 70);
    context.quadraticCurveTo(w.x + w.w / 2, w.y - 40, w.x + w.w, w.y + 70);
    context.lineTo(w.x + w.w, w.y + w.h);
    context.closePath();
    context.stroke();
    context.lineWidth = 4;
    context.beginPath();
    context.moveTo(w.x + w.w / 2, w.y + 8);
    context.lineTo(w.x + w.w / 2, w.y + w.h);
    context.moveTo(w.x, w.y + w.h * 0.55);
    context.lineTo(w.x + w.w, w.y + w.h * 0.55);
    context.stroke();
  }

  function drawPorthole(state) {
    // A small round window on the right wall: the sea, calmer, with two ship lights.
    const cx = 1120;
    const cy = 190;
    const r = 74;
    context.save();
    context.beginPath();
    context.arc(cx, cy, r, 0, Math.PI * 2);
    context.clip();
    const sky = context.createLinearGradient(0, cy - r, 0, cy + r);
    sky.addColorStop(0, '#2c355e');
    sky.addColorStop(0.6, '#8a5a40');
    sky.addColorStop(1, '#1a2c46');
    context.fillStyle = sky;
    context.fillRect(cx - r, cy - r, r * 2, r * 2);
    context.fillStyle = '#16283e';
    context.fillRect(cx - r, cy + 18, r * 2, r);
    context.fillStyle = '#ffd97a';
    context.fillRect(cx - 34, cy + 8, 3, 3);
    context.fillRect(cx + 22, cy + 14, 3, 3);
    if (state.lightning > 0) {
      context.fillStyle = `rgba(230,240,255,${state.lightning})`;
      context.fillRect(cx - r, cy - r, r * 2, r * 2);
    }
    context.restore();
    context.strokeStyle = PALETTE.brassDark;
    context.lineWidth = 9;
    context.beginPath();
    context.arc(cx, cy, r, 0, Math.PI * 2);
    context.stroke();
    context.strokeStyle = '#1d150f';
    context.lineWidth = 4;
    context.beginPath();
    context.moveTo(cx - r, cy);
    context.lineTo(cx + r, cy);
    context.moveTo(cx, cy - r);
    context.lineTo(cx, cy + r);
    context.stroke();
  }

  function drawLamp(state) {
    const cx = 640;
    // Pedestal.
    context.fillStyle = PALETTE.brassDark;
    context.beginPath();
    context.moveTo(cx - 70, 480);
    context.lineTo(cx + 70, 480);
    context.lineTo(cx + 52, 400);
    context.lineTo(cx - 52, 400);
    context.closePath();
    context.fill();
    context.fillStyle = PALETTE.brass;
    context.fillRect(cx - 78, 472, 156, 14);
    context.fillRect(cx - 58, 392, 116, 12);
    // The great lens: a tall glass housing with Fresnel ridges.
    const lampTop = 168;
    const lampBottom = 392;
    const lampW = 150;
    if (state.lampLit) {
      const glow = context.createRadialGradient(cx, 280, 20, cx, 280, 260);
      glow.addColorStop(0, 'rgba(255,220,120,0.55)');
      glow.addColorStop(1, 'rgba(255,220,120,0)');
      context.fillStyle = glow;
      context.fillRect(cx - 280, 20, 560, 520);
    }
    context.fillStyle = state.lampLit ? '#ffe9a8' : '#31404f';
    roundRect(cx - lampW / 2, lampTop, lampW, lampBottom - lampTop, 26);
    context.fill();
    context.strokeStyle = PALETTE.brass;
    context.lineWidth = 6;
    roundRect(cx - lampW / 2, lampTop, lampW, lampBottom - lampTop, 26);
    context.stroke();
    // Fresnel ridges.
    context.strokeStyle = state.lampLit ? 'rgba(120,70,10,0.5)' : 'rgba(160,200,220,0.35)';
    context.lineWidth = 3;
    for (let y = lampTop + 26; y < lampBottom - 10; y += 26) {
      context.beginPath();
      context.moveTo(cx - lampW / 2 + 8, y);
      context.lineTo(cx + lampW / 2 - 8, y);
      context.stroke();
    }
    // The core flame.
    if (state.lampLit) {
      context.fillStyle = PALETTE.lampCore;
      context.beginPath();
      context.ellipse(cx, 280, 26, 62, 0, 0, Math.PI * 2);
      context.fill();
      context.fillStyle = '#fff';
      context.beginPath();
      context.ellipse(cx, 284, 12, 40, 0, 0, Math.PI * 2);
      context.fill();
    } else if (state.lensFitted) {
      // Lens fitted but unlit: a pale glint in the glass.
      context.fillStyle = 'rgba(220,235,245,0.5)';
      context.beginPath();
      context.ellipse(cx - 24, 240, 16, 44, 0.3, 0, Math.PI * 2);
      context.fill();
    }
    // Cap and finial.
    context.fillStyle = PALETTE.brass;
    context.beginPath();
    context.moveTo(cx - 84, lampTop);
    context.lineTo(cx + 84, lampTop);
    context.lineTo(cx + 60, lampTop - 26);
    context.lineTo(cx - 60, lampTop - 26);
    context.closePath();
    context.fill();
    context.beginPath();
    context.arc(cx, lampTop - 34, 10, 0, Math.PI * 2);
    context.fill();
    // Rotating beams once lit.
    if (state.lampLit) {
      context.save();
      context.globalAlpha = 0.22;
      context.fillStyle = '#ffe9a8';
      for (const side of [0, Math.PI]) {
        context.save();
        context.translate(cx, 280);
        context.rotate(state.beamAngle + side);
        context.beginPath();
        context.moveTo(0, -14);
        context.lineTo(560, -90);
        context.lineTo(560, 90);
        context.lineTo(0, 14);
        context.closePath();
        context.fill();
        context.restore();
      }
      context.restore();
    }
  }

  function drawChest(state) {
    const x = 1010;
    const y = 480;
    const w = 190;
    const h = 104;
    if (state.chestOpen) {
      const glow = context.createRadialGradient(x + w / 2, y + 10, 4, x + w / 2, y + 10, 90);
      glow.addColorStop(0, 'rgba(255,210,110,0.7)');
      glow.addColorStop(1, 'rgba(255,210,110,0)');
      context.fillStyle = glow;
      context.fillRect(x - 40, y - 90, w + 80, 200);
    }
    // Lid.
    context.fillStyle = '#6b4423';
    if (state.chestOpen) {
      context.save();
      context.translate(x + 8, y + 6);
      context.rotate(-1.15);
      roundRect(0, -34, w - 16, 36, 10);
      context.fill();
      context.restore();
    } else {
      roundRect(x, y - 30, w, 40, 12);
      context.fill();
    }
    // Body.
    context.fillStyle = '#7d4f28';
    roundRect(x, y, w, h, 8);
    context.fill();
    context.fillStyle = '#5d3a1c';
    context.fillRect(x, y + 34, w, 5);
    // Brass bands and lock.
    context.fillStyle = PALETTE.brass;
    context.fillRect(x + 26, y - 30, 12, h + 30);
    context.fillRect(x + w - 38, y - 30, 12, h + 30);
    context.fillStyle = state.chestOpen ? PALETTE.brassDark : PALETTE.brass;
    context.beginPath();
    context.arc(x + w / 2, y + 8, 13, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = '#241a10';
    context.beginPath();
    context.arc(x + w / 2, y + 8, 5, 0, Math.PI * 2);
    context.fill();
    if (state.chestOpen) {
      // Rope coil left inside.
      context.strokeStyle = '#c9b18a';
      context.lineWidth = 5;
      context.beginPath();
      context.arc(x + w / 2, y + 46, 26, 0, Math.PI * 2);
      context.stroke();
      context.beginPath();
      context.arc(x + w / 2, y + 46, 16, 0, Math.PI * 2);
      context.stroke();
    }
  }

  function drawKeeper(state) {
    const bob = Math.sin(state.time * 1.4) * 2;
    const x = 395;
    const baseY = 560 + bob;
    // Shadow.
    context.fillStyle = 'rgba(0,0,0,0.3)';
    context.beginPath();
    context.ellipse(x, 562, 62, 10, 0, 0, Math.PI * 2);
    context.fill();
    // Coat.
    context.fillStyle = '#232c3d';
    context.beginPath();
    context.moveTo(x - 52, baseY);
    context.lineTo(x - 44, baseY - 150);
    context.quadraticCurveTo(x, baseY - 168, x + 44, baseY - 150);
    context.lineTo(x + 52, baseY);
    context.closePath();
    context.fill();
    // Coat trim and buttons.
    context.strokeStyle = PALETTE.brass;
    context.lineWidth = 3;
    context.beginPath();
    context.moveTo(x - 44, baseY - 150);
    context.lineTo(x - 52, baseY);
    context.moveTo(x + 44, baseY - 150);
    context.lineTo(x + 52, baseY);
    context.stroke();
    context.fillStyle = PALETTE.brass;
    for (let i = 0; i < 3; i += 1) {
      context.beginPath();
      context.arc(x, baseY - 118 + i * 26, 4, 0, Math.PI * 2);
      context.fill();
    }
    // Arms: one raised toward the lamp, as if explaining.
    context.strokeStyle = '#232c3d';
    context.lineWidth = 16;
    context.lineCap = 'round';
    context.beginPath();
    context.moveTo(x - 40, baseY - 132);
    context.lineTo(x - 66, baseY - 84);
    context.stroke();
    context.beginPath();
    context.moveTo(x + 40, baseY - 132);
    context.lineTo(x + 78, baseY - 150);
    context.stroke();
    // Head and grey beard.
    context.fillStyle = '#d9a986';
    context.beginPath();
    context.arc(x, baseY - 186, 30, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = '#e8e4da';
    context.beginPath();
    context.moveTo(x - 28, baseY - 178);
    context.quadraticCurveTo(x - 30, baseY - 138, x, baseY - 132);
    context.quadraticCurveTo(x + 30, baseY - 138, x + 28, baseY - 178);
    context.quadraticCurveTo(x, baseY - 164, x - 28, baseY - 178);
    context.closePath();
    context.fill();
    // Cap.
    context.fillStyle = '#1d2636';
    context.beginPath();
    context.arc(x, baseY - 196, 31, Math.PI, 0);
    context.fill();
    context.fillRect(x - 31, baseY - 200, 62, 8);
    context.fillStyle = PALETTE.brass;
    context.fillRect(x - 31, baseY - 194, 62, 4);
    // Eyes and nose.
    context.fillStyle = '#241a10';
    context.beginPath();
    context.arc(x - 11, baseY - 190, 2.5, 0, Math.PI * 2);
    context.arc(x + 11, baseY - 190, 2.5, 0, Math.PI * 2);
    context.fill();
    // Boots.
    context.fillStyle = '#1d150f';
    context.fillRect(x - 46, baseY - 12, 34, 12);
    context.fillRect(x + 12, baseY - 12, 34, 12);
  }

  function drawHotspotHints(state) {
    // A pulsing ring on the hovered or just-used hotspot, and its name tag.
    const name = state.flash ?? state.hovered;
    if (!name) return;
    const box = HOTSPOTS[name];
    if (!box) return;
    const pulse = 0.5 + 0.3 * Math.sin(state.time * 4);
    context.save();
    context.globalAlpha = pulse;
    context.strokeStyle = PALETTE.accent;
    context.lineWidth = 3;
    context.setLineDash([10, 8]);
    roundRect(box.x - 8, box.y - 8, box.w + 16, box.h + 16, 14);
    context.stroke();
    context.restore();
    context.font = `600 17px ${UI_FONT}`;
    const label = box.label;
    const tw = context.measureText(label).width;
    const lx = Math.min(Math.max(box.x + box.w / 2 - tw / 2 - 12, 8), FIELD.width - tw - 24);
    const ly = box.y - 34;
    context.fillStyle = 'rgba(20,14,8,0.92)';
    roundRect(lx, ly, tw + 24, 26, 6);
    context.fill();
    context.fillStyle = PALETTE.accent;
    context.textAlign = 'left';
    context.fillText(label, lx + 12, ly + 18);
  }

  function drawHud(state) {
    context.fillStyle = 'rgba(20,14,8,0.75)';
    context.fillRect(0, 0, FIELD.width, 46);
    text('THE KEEPER’S LAST LIGHT', 24, 30, 20, PALETTE.text, 'left', FONT, '700');
    const done1 = state.lensFitted ? '✓' : '○';
    const done2 = state.lampLit ? '✓' : '○';
    const obj = `${done1} Fit the lens    ${done2} Light the lamp`;
    text(obj, FIELD.width - 24, 30, 17, state.lampLit ? '#8fd694' : PALETTE.muted, 'right', UI_FONT);
  }

  function drawKeyIcon(x, y, scale) {
    context.save();
    context.translate(x, y);
    context.scale(scale, scale);
    context.strokeStyle = PALETTE.brass;
    context.fillStyle = PALETTE.brass;
    context.lineWidth = 5;
    context.beginPath();
    context.arc(0, 0, 9, 0, Math.PI * 2);
    context.stroke();
    context.beginPath();
    context.moveTo(8, 0);
    context.lineTo(30, 0);
    context.stroke();
    context.fillRect(22, 0, 4, 8);
    context.fillRect(28, 0, 4, 6);
    context.restore();
  }

  function drawMatchesIcon(x, y, scale) {
    context.save();
    context.translate(x, y);
    context.scale(scale, scale);
    context.fillStyle = '#7a2e22';
    roundRect(-16, -10, 32, 20, 3);
    context.fill();
    context.fillStyle = '#e8dcc0';
    context.fillRect(-16, -10, 32, 5);
    context.strokeStyle = '#d9c9a0';
    context.lineWidth = 3;
    context.beginPath();
    context.moveTo(-8, -14);
    context.lineTo(-4, -22);
    context.moveTo(4, -14);
    context.lineTo(9, -23);
    context.stroke();
    context.fillStyle = '#d96a4f';
    context.beginPath();
    context.arc(-4, -23, 3.5, 0, Math.PI * 2);
    context.arc(9, -24, 3.5, 0, Math.PI * 2);
    context.fill();
    context.restore();
  }

  function drawInventory(state) {
    const bar = INVENTORY_BAR;
    context.fillStyle = 'rgba(20,14,8,0.88)';
    roundRect(bar.x, bar.y, bar.w, bar.h, 10);
    context.fill();
    context.strokeStyle = PALETTE.panelEdge;
    context.lineWidth = 2;
    roundRect(bar.x, bar.y, bar.w, bar.h, 10);
    context.stroke();
    text('INVENTORY', bar.x + 16, bar.y + 36, 14, PALETTE.muted, 'left', UI_FONT, '700');
    const items = ['key', 'matches'];
    items.forEach((item, i) => {
      const sx = bar.x + 130 + i * (SLOT.w + SLOT.gap);
      const sy = bar.y + 7;
      const selected = state.selected === item;
      context.fillStyle = selected ? '#3d2f16' : '#2c2115';
      roundRect(sx, sy, SLOT.w, SLOT.h, 8);
      context.fill();
      context.strokeStyle = selected ? PALETTE.accent : '#54452c';
      context.lineWidth = selected ? 3 : 1.5;
      roundRect(sx, sy, SLOT.w, SLOT.h, 8);
      context.stroke();
      if (item === 'key') drawKeyIcon(sx + 30, sy + SLOT.h / 2, 1);
      else drawMatchesIcon(sx + 30, sy + SLOT.h / 2, 1);
      text(INVENTORY[item].name, sx + 52, sy + 28, 16, selected ? '#ffe9a8' : PALETTE.text, 'left', UI_FONT, selected ? '700' : '');
    });
    const hint = state.selected ? INVENTORY[state.selected].hint : 'Click an item, then click where to use it.';
    text(hint, bar.x + bar.w - 16, bar.y + 36, 14, PALETTE.muted, 'right', UI_FONT, 'italic');
  }

  function drawDialogue(dialogue) {
    const line = dialogue.current;
    if (!line) return;
    const box = DIALOGUE_BOX;
    context.fillStyle = 'rgba(24,17,11,0.94)';
    roundRect(box.x, box.y, box.w, box.h, 10);
    context.fill();
    context.strokeStyle = PALETTE.panelEdge;
    context.lineWidth = 2;
    roundRect(box.x, box.y, box.w, box.h, 10);
    context.stroke();
    if (line.speaker) text(line.speaker, box.x + 20, box.y + 28, 15, PALETTE.accent, 'left', UI_FONT, '700');
    context.font = `italic 20px ${FONT}`;
    context.fillStyle = PALETTE.text;
    context.textAlign = 'left';
    const lines = wrapText(context, `“${line.text}”`, box.w - 40);
    lines.forEach((l, i) => context.fillText(l, box.x + 20, box.y + (line.speaker ? 56 : 34) + i * 24));
    if (dialogue.queued > 0) text('▼ click to continue', box.x + box.w - 16, box.y + box.h - 10, 13, PALETTE.muted, 'right', UI_FONT);
  }

  function drawTitle(state, best) {
    context.fillStyle = 'rgba(12,9,6,0.62)';
    context.fillRect(0, 0, FIELD.width, FIELD.height);
    text('THE KEEPER’S', FIELD.width / 2, 250, 54, PALETTE.text, 'center', FONT, '700');
    text('LAST LIGHT', FIELD.width / 2, 312, 54, PALETTE.lampGlow, 'center', FONT, '700');
    text('A point-and-click tale of one stormy night in the lighthouse', FIELD.width / 2, 352, 20, PALETTE.muted, 'center', UI_FONT, 'italic');
    context.fillStyle = PALETTE.accent;
    roundRect(FIELD.width / 2 - 130, 396, 260, 52, 10);
    context.fill();
    text('CLICK TO BEGIN', FIELD.width / 2, 430, 20, '#241a08', 'center', UI_FONT, '700');
    text('Click the lamp, the chest and the window to explore · 1 / 2 select items · Esc pauses', FIELD.width / 2, 486, 15, PALETTE.muted, 'center', UI_FONT);
    if (best > 0) text(`Fewest clicks to light the lamp: ${best}`, FIELD.width / 2, 514, 15, '#8fd694', 'center', UI_FONT);
  }

  function drawWon(state) {
    context.fillStyle = 'rgba(12,9,6,0.45)';
    context.fillRect(0, 0, FIELD.width, FIELD.height);
    context.fillStyle = 'rgba(24,17,11,0.95)';
    roundRect(340, 180, 600, 260, 16);
    context.fill();
    context.strokeStyle = PALETTE.accent;
    context.lineWidth = 3;
    roundRect(340, 180, 600, 260, 16);
    context.stroke();
    text('THE LIGHT IS LIT', 640, 258, 40, PALETTE.lampGlow, 'center', FONT, '700');
    text('The beam sweeps the storm, and the ships can find their way home.', 640, 300, 18, PALETTE.text, 'center', UI_FONT, 'italic');
    const seconds = Math.max(0, Math.round(state.wonAt - state.startedAt));
    text(`Lit in ${state.clicks} clicks · ${seconds} seconds`, 640, 344, 17, PALETTE.muted, 'center', UI_FONT);
    if (state.best > 0) text(`Fewest clicks: ${state.best}`, 640, 372, 17, '#8fd694', 'center', UI_FONT);
    text('Press R to play again', 640, 412, 16, PALETTE.accent, 'center', UI_FONT, '700');
  }

  function drawPaused() {
    context.fillStyle = 'rgba(12,9,6,0.6)';
    context.fillRect(0, 0, FIELD.width, FIELD.height);
    text('PAUSED', FIELD.width / 2, 360, 44, PALETTE.text, 'center', FONT, '700');
    text('Press Esc or click to keep playing', FIELD.width / 2, 398, 18, PALETTE.muted, 'center', UI_FONT);
  }

  function draw(state, screen, dialogue, rain, best) {
    resize();
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.fillStyle = '#11141b';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);
    drawWall();
    drawStormWindow(state, rain);
    drawPorthole(state);
    drawLamp(state);
    drawChest(state);
    drawKeeper(state);
    drawHotspotHints(state);
    drawHud(state);
    drawDialogue(dialogue);
    drawInventory(state);
    if (screen === SCREEN_TITLE) drawTitle(state, best);
    else if (screen === SCREEN_WON) drawWon(state);
    else if (screen === SCREEN_PAUSED) drawPaused();
  }

  return { draw, resize };
}
