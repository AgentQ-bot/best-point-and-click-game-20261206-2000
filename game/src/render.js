// Mothlight — render.js: the whole painted room, drawn fresh every frame
// on one canvas. No images are loaded: the dusk sky, the sea, the lamp's
// brass and the moth's wings are all canvas shapes and gradients.

import { FLOOR_Y, HOTSPOTS, INVENTORY_TOP, LINES, SCENE_BOTTOM, VIEW } from './config.js';
import { inventorySlots } from './state.js';

const SERIF = 'Georgia, "Times New Roman", serif';
const SANS = '"Trebuchet MS", Verdana, sans-serif';

/** Paint the entire frame: room, character, interface, overlays. */
export function renderScene(ctx, game) {
  paintWallAndFloor(ctx);
  paintWindow(ctx, game);
  paintPainting(ctx, game);
  paintRug(ctx);
  paintTrunk(ctx, game);
  paintTableAndLantern(ctx, game);
  paintPip(ctx, game);
  paintHoverGlow(ctx, game);
  paintDialogueBar(ctx, game);
  paintInventoryStrip(ctx, game);
  if (game.mode === 'title') paintTitleOverlay(ctx, game);
  if (game.mode === 'won') paintEndOverlay(ctx, game, LINES.winTitle, LINES.winText, '#f5c542');
  if (game.mode === 'lost') paintEndOverlay(ctx, game, LINES.loseTitle, LINES.loseText, '#8fa3c8');
}

// ---- the room ----

function paintWallAndFloor(ctx) {
  const wall = ctx.createLinearGradient(0, 0, 0, FLOOR_Y);
  wall.addColorStop(0, '#3a2f28');
  wall.addColorStop(1, '#57453a');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, VIEW.width, FLOOR_Y);

  // Wooden beams across the plaster.
  ctx.fillStyle = '#2c211a';
  ctx.fillRect(0, 34, VIEW.width, 14);
  ctx.fillRect(0, 300, VIEW.width, 12);
  ctx.fillStyle = 'rgba(255, 220, 160, 0.05)';
  ctx.fillRect(0, 48, VIEW.width, 4);

  const floor = ctx.createLinearGradient(0, FLOOR_Y, 0, VIEW.height);
  floor.addColorStop(0, '#6b4a2f');
  floor.addColorStop(1, '#4a3120');
  ctx.fillStyle = floor;
  ctx.fillRect(0, FLOOR_Y, VIEW.width, VIEW.height - FLOOR_Y);
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.lineWidth = 2;
  for (let x = 40; x < VIEW.width; x += 110) {
    ctx.beginPath();
    ctx.moveTo(x, FLOOR_Y);
    ctx.lineTo(x - 26, VIEW.height);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255, 200, 120, 0.08)';
  ctx.fillRect(0, FLOOR_Y, VIEW.width, 6);
}

function paintWindow(ctx, game) {
  // A round window, the room's focal point: dusk over the sea.
  const cx = 1026;
  const cy = 192;
  const r = 128;
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.clip();
  const sky = ctx.createLinearGradient(0, cy - r, 0, cy + r);
  sky.addColorStop(0, '#2b2350');
  sky.addColorStop(0.45, '#7a4a6e');
  sky.addColorStop(0.75, '#e08a4e');
  sky.addColorStop(1, '#f2b25c');
  ctx.fillStyle = sky;
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  // Early stars.
  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
  for (const [sx, sy, sr] of [[930, 100, 2], [1000, 82, 1.5], [1090, 110, 2], [950, 140, 1.2], [1120, 90, 1.4]]) {
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();
  }
  // The sea and a ship coming home.
  ctx.fillStyle = '#31435f';
  ctx.fillRect(cx - r, 236, r * 2, r);
  ctx.fillStyle = '#e8a558';
  ctx.fillRect(cx - r, 236, r * 2, 3);
  ctx.fillStyle = '#1c2436';
  ctx.beginPath();
  ctx.moveTo(968, 236);
  ctx.lineTo(1052, 236);
  ctx.lineTo(1040, 220);
  ctx.lineTo(980, 220);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(1002, 196, 4, 26);
  ctx.fillStyle = '#f5c542';
  ctx.beginPath();
  ctx.arc(1004, 214, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Brass ring and crossbars.
  ctx.strokeStyle = '#8a6a34';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(cx, cy, r + 4, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(cx - r, cy);
  ctx.lineTo(cx + r, cy);
  ctx.moveTo(cx, cy - r);
  ctx.lineTo(cx, cy + r);
  ctx.stroke();

  paintMoth(ctx, game);
}

/** Lumen, the moth on the glass: the NPC who remembers what Pip did. */
function paintMoth(ctx, game) {
  const flutter = Math.sin(game.time * 2.2) * 3;
  const x = 1035;
  const y = 214 + flutter;
  const wing = 0.9 + Math.sin(game.time * 9) * 0.18;
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#e8dcc0';
  ctx.beginPath();
  ctx.ellipse(-9, -3, 10 * wing, 7, -0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(9, -3, 10 * wing, 7, 0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#6b5636';
  ctx.beginPath();
  ctx.ellipse(0, 0, 4, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#6b5636';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-2, -8);
  ctx.quadraticCurveTo(-8, -16, -12, -14);
  ctx.moveTo(2, -8);
  ctx.quadraticCurveTo(8, -16, 12, -14);
  ctx.stroke();
  ctx.restore();
  if (game.mothMet && !game.lanternLit) {
    ctx.fillStyle = 'rgba(232, 220, 192, 0.9)';
    ctx.font = `italic 15px ${SERIF}`;
    ctx.fillText('\u201c\u2026\u201d', x + 22, y - 18);
  }
}

function paintPainting(ctx, game) {
  const { x, y, w, h } = HOTSPOTS[3].rect;
  ctx.fillStyle = '#7a5c2e';
  ctx.fillRect(x - 8, y - 8, w + 16, h + 16);
  ctx.fillStyle = '#2b2350';
  ctx.fillRect(x, y, w, h);
  const sky = ctx.createLinearGradient(0, y, 0, y + h * 0.6);
  sky.addColorStop(0, '#e08a4e');
  sky.addColorStop(1, '#f2b25c');
  ctx.fillStyle = sky;
  ctx.fillRect(x, y, w, h * 0.6);
  ctx.fillStyle = '#31435f';
  ctx.fillRect(x, y + h * 0.6, w, h * 0.4);
  // A tiny keeper lighting a tiny lamp.
  ctx.fillStyle = '#1c2436';
  ctx.fillRect(x + 52, y + 78, 6, 34);
  ctx.fillRect(x + 44, y + 66, 22, 12);
  ctx.fillStyle = '#f5c542';
  ctx.beginPath();
  ctx.arc(x + 55, y + 60, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(245, 197, 66, 0.25)';
  ctx.beginPath();
  ctx.arc(x + 55, y + 60, 16, 0, Math.PI * 2);
  ctx.fill();
  void game;
}

function paintRug(ctx) {
  ctx.fillStyle = '#7a3b2e';
  ctx.beginPath();
  ctx.ellipse(640, 585, 300, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#e8c37a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(640, 585, 268, 19, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(640, 585, 150, 10, 0, 0, Math.PI * 2);
  ctx.stroke();
}

function paintTrunk(ctx, game) {
  const { x, y, w, h } = HOTSPOTS[0].rect;
  ctx.fillStyle = '#5a3a1e';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#6e4a26';
  ctx.fillRect(x + 8, y + 8, w - 16, h - 16);
  ctx.strokeStyle = '#3a2410';
  ctx.lineWidth = 3;
  for (let i = 1; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(x + 8, y + (h / 4) * i);
    ctx.lineTo(x + w - 8, y + (h / 4) * i);
    ctx.stroke();
  }
  // Iron bands and the lock.
  ctx.fillStyle = '#2e2a26';
  ctx.fillRect(x + 26, y, 12, h);
  ctx.fillRect(x + w - 38, y, 12, h);
  ctx.fillStyle = '#c9a227';
  ctx.beginPath();
  ctx.arc(x + w / 2, y + 22, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2e2a26';
  ctx.fillRect(x + w / 2 - 2, y + 22, 4, 10);
  if (game.trunkOpen) {
    // Lid swung open, matches glowing inside.
    ctx.fillStyle = '#6e4a26';
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-0.5);
    ctx.fillRect(0, -64, w, 18);
    ctx.restore();
    ctx.fillStyle = '#f5c542';
    ctx.beginPath();
    ctx.arc(x + w / 2 - 20, y + 34, 5, 0, Math.PI * 2);
    ctx.arc(x + w / 2 + 14, y + 40, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff2c0';
    ctx.font = `12px ${SANS}`;
    ctx.fillText('matches', x + w / 2 - 24, y + 62);
  }
}

function paintTableAndLantern(ctx, game) {
  // The table the great lamp stands on.
  ctx.fillStyle = '#4a2f1c';
  ctx.fillRect(500, 470, 280, 16);
  ctx.fillRect(516, 486, 14, 74);
  ctx.fillRect(750, 486, 14, 74);
  ctx.fillStyle = '#8a2f2a';
  ctx.fillRect(500, 470, 280, 8);
  ctx.fillStyle = '#e8c37a';
  ctx.font = `italic 13px ${SERIF}`;
  ctx.fillText('the keeper\u2019s table', 560, 502);

  const { x, y, w, h } = HOTSPOTS[1].rect;
  const flame = game.lanternLit ? 1 : 0;
  if (flame) {
    // Warm light spilling over the whole room.
    const glow = ctx.createRadialGradient(x + w / 2, y + 30, 10, x + w / 2, y + 30, 420);
    glow.addColorStop(0, 'rgba(245, 197, 66, 0.34)');
    glow.addColorStop(1, 'rgba(245, 197, 66, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, VIEW.width, SCENE_BOTTOM);
  }
  // Brass base, glass, and cap.
  ctx.fillStyle = '#8a6a34';
  ctx.fillRect(x + 8, y + h - 18, w - 16, 18);
  ctx.fillStyle = game.lanternFilled || flame ? 'rgba(214, 164, 60, 0.85)' : 'rgba(180, 190, 200, 0.5)';
  ctx.beginPath();
  ctx.moveTo(x + 12, y + h - 18);
  ctx.lineTo(x + 16, y + 26);
  ctx.lineTo(x + w - 16, y + 26);
  ctx.lineTo(x + w - 12, y + h - 18);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#6b4d1f';
  ctx.fillRect(x + 20, y + 14, w - 40, 12);
  ctx.fillStyle = '#c9a227';
  ctx.fillRect(x + 28, y, w - 56, 14);
  if (flame) {
    const flicker = Math.sin(game.time * 7) * 2 + Math.sin(game.time * 13) * 1.2;
    const fx = x + w / 2;
    const fy = y + 58 + flicker * 0.4;
    ctx.fillStyle = '#ffdf6b';
    ctx.beginPath();
    ctx.ellipse(fx, fy, 7, 16 + flicker, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ff9d2e';
    ctx.beginPath();
    ctx.ellipse(fx, fy + 4, 4, 9 + flicker * 0.5, 0, 0, Math.PI * 2);
    ctx.fill();
    paintVictoryMoths(ctx, game);
  }
}

/** After the lamp is lit, moths drift home to the light. */
function paintVictoryMoths(ctx, game) {
  const spots = [
    [560, 300, 0.9],
    [700, 260, 1.1],
    [640, 200, 0.8],
    [740, 330, 1.0],
  ];
  ctx.fillStyle = 'rgba(232, 220, 192, 0.95)';
  for (const [mx, my, s] of spots) {
    const bob = Math.sin(game.time * 2 + mx) * 8;
    const wing = 0.8 + Math.sin(game.time * 10 + my) * 0.25;
    ctx.save();
    ctx.translate(mx, my + bob);
    ctx.scale(s, s);
    ctx.beginPath();
    ctx.ellipse(-6, 0, 7 * wing, 4, -0.4, 0, Math.PI * 2);
    ctx.ellipse(6, 0, 7 * wing, 4, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

// ---- Pip, the keeper's apprentice ----

function paintPip(ctx, game) {
  const { x, walking, face, step } = game.pip;
  const bob = walking ? Math.abs(Math.sin(step)) * 4 : Math.sin(game.time * 1.5) * 1.2;
  const top = FLOOR_Y - 96 + bob;
  ctx.save();
  ctx.translate(x, top);
  // Shadow.
  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 96 - bob, 26, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  // Legs, mid-stride when walking.
  const stride = walking ? Math.sin(step) * 9 : 0;
  ctx.strokeStyle = '#2c211a';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 62);
  ctx.lineTo(-6 + stride, 94);
  ctx.moveTo(0, 62);
  ctx.lineTo(6 - stride, 94);
  ctx.stroke();
  // Navy coat.
  ctx.fillStyle = '#2f4a6e';
  ctx.beginPath();
  ctx.moveTo(-16, 62);
  ctx.quadraticCurveTo(-20, 18, -12, 12);
  ctx.lineTo(12, 12);
  ctx.quadraticCurveTo(20, 18, 16, 62);
  ctx.closePath();
  ctx.fill();
  // Red scarf: Pip reads by silhouette.
  ctx.fillStyle = '#b03a2e';
  ctx.fillRect(-13, 12, 26, 8);
  ctx.beginPath();
  ctx.moveTo(6, 20);
  ctx.lineTo(16 + Math.sin(game.time * 3) * 3, 38);
  ctx.lineTo(9, 38);
  ctx.closePath();
  ctx.fill();
  // Arms.
  ctx.strokeStyle = '#2f4a6e';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(-12, 22);
  ctx.lineTo(-18, 46);
  ctx.moveTo(12, 22);
  ctx.lineTo(18, 46);
  ctx.stroke();
  // Head, cap, and a face that looks where Pip walks.
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(0, 0, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2f4a6e';
  ctx.beginPath();
  ctx.arc(0, -3, 13, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(-13, -6, 26, 5);
  ctx.fillStyle = '#1c2436';
  ctx.beginPath();
  ctx.arc(face * 5, 1, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// ---- interface ----

function paintHoverGlow(ctx, game) {
  if (!game.hover || game.mode !== 'playing') return;
  const spot = HOTSPOTS.find((h) => h.id === game.hover);
  if (!spot) return;
  ctx.save();
  ctx.strokeStyle = 'rgba(245, 197, 66, 0.9)';
  ctx.lineWidth = 3;
  ctx.setLineDash([8, 6]);
  ctx.strokeRect(spot.rect.x - 6, spot.rect.y - 6, spot.rect.w + 12, spot.rect.h + 12);
  ctx.setLineDash([]);
  const label = `${spot.verb} \u2014 ${spot.label}`;
  ctx.font = `bold 15px ${SANS}`;
  const tw = ctx.measureText(label).width;
  const lx = Math.max(8, Math.min(VIEW.width - tw - 28, spot.rect.x + spot.rect.w / 2 - tw / 2 - 8));
  const ly = Math.max(8, spot.rect.y - 34);
  ctx.fillStyle = 'rgba(20, 16, 12, 0.88)';
  ctx.fillRect(lx, ly, tw + 16, 26);
  ctx.fillStyle = '#f5c542';
  ctx.fillText(label, lx + 8, ly + 18);
  ctx.restore();
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let current = '';
  for (const word of words) {
    const trial = current ? `${current} ${word}` : word;
    if (ctx.measureText(trial).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = trial;
    }
  }
  if (current) lines.push(current);
  return lines.slice(0, 2);
}

function paintDialogueBar(ctx, game) {
  ctx.fillStyle = '#17120e';
  ctx.fillRect(0, 600, VIEW.width, 56);
  ctx.fillStyle = 'rgba(245, 197, 66, 0.25)';
  ctx.fillRect(0, 600, VIEW.width, 2);
  ctx.fillStyle = '#f5c542';
  ctx.font = `bold 15px ${SANS}`;
  ctx.fillText(game.dialogue.speaker, 24, 622);
  ctx.fillStyle = '#f2e8d5';
  ctx.font = `17px ${SERIF}`;
  const lines = wrapText(ctx, game.dialogue.text, VIEW.width - 48);
  if (lines.length > 1) {
    ctx.fillText(lines[0], 24, 640);
    ctx.fillText(lines[1], 24, 654);
  } else {
    ctx.fillText(lines[0] ?? '', 24, 647);
  }
}

function paintInventoryStrip(ctx, game) {
  ctx.fillStyle = '#241a12';
  ctx.fillRect(0, INVENTORY_TOP, VIEW.width, VIEW.height - INVENTORY_TOP);
  ctx.fillStyle = 'rgba(245, 197, 66, 0.25)';
  ctx.fillRect(0, INVENTORY_TOP, VIEW.width, 2);
  ctx.fillStyle = '#c9a227';
  ctx.font = `bold 12px ${SANS}`;
  ctx.fillText('POCKETS', 24, INVENTORY_TOP + 14);
  for (const { item, rect } of inventorySlots(game)) {
    const selected = game.selected === item.id;
    ctx.fillStyle = selected ? '#4a3a1a' : '#33261a';
    ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
    ctx.strokeStyle = selected ? '#f5c542' : '#6b5636';
    ctx.lineWidth = selected ? 3 : 2;
    ctx.strokeRect(rect.x, rect.y, rect.w, rect.h);
    paintItemIcon(ctx, item.id, rect.x + rect.w / 2, rect.y + 20);
    ctx.fillStyle = '#f2e8d5';
    ctx.font = `11px ${SANS}`;
    ctx.textAlign = 'center';
    ctx.fillText(item.name, rect.x + rect.w / 2, rect.y + 44);
    ctx.textAlign = 'left';
    if (item.id === 'matches') {
      ctx.fillStyle = '#f5c542';
      ctx.font = `bold 11px ${SANS}`;
      ctx.fillText(`\u00d7${game.matches}`, rect.x + rect.w - 20, rect.y + 14);
    }
  }
  // Empty slots keep the strip honest about how much Pip carries.
  const filled = game.items.length;
  for (let i = filled; i < 4; i++) {
    const x = 24 + i * 76;
    ctx.strokeStyle = 'rgba(107, 86, 54, 0.5)';
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);
    ctx.strokeRect(x, 662, 66, 50);
    ctx.setLineDash([]);
  }
  ctx.fillStyle = '#9a8a6a';
  ctx.font = `12px ${SANS}`;
  ctx.fillText(LINES.help, 360, INVENTORY_TOP + 40);
}

/** The pocket icons: a key, an oil can, a matchbox — drawn, never loaded. */
function paintItemIcon(ctx, itemId, cx, cy) {
  ctx.save();
  ctx.translate(cx, cy);
  if (itemId === 'key') {
    ctx.strokeStyle = '#c9a227';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(-6, 0, 6, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(14, 0);
    ctx.moveTo(10, 0);
    ctx.lineTo(10, 5);
    ctx.moveTo(14, 0);
    ctx.lineTo(14, 5);
    ctx.stroke();
  } else if (itemId === 'oil') {
    ctx.fillStyle = '#8a6a34';
    ctx.fillRect(-9, -6, 16, 14);
    ctx.fillStyle = '#c9a227';
    ctx.fillRect(-9, -9, 8, 4);
    ctx.beginPath();
    ctx.moveTo(7, -4);
    ctx.lineTo(13, -8);
    ctx.lineTo(13, 2);
    ctx.lineTo(7, 2);
    ctx.closePath();
    ctx.fill();
  } else if (itemId === 'matches') {
    ctx.fillStyle = '#b03a2e';
    ctx.fillRect(-10, -7, 20, 14);
    ctx.fillStyle = '#f2e8d5';
    ctx.fillRect(-10, -7, 20, 4);
    ctx.fillStyle = '#f5c542';
    ctx.fillRect(-7, 1, 3, 5);
    ctx.fillRect(-1, 1, 3, 5);
    ctx.fillRect(5, 1, 3, 5);
  }
  ctx.restore();
}

// ---- overlays ----

function paintTitleOverlay(ctx, game) {
  void game;
  ctx.fillStyle = 'rgba(12, 9, 7, 0.55)';
  ctx.fillRect(0, 0, VIEW.width, SCENE_BOTTOM);
  ctx.fillStyle = '#f5c542';
  ctx.font = `bold 84px ${SERIF}`;
  ctx.textAlign = 'center';
  ctx.fillText(LINES.title, VIEW.width / 2, 260);
  ctx.fillStyle = '#f2e8d5';
  ctx.font = `italic 30px ${SERIF}`;
  ctx.fillText(LINES.subtitle, VIEW.width / 2, 310);
  ctx.font = `16px ${SANS}`;
  ctx.fillStyle = '#c9a227';
  ctx.fillText('Light the great lamp before the dark swallows the point.', VIEW.width / 2, 350);
  ctx.fillStyle = '#f2e8d5';
  ctx.font = `bold 18px ${SANS}`;
  const pulse = 0.65 + Math.sin(game.time * 3) * 0.35;
  ctx.globalAlpha = pulse;
  ctx.fillText(LINES.titleHint, VIEW.width / 2, 420);
  ctx.globalAlpha = 1;
  ctx.textAlign = 'left';
}

function paintEndOverlay(ctx, game, title, text, accent) {
  void game;
  ctx.fillStyle = 'rgba(12, 9, 7, 0.6)';
  ctx.fillRect(0, 0, VIEW.width, SCENE_BOTTOM);
  const pw = 720;
  const ph = 220;
  const px = (VIEW.width - pw) / 2;
  const py = 170;
  ctx.fillStyle = '#17120e';
  ctx.fillRect(px, py, pw, ph);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 3;
  ctx.strokeRect(px, py, pw, ph);
  ctx.fillStyle = accent;
  ctx.font = `bold 40px ${SERIF}`;
  ctx.textAlign = 'center';
  ctx.fillText(title, VIEW.width / 2, py + 62);
  ctx.fillStyle = '#f2e8d5';
  ctx.font = `18px ${SERIF}`;
  const lines = wrapText(ctx, text, pw - 80);
  lines.forEach((line, i) => ctx.fillText(line, VIEW.width / 2, py + 108 + i * 28));
  // The button the player clicks to play again.
  const bw = 220;
  const bh = 48;
  const bx = VIEW.width / 2 - bw / 2;
  const by = py + ph - 66;
  ctx.fillStyle = accent;
  ctx.fillRect(bx, by, bw, bh);
  ctx.fillStyle = '#17120e';
  ctx.font = `bold 18px ${SANS}`;
  ctx.fillText(game.mode === 'won' ? 'Play again' : 'Try again', VIEW.width / 2, by + 31);
  ctx.textAlign = 'left';
  game.endButton = { x: bx, y: by, w: bw, h: bh };
}
