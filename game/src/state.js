// Mothlight — state.js: the evening itself. One object holds everything
// the player can change; every rule of the puzzle lives in the small
// functions below, so the renderer only ever draws what this file says.

import { FLOOR_Y, HOTSPOTS, LINES, MATCHES_IN_BOX, STARTING_ITEMS } from './config.js';

/** A fresh evening: Pip, the room, and two objects in his pockets. */
export function newGame() {
  return {
    mode: 'title', // title | playing | won | lost
    time: 0,
    pip: { x: 640, targetX: 640, walking: false, face: -1, step: 0 },
    selected: null, // id of the inventory item held up for use, or null
    items: STARTING_ITEMS.map((item) => ({ ...item })),
    matches: 0,
    trunkOpen: false,
    lanternFilled: false,
    lanternLit: false,
    mothMet: false,
    mothHinted: false,
    dialogue: { ...LINES.intro },
    hover: null, // hotspot id under the mouse, or null
    pending: null, // { hotspotId } waiting for Pip to arrive on foot
    walkDone: null, // callback run once Pip reaches pending's walkX
  };
}

/** Start over from the title screen, keeping nothing of the last try. */
export function resetGame(game) {
  const fresh = newGame();
  for (const key of Object.keys(fresh)) game[key] = fresh[key];
}

/** Begin play: the title lifts and the intro line is already showing. */
export function beginEvening(game) {
  game.mode = 'playing';
  game.dialogue = { ...LINES.intro };
}

/** Pick an inventory item up, or put it back down if it is already held. */
export function toggleItem(game, itemId) {
  if (!game.items.some((item) => item.id === itemId)) return;
  game.selected = game.selected === itemId ? null : itemId;
}

/** Ask Pip to walk to a hotspot; the action runs when he gets there. */
export function walkToHotspot(game, hotspotId) {
  const spot = HOTSPOTS.find((h) => h.id === hotspotId);
  if (!spot || game.mode !== 'playing') return;
  game.pip.targetX = spot.walkX;
  game.pip.walking = true;
  game.pending = { hotspotId };
}

/** Pip has arrived: do what the player asked at this hotspot. */
export function arriveAtHotspot(game) {
  const pending = game.pending;
  game.pending = null;
  game.pip.walking = false;
  if (!pending) return;
  if (game.selected) useSelectedOn(game, pending.hotspotId);
  else examineHotspot(game, pending.hotspotId);
}

/** Look at a hotspot: the line depends on what the player has already done. */
export function examineHotspot(game, hotspotId) {
  if (hotspotId === 'lantern') {
    game.dialogue = game.lanternLit
      ? { ...LINES.lanternLit }
      : game.lanternFilled
        ? { ...LINES.lanternFilled }
        : { ...LINES.lanternDry };
  } else if (hotspotId === 'trunk') {
    game.dialogue = game.trunkOpen ? { ...LINES.trunkOpen } : { ...LINES.trunkLocked };
  } else if (hotspotId === 'window') {
    game.mothMet = true;
    if (game.lanternLit) game.dialogue = { ...LINES.mothAfterWin };
    else if (game.lanternFilled) game.dialogue = { ...LINES.mothAfterOil };
    else if (game.trunkOpen) game.dialogue = { ...LINES.mothAfterTrunk };
    else {
      game.dialogue = { ...LINES.mothFirst };
      game.mothHinted = true;
    }
  } else if (hotspotId === 'painting') {
    game.dialogue = { ...LINES.painting };
  }
}

/**
 * Use the held item on a hotspot. The puzzle's order is the whole game:
 * key opens the trunk (matches), oil fills the lamp, a match lights it —
 * and a match struck on a dry wick is spent for nothing.
 */
export function useSelectedOn(game, hotspotId) {
  const item = game.selected;
  game.selected = null;
  if (!item) return;

  if (item === 'key' && hotspotId === 'trunk') {
    if (game.trunkOpen) {
      game.dialogue = { ...LINES.trunkOpen };
      return;
    }
    game.trunkOpen = true;
    game.matches = MATCHES_IN_BOX;
    game.items.push({ id: 'matches', name: 'Matches', blurb: `${MATCHES_IN_BOX} left in the box.` });
    game.dialogue = { ...LINES.trunkUnlocked };
    return;
  }
  if (item === 'oil' && hotspotId === 'lantern') {
    if (game.lanternFilled) {
      game.dialogue = { ...LINES.lanternFilled };
      return;
    }
    game.lanternFilled = true;
    game.dialogue = { ...LINES.oilPoured };
    return;
  }
  if (item === 'matches' && hotspotId === 'lantern') {
    if (game.lanternLit) {
      game.dialogue = { ...LINES.lanternLit };
      return;
    }
    if (game.lanternFilled) {
      lightLantern(game);
      return;
    }
    spendMatch(game);
    return;
  }

  // Every other pairing gets its own small refusal, never a silent shrug.
  if (item === 'key' && hotspotId === 'lantern') game.dialogue = { ...LINES.keyOnLantern };
  else if (item === 'oil' && hotspotId === 'trunk') game.dialogue = { ...LINES.oilOnTrunk };
  else if (item === 'key' && hotspotId === 'window') game.dialogue = { ...LINES.keyOnMoth };
  else if (item === 'oil' && hotspotId === 'window') game.dialogue = { ...LINES.oilOnWindow };
  else if (item === 'matches' && hotspotId === 'painting') game.dialogue = { ...LINES.matchesOnPainting };
  else if (item === 'matches') game.dialogue = { ...LINES.matchesElsewhere };
  else game.dialogue = { ...LINES.wrongUse };
}

/** A match struck on a dry wick: spent, and the last one ends the evening. */
export function spendMatch(game) {
  game.matches = Math.max(0, game.matches - 1);
  const matchItem = game.items.find((item) => item.id === 'matches');
  if (matchItem) matchItem.blurb = `${game.matches} left in the box.`;
  if (game.matches === 0) {
    game.items = game.items.filter((item) => item.id !== 'matches');
    game.mode = 'lost';
    game.dialogue = { ...LINES.matchLastFizzle };
  } else {
    game.dialogue = { ...LINES.matchFizzle };
  }
}

/** The payoff: oil in, match struck, the lamp burns and the night is won. */
export function lightLantern(game) {
  game.lanternLit = true;
  game.matches = Math.max(0, game.matches - 1);
  const matchItem = game.items.find((item) => item.id === 'matches');
  if (matchItem) matchItem.blurb = `${game.matches} left in the box.`;
  game.mode = 'won';
  game.dialogue = { ...LINES.lanternLit };
}

/** Where Pip stands on the floor, and whether a point is inside a hotspot. */
export function hotspotAt(x, y) {
  return HOTSPOTS.find((h) => x >= h.rect.x && x <= h.rect.x + h.rect.w && y >= h.rect.y && y <= h.rect.y + h.rect.h) ?? null;
}

/** Inventory slots, laid out left to right under the dialogue bar. */
export function inventorySlots(game) {
  return game.items.map((item, i) => ({
    item,
    rect: { x: 24 + i * 76, y: 662, w: 66, h: 50 },
  }));
}

export { FLOOR_Y };
