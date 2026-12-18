// Deterministic screenshot states (?shot=cover|title|victory|defeat&seed=N), built through the
// same state and rules the live game uses, so every screenshot is a real render of the game.
import { CARDS } from './cards.js';
import { makeBeast, makeCard, newMatch } from './state.js';
import { checkEnd } from './rules.js';

function place(state, side, lane, id, hpLoss = 0) {
  const beast = makeBeast(makeCard(id), ['ember', 'tide', 'bloom'][lane]);
  beast.hp -= hpLoss;
  beast.justPlayed = false;
  state[side].lanes[lane] = beast;
}

function setHand(state, side, ids) {
  state[side].hand = ids.map(makeCard);
}

export function shotState(name, seed) {
  const state = newMatch({ rivalIndex: 1, seed, score: 340 });
  state.round = 5;
  if (name === 'title') {
    state.screen = 'title';
    return state;
  }
  // A mid-duel table against Captain Brinebeard: every lane contested, hands face up.
  state.player.hp = 16;
  state.foe.hp = 11;
  state.player.energy = 3;
  state.player.maxEnergy = 5;
  state.foe.energy = 1;
  state.foe.maxEnergy = 5;
  place(state, 'foe', 0, 'emberHound');
  place(state, 'foe', 1, 'reefKnight', 2);
  place(state, 'foe', 2, 'stormEel');
  place(state, 'player', 0, 'magmaTortoise', 1);
  place(state, 'player', 1, 'tideSprite');
  place(state, 'player', 2, 'thornStag', 1);
  setHand(state, 'foe', ['undertow', 'cometFox', 'kindle', 'leviathanCalf']);
  setHand(state, 'player', ['phoenixMoth', 'firstRain', 'starfall', 'moonOwl', 'cinderImp']);
  state.selected = 4;
  state.message = 'Round 5 — Brinebeard is saving for the Leviathan. Strike now.';
  state.log = ['Captain Brinebeard plays Reef Knight in Tide Lane.', 'You play Thorn Stag in Bloom Lane.', 'Storm Eel hits your hero for 4.'];
  if (name === 'victory') {
    state.foe.hp = 0;
    state.player.hp = 9;
    state.draft = ['phoenixMoth', 'leviathanCalf', 'auroraSerpent'];
    checkEnd(state);
    state.draft = ['phoenixMoth', 'leviathanCalf', 'auroraSerpent'];
  }
  if (name === 'defeat') {
    state.player.hp = 0;
    state.foe.hp = 6;
    checkEnd(state);
  }
  return state;
}

export { CARDS };
