// Match state for Stormpetal Duels: heroes, hands, three lanes, decks, energy and score.
import { CARDS, PLAYER_DECK, RIVALS } from './cards.js';

export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function shuffle(list, rng) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

let uid = 1;
export function makeCard(id) {
  return { uid: uid++, id, ...CARDS[id] };
}

export function makeBeast(card, laneSuit) {
  // Resonance: a beast played into the lane of its own suit strikes for +1.
  const resonant = card.suit === laneSuit;
  const guardBonus = card.keyword === 'Guard' ? 2 : 0;
  return {
    uid: card.uid, id: card.id, name: card.name, suit: card.suit, cost: card.cost,
    atk: card.atk + (resonant ? 1 : 0), hp: card.hp + guardBonus, maxHp: card.hp + guardBonus,
    keyword: card.keyword || '', text: card.text, resonant, justPlayed: true,
  };
}

export const LANES = [
  { suit: 'ember', name: 'Ember Lane' },
  { suit: 'tide', name: 'Tide Lane' },
  { suit: 'bloom', name: 'Bloom Lane' },
];

export function newMatch({ rivalIndex = 0, bonusCards = [], seed = 1, score = 0 } = {}) {
  const rng = makeRng(seed);
  const rival = RIVALS[rivalIndex];
  const state = {
    screen: 'battle', rivalIndex, rival, seed, rng, score,
    round: 1, phase: 'play', selected: -1, message: 'Your move — play cards, then end the turn.',
    log: [], winner: null, draft: [], bonusCards: [...bonusCards],
    player: { name: 'You, the Stormpetal Duelist', hp: 22, maxHp: 22, energy: 1, maxEnergy: 1, hand: [], deck: [], lanes: [null, null, null], fatigue: 0 },
    foe: { name: rival.name, hp: rival.heroHp, maxHp: rival.heroHp, energy: 1, maxEnergy: 1, hand: [], deck: [], lanes: [null, null, null], fatigue: 0 },
  };
  state.player.deck = shuffle([...PLAYER_DECK, ...bonusCards], rng).map(makeCard);
  state.foe.deck = shuffle(rival.deck, rng).map(makeCard);
  // The rival plays second with your board in plain sight, so you start a card up.
  for (let i = 0; i < 5; i++) drawCard(state, 'player');
  for (let i = 0; i < 4; i++) drawCard(state, 'foe');
  return state;
}

export function drawCard(state, side) {
  const hero = state[side];
  if (hero.deck.length === 0) {
    hero.fatigue += 1;
    hero.hp -= hero.fatigue;
    state.log.push(`${hero.name} has no cards left — fatigue ${hero.fatigue}.`);
    return null;
  }
  const card = hero.deck.pop();
  if (hero.hand.length < 7) hero.hand.push(card);
  return card;
}

export function startRound(state) {
  state.round += 1;
  for (const side of ['player', 'foe']) {
    const hero = state[side];
    // Your energy leads by one: the rival answers your board, so it answers with less.
    hero.maxEnergy = side === 'player' ? Math.min(6, state.round) : Math.min(6, Math.max(1, state.round - 1));
    hero.energy = hero.maxEnergy;
    drawCard(state, side);
  }
  state.phase = 'play';
  state.selected = -1;
  state.message = `Round ${state.round} — ${state.player.energy} energy. Your move.`;
}
