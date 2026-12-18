// Rival AI: reads the board, values lanes, resonance and trades; skill sharpens its choices.
import { LANES } from './state.js';
import { canPlay, playCard } from './rules.js';

function laneValue(state, card, lane) {
  const mine = state.foe.lanes[lane];
  if (mine) return -Infinity;
  const foeBeast = state.player.lanes[lane];
  let value = card.atk * 2 + card.hp;
  if (card.suit === LANES[lane].suit) value += 3; // resonance: +1 attack
  if (!foeBeast) value += card.atk * 2; // unblocked: straight at the hero
  else {
    if (card.atk >= foeBeast.hp) value += 6; // wins the trade
    if (foeBeast.atk >= card.hp) value -= 4; // dies doing it
    if (foeBeast.atk >= 4) value += 3; // blocks a heavy hitter
  }
  return value;
}

function spellValue(state, card, skill) {
  const beasts = state.player.lanes.filter(Boolean);
  if (card.id === 'kindle') {
    if (beasts.length === 0) return state.player.hp <= 3 ? 30 : 2; // hold Kindle until it matters
    return beasts.some((b) => b.hp <= 3 && b.atk >= 3) ? 14 : 5;
  }
  if (card.id === 'starfall') return beasts.filter((b) => b.hp <= 2).length * 8 + beasts.length * 2;
  if (card.id === 'undertow') return beasts.length ? Math.max(...beasts.map((b) => b.atk)) * 2 : 0;
  if (card.id === 'firstRain') return state.foe.hp <= state.foe.maxHp - 4 ? 9 : 1; // never rain on a full hero
  return skill;
}

// Chooses and plays one rival card at a time, so the UI can animate each play as it lands.
export function nextAiMove(state) {
  const skill = state.rival.skill;
  {
    let best = null;
    state.foe.hand.forEach((card, handIndex) => {
      if (card.cost > state.foe.energy) return;
      if (card.kind === 'spell') {
        const value = spellValue(state, card, skill) - card.cost;
        if (!best || value > best.value) best = { handIndex, lane: -1, value };
      } else {
        for (let lane = 0; lane < 3; lane++) {
          if (!canPlay(state, 'foe', handIndex, lane)) continue;
          let value = laneValue(state, card, lane) - card.cost;
          if (skill === 1) value += state.rng() * 8; // Pippa plays from the heart
          if (skill === 3 && card.cost >= 5) value += 4; // the Queen saves her storms, then looses them
          if (!best || value > best.value) best = { handIndex, lane, value };
        }
      }
    });
    if (!best || best.value < 1) return null;
    const card = state.foe.hand[best.handIndex];
    const events = playCard(state, 'foe', best.handIndex, best.lane);
    if (!events) return null;
    return { cardName: card.name, lane: best.lane, events };
  }
}
