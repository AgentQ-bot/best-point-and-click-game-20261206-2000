// Mothlight — shots.js: staged states for screenshots. Each shot is a
// real render of the game's own code: the same state a player would reach
// by playing, frozen at a telling moment. ?shot=start|play|puzzle|win

import { LINES } from './config.js';
import { beginEvening } from './state.js';

/** Put the game into the named staged state. Unknown names stay on the title. */
export function applyShot(game, shot) {
  if (shot === 'start') {
    // The title over a room that is already waiting: Pip by the lamp,
    // key and oil in his pockets, the intro line showing.
    game.mode = 'title';
    game.pip.x = 628;
    game.pip.targetX = 628;
    game.dialogue = { ...LINES.intro };
    return;
  }

  beginEvening(game);

  if (shot === 'play') {
    // Mid-evening: the trunk open, matches found, Lumen mid-sentence.
    game.trunkOpen = true;
    game.matches = 3;
    game.items.push({ id: 'matches', name: 'Matches', blurb: '3 left in the box.' });
    game.mothMet = true;
    game.mothHinted = true;
    game.pip.x = 980;
    game.pip.targetX = 980;
    game.pip.face = 1;
    game.dialogue = { ...LINES.mothAfterTrunk };
    return;
  }

  if (shot === 'puzzle') {
    // The puzzle's last beat: oil in, a match held up, Pip at the lamp.
    game.trunkOpen = true;
    game.matches = 3;
    game.items.push({ id: 'matches', name: 'Matches', blurb: '3 left in the box.' });
    game.lanternFilled = true;
    game.selected = 'matches';
    game.pip.x = 628;
    game.pip.targetX = 628;
    game.pip.face = -1;
    game.dialogue = { ...LINES.lanternFilled };
    return;
  }

  if (shot === 'win') {
    // The payoff: the lamp lit, moths home, the win panel up.
    game.trunkOpen = true;
    game.matches = 2;
    game.items.push({ id: 'matches', name: 'Matches', blurb: '2 left in the box.' });
    game.lanternFilled = true;
    game.lanternLit = true;
    game.mothMet = true;
    game.pip.x = 700;
    game.pip.targetX = 700;
    game.pip.face = -1;
    game.mode = 'won';
    game.dialogue = { ...LINES.lanternLit };
    return;
  }

  // Unknown shot: the plain title.
  game.mode = 'title';
}
