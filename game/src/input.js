// Mothlight — input.js: mouse and keyboard, and nothing else. A click
// either picks an inventory item, walks Pip to a hotspot, or answers an
// overlay button; hovering a hotspot shows what it is and changes the
// cursor, so the player always knows what will answer back.

import { HOTSPOT_KEYS, INVENTORY_TOP, ITEM_KEYS } from './config.js';
import { beginEvening, hotspotAt, inventorySlots, resetGame, toggleItem, walkToHotspot } from './state.js';
import { playClick, playPickup } from './audio.js';

/** Canvas position of a pointer event, in the game's own coordinates. */
function pointerPosition(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  return { x: (event.clientX - rect.left) * scaleX, y: (event.clientY - rect.top) * scaleY };
}

function inside(point, rect) {
  return point.x >= rect.x && point.x <= rect.x + rect.w && point.y >= rect.y && point.y <= rect.y + rect.h;
}

/** Wire the canvas up to the game. Returns nothing; the handlers close over it. */
export function attachInput(canvas, game) {
  canvas.addEventListener('mousemove', (event) => {
    const point = pointerPosition(canvas, event);
    const spot = game.mode === 'playing' ? hotspotAt(point.x, point.y) : null;
    game.hover = spot ? spot.id : null;
    const overItem = game.mode === 'playing' && point.y >= INVENTORY_TOP
      && inventorySlots(game).some(({ rect }) => inside(point, rect));
    canvas.style.cursor = spot || overItem ? 'pointer' : 'default';
  });

  canvas.addEventListener('click', (event) => {
    const point = pointerPosition(canvas, event);
    handleClick(canvas, game, point);
  });

  window.addEventListener('keydown', (event) => {
    handleKey(game, event);
  });
}

function handleClick(canvas, game, point) {
  void canvas;
  if (game.mode === 'title') {
    playClick();
    beginEvening(game);
    return;
  }
  if (game.mode === 'won' || game.mode === 'lost') {
    if (game.endButton && inside(point, game.endButton)) {
      playClick();
      resetGame(game);
      beginEvening(game);
    }
    return;
  }

  // Inventory first: a click on a pocket picks the item up.
  for (const { item, rect } of inventorySlots(game)) {
    if (inside(point, rect)) {
      playPickup();
      toggleItem(game, item.id);
      return;
    }
  }

  // Then the room: a click on a hotspot walks Pip there, and the action
  // runs the moment he arrives — walking and using answer at once.
  const spot = hotspotAt(point.x, point.y);
  if (spot) {
    playClick();
    walkToHotspot(game, spot.id);
  }
}

function handleKey(game, event) {
  if (event.key === 'r' || event.key === 'R') {
    if (game.mode !== 'title') {
      resetGame(game);
      beginEvening(game);
    }
    return;
  }
  if (game.mode === 'title' && (event.key === 'Enter' || event.key === ' ')) {
    beginEvening(game);
    return;
  }
  if (game.mode === 'won' || game.mode === 'lost') {
    if (event.key === 'Enter' || event.key === ' ') {
      resetGame(game);
      beginEvening(game);
    }
    return;
  }
  if (game.mode !== 'playing') return;
  const hotspotId = HOTSPOT_KEYS[event.key];
  if (hotspotId) {
    walkToHotspot(game, hotspotId);
    return;
  }
  const itemId = ITEM_KEYS[event.key.toLowerCase()];
  if (itemId) toggleItem(game, itemId);
}
