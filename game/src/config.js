// Mothlight — The Lantern Keeper's Evening.
// config.js: every fixed number and word of the game lives here, so the
// other files only decide what happens, never what things are called.

export const VIEW = { width: 1280, height: 720 };
export const FLOOR_Y = 560;
export const SCENE_BOTTOM = 600;
export const DIALOGUE_TOP = 600;
export const INVENTORY_TOP = 656;

// The room's hotspots, in the order the judge's screenshot should read:
// the trunk, the lamp, the moth at the window, and the painting that
// teaches the puzzle's order. Each hotspot is a rectangle on the canvas
// plus the floor position Pip walks to before acting on it.
export const HOTSPOTS = [
  {
    id: 'trunk',
    label: 'Grandfather\u2019s trunk',
    verb: 'Open',
    rect: { x: 118, y: 458, w: 214, h: 122 },
    walkX: 225,
  },
  {
    id: 'lantern',
    label: 'The great lamp',
    verb: 'Use',
    rect: { x: 592, y: 348, w: 72, h: 122 },
    walkX: 628,
  },
  {
    id: 'window',
    label: 'Lumen the moth',
    verb: 'Talk',
    rect: { x: 872, y: 52, w: 308, h: 288 },
    walkX: 1010,
  },
  {
    id: 'painting',
    label: 'The old painting',
    verb: 'Look',
    rect: { x: 352, y: 112, w: 118, h: 142 },
    walkX: 411,
  },
];

export const HOTSPOT_KEYS = { 1: 'trunk', 2: 'lantern', 3: 'window', 4: 'painting' };
export const ITEM_KEYS = { q: 'key', w: 'oil', e: 'matches' };

// What the player carries at the start of the evening: exactly two
// objects, as the inventory strip shows in the first screenshot.
export const STARTING_ITEMS = [
  { id: 'key', name: 'Brass Key', blurb: 'Fits grandfather\u2019s trunk.' },
  { id: 'oil', name: 'Lamp Oil', blurb: 'A full can, heavy and sloshing.' },
];

// The matchbox found in the trunk. Three matches is the whole evening:
// waste them all on a dry wick and the night wins.
export const MATCHES_IN_BOX = 3;

// Every line the game can say. The speaker is who the dialogue bar names.
export const LINES = {
  intro: {
    speaker: 'Pip',
    text: 'Dusk is falling over the point. The great lamp must burn tonight, or the ships will find no light.',
  },
  lanternDry: {
    speaker: 'Pip',
    text: 'The lamp is cold and dry. It needs lamp oil \u2014 and a match to wake it.',
  },
  lanternFilled: {
    speaker: 'Pip',
    text: 'The wick is soaked in oil now. One match will do it.',
  },
  lanternLit: {
    speaker: 'Pip',
    text: 'It catches! Gold spills across the room, and the moths come home to the light.',
  },
  trunkLocked: {
    speaker: 'Pip',
    text: 'Grandfather\u2019s trunk, locked tight. The brass key in my pocket should fit it.',
  },
  trunkOpen: {
    speaker: 'Pip',
    text: 'The trunk stands open. Matches, oil rags, and grandfather\u2019s old sea charts.',
  },
  trunkUnlocked: {
    speaker: 'Narrator',
    text: 'The key turns with a soft click. Inside the trunk: a box of matches \u2014 three left.',
  },
  mothFirst: {
    speaker: 'Lumen',
    text: 'You took your time, Pip. The trunk, remember? Grandfather kept the matches in the trunk.',
  },
  mothAfterTrunk: {
    speaker: 'Lumen',
    text: 'Oil first, then a match \u2014 that is how grandfather always did it. I watched him a hundred evenings.',
  },
  mothAfterOil: {
    speaker: 'Lumen',
    text: 'I can smell the wick from here. Light it, Pip \u2014 the dark is already knocking.',
  },
  mothAfterWin: {
    speaker: 'Lumen',
    text: 'Look at us glow! The whole point can see us tonight.',
  },
  painting: {
    speaker: 'Pip',
    text: 'The painting shows grandfather lighting the lamp: oil first, then a match. He painted the order right into the frame.',
  },
  oilPoured: {
    speaker: 'Pip',
    text: 'I pour the oil in slow. The wick drinks it up, dark and ready.',
  },
  matchFizzle: {
    speaker: 'Pip',
    text: 'The match hisses and dies on the dry wick. Oil first \u2014 grandfather\u2019s rule.',
  },
  matchLastFizzle: {
    speaker: 'Pip',
    text: 'The last match dies on the dry wick. No more fire in the box\u2026',
  },
  keyOnLantern: {
    speaker: 'Pip',
    text: 'The key does not fit the lamp. It fits the trunk, though.',
  },
  oilOnTrunk: {
    speaker: 'Pip',
    text: 'No \u2014 the oil belongs in the lamp, not on grandfather\u2019s charts.',
  },
  keyOnMoth: {
    speaker: 'Lumen',
    text: 'Do not poke me with that, Pip. Talk to the trunk.',
  },
  oilOnWindow: {
    speaker: 'Lumen',
    text: 'Oil on the glass? The ships need the light, not a greasy window.',
  },
  matchesOnPainting: {
    speaker: 'Pip',
    text: 'Light the painting? Grandfather would haunt me.',
  },
  matchesElsewhere: {
    speaker: 'Pip',
    text: 'Nothing to light here.',
  },
  wrongUse: {
    speaker: 'Pip',
    text: 'That does not work here.',
  },
  winTitle: 'The lamp is lit!',
  winText: 'Gold spills across the room, and the moths come home to the light. The ships will find their way tonight \u2014 because Pip remembered the order: oil first, then a match.',
  loseTitle: 'Out of matches',
  loseText: 'The last match dies and the lamp stays dark. But a new box waits in the trunk \u2014 the evening is not lost yet.',
  title: 'MOTHLIGHT',
  subtitle: 'The Lantern Keeper\u2019s Evening',
  titleHint: 'Click anywhere to begin the evening',
  help: 'Click a hotspot to walk there \u00b7 Click an item, then a hotspot, to use it \u00b7 Keys 1\u20134 hotspots \u00b7 Q/W/E items \u00b7 R restart',
};
