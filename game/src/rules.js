// Rules of Stormpetal Duels: playing cards, spells, simultaneous lane combat, win and loss.
import { CARDS } from './cards.js';
import { LANES, drawCard, makeBeast } from './state.js';

export function canPlay(state, side, handIndex, laneIndex) {
  const hero = state[side];
  const card = hero.hand[handIndex];
  if (!card || card.cost > hero.energy) return false;
  if (card.kind === 'beast') return laneIndex >= 0 && laneIndex < 3 && !hero.lanes[laneIndex];
  return true;
}

export function playCard(state, side, handIndex, laneIndex = -1) {
  if (!canPlay(state, side, handIndex, laneIndex)) return null;
  const hero = state[side];
  const foe = state[side === 'player' ? 'foe' : 'player'];
  const [card] = hero.hand.splice(handIndex, 1);
  hero.energy -= card.cost;
  const events = [{ type: 'play', side, card: card.name }];
  if (card.kind === 'beast') {
    hero.lanes[laneIndex] = makeBeast(card, LANES[laneIndex].suit);
    state.log.push(`${hero.name} plays ${card.name} in ${LANES[laneIndex].name}.`);
    if (card.id === 'moonOwl') drawCard(state, side);
  } else {
    resolveSpell(state, side, card, events);
  }
  checkEnd(state);
  return events;
}

function hurtBeast(state, side, laneIndex, amount, events) {
  const beast = state[side].lanes[laneIndex];
  if (!beast || amount <= 0) return;
  beast.hp -= amount;
  events.push({ type: 'damage', side, lane: laneIndex, amount, name: beast.name });
  if (beast.hp <= 0) {
    state[side].lanes[laneIndex] = null;
    events.push({ type: 'death', side, lane: laneIndex, name: beast.name });
    state.log.push(`${beast.name} is swept away.`);
  }
}

function resolveSpell(state, side, card, events) {
  const hero = state[side];
  const foeSide = side === 'player' ? 'foe' : 'player';
  const foe = state[foeSide];
  state.log.push(`${hero.name} casts ${card.name}.`);
  if (card.id === 'kindle') {
    const lanes = foe.lanes.map((b, i) => (b ? i : -1)).filter((i) => i >= 0);
    if (lanes.length === 0) { foe.hp -= 3; events.push({ type: 'heroDamage', side: foeSide, amount: 3 }); }
    else hurtBeast(state, foeSide, lanes.sort((a, b) => foe.lanes[a].hp - foe.lanes[b].hp)[0], 3, events);
  } else if (card.id === 'undertow') {
    const lanes = foe.lanes.map((b, i) => (b ? i : -1)).filter((i) => i >= 0);
    if (lanes.length > 0) {
      const lane = lanes.sort((a, b) => foe.lanes[b].atk - foe.lanes[a].atk)[0];
      const beast = foe.lanes[lane];
      foe.lanes[lane] = null;
      // Back to hand as the printed card: resonance and Guard bonuses do not stack through a bounce.
      if (foe.hand.length < 7) foe.hand.push({ uid: beast.uid, id: beast.id, ...CARDS[beast.id] });
      events.push({ type: 'bounce', side: foeSide, lane, name: beast.name });
    }
  } else if (card.id === 'firstRain') {
    hero.hp = Math.min(hero.maxHp, hero.hp + 4);
    drawCard(state, side);
    events.push({ type: 'heal', side, amount: 4 });
  } else if (card.id === 'starfall') {
    for (let lane = 0; lane < 3; lane++) hurtBeast(state, foeSide, lane, 2, events);
  }
}

// All three lanes strike at once: beasts trade blows, unblocked beasts hit the hero.
export function resolveCombat(state) {
  const events = [];
  const strikes = [];
  for (let lane = 0; lane < 3; lane++) {
    for (const side of ['player', 'foe']) {
      const beast = state[side].lanes[lane];
      if (beast) strikes.push({ side, lane, beast });
    }
  }
  for (const { side, lane, beast } of strikes) {
    const foeSide = side === 'player' ? 'foe' : 'player';
    const target = state[foeSide].lanes[lane];
    if (target) {
      target.hp -= beast.atk;
      events.push({ type: 'damage', side: foeSide, lane, amount: beast.atk, name: target.name });
      if (target.keyword === 'Thorns 1') {
        beast.hp -= 1;
        events.push({ type: 'damage', side, lane, amount: 1, name: beast.name });
      }
    } else {
      state[foeSide].hp -= beast.atk;
      events.push({ type: 'heroDamage', side: foeSide, amount: beast.atk, name: beast.name });
    }
    if (beast.keyword === 'Lifebloom') {
      const hero = state[side];
      hero.hp = Math.min(hero.maxHp, hero.hp + 1);
      events.push({ type: 'heal', side, amount: 1 });
    }
  }
  for (let lane = 0; lane < 3; lane++) {
    for (const side of ['player', 'foe']) {
      const beast = state[side].lanes[lane];
      if (beast && beast.hp <= 0) {
        state[side].lanes[lane] = null;
        events.push({ type: 'death', side, lane, name: beast.name });
        state.log.push(`${beast.name} falls in ${LANES[lane].name}.`);
      } else if (beast) beast.justPlayed = false;
    }
  }
  checkEnd(state);
  return events;
}

export function checkEnd(state) {
  if (state.winner) return state.winner;
  if (state.foe.hp <= 0 && state.player.hp > 0) state.winner = 'player';
  else if (state.player.hp <= 0) state.winner = 'foe';
  if (state.winner === 'player') {
    state.score += 100 + state.player.hp * 5 + Math.max(0, 12 - state.round) * 10;
    state.screen = 'victory';
  } else if (state.winner === 'foe') {
    state.screen = 'defeat';
  }
  return state.winner;
}
