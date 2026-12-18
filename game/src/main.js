// Stormpetal Duels controller: input, turn flow (play → rival → combat), campaign and draft.
import { DRAFT_POOL } from './cards.js';
import { newMatch, shuffle, startRound } from './state.js';
import { canPlay, checkEnd, playCard, resolveCombat } from './rules.js';
import { nextAiMove } from './ai.js';
import { render } from './render.js';
import { isMuted, setMuted, sfx } from './audio.js';
import { shotState } from './shots.js';

const root = document.getElementById('app');
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed')) || Math.floor(Math.random() * 1e9);
let campaign = { rivalIndex: 0, bonusCards: [], score: 0 };
let state = params.get('shot')
  ? shotState(params.get('shot'), seed)
  : { ...newMatch({ seed }), screen: 'title' };
let fx = [];
let busy = false;
let attempts = 0;

function draw() {
  root.innerHTML = render(state, fx);
  document.title = state.screen === 'battle' ? `Stormpetal Duels — Round ${state.round}` : 'Stormpetal Duels';
}

function showFx(events, ms = 750) {
  fx = events;
  draw();
  return new Promise((resolve) => setTimeout(() => { fx = []; resolve(); }, ms));
}

// One settlement path for every way a match can end: spell, combat, or fatigue at round start.
function settleEnd() {
  if (state.winner === 'player') {
    campaign.score = state.score;
    if (state.rivalIndex < 2 && state.draft.length === 0) state.draft = shuffle(DRAFT_POOL, state.rng).slice(0, 3);
    sfx.victory();
  } else if (state.winner === 'foe') {
    sfx.defeat();
  }
}

function startCampaign() {
  campaign = { rivalIndex: 0, bonusCards: [], score: 0 };
  startMatch();
}

function startMatch() {
  attempts += 1;
  state = newMatch({ rivalIndex: campaign.rivalIndex, bonusCards: campaign.bonusCards, seed: seed + campaign.rivalIndex * 7919 + attempts * 104729, score: campaign.score });
  state.message = `${state.rival.name}: “${state.rival.taunt}”`;
  fx = [];
  busy = false;
  draw();
}

async function endTurn() {
  if (busy || state.screen !== 'battle' || state.phase !== 'play') return;
  busy = true;
  state.selected = -1;
  state.phase = 'rival';
  state.message = `${state.rival.name} is thinking…`;
  sfx.turn();
  draw();
  await new Promise((r) => setTimeout(r, 550));
  // The rival's hand is face up, so its plays land one at a time where you can read them.
  for (let guard = 0; guard < 8 && !state.winner; guard++) {
    const move = nextAiMove(state);
    if (!move) break;
    state.message = `${state.rival.name} plays ${move.cardName}.`;
    sfx.play();
    await showFx(move.events, 620);
  }
  if (!state.winner) {
    state.phase = 'combat';
    state.message = '⚔ All lanes strike at once!';
    draw();
    await new Promise((r) => setTimeout(r, 420));
    const events = resolveCombat(state);
    if (events.some((e) => e.type === 'death')) sfx.death();
    else if (events.length) sfx.hit();
    if (events.some((e) => e.type === 'heal')) sfx.heal();
    await showFx(events, 900);
  }
  busy = false;
  if (!state.winner) {
    startRound(state);
    checkEnd(state); // fatigue on the round draw can end the match before anyone moves
  }
  settleEnd();
  draw();
}

function pickHand(index) {
  if (busy || state.screen !== 'battle' || state.phase !== 'play') return;
  const card = state.player.hand[index];
  if (!card) return;
  if (card.cost > state.player.energy) {
    state.message = `${card.name} costs ${card.cost} energy — you have ${state.player.energy}.`;
    draw();
    return;
  }
  if (card.kind === 'spell' && state.selected === index) {
    const events = playCard(state, 'player', index);
    state.selected = -1;
    state.message = `You cast ${card.name}.`;
    sfx.spell();
    settleEnd(); // a lethal Kindle earns the same draft and score as a combat win
    showFx(events || [], 650).then(draw);
    return;
  }
  state.selected = state.selected === index ? -1 : index;
  sfx.select();
  draw();
}

function pickLane(lane) {
  if (busy || state.screen !== 'battle' || state.phase !== 'play' || state.selected < 0) return;
  const index = state.selected;
  const card = state.player.hand[index];
  if (!card || card.kind !== 'beast') return;
  if (!canPlay(state, 'player', index, lane)) {
    state.message = 'That lane is occupied — beasts need an empty lane.';
    draw();
    return;
  }
  const events = playCard(state, 'player', index, lane);
  state.selected = -1;
  state.message = `You play ${card.name}.`;
  sfx.play();
  settleEnd();
  showFx(events || [], 500).then(draw);
}

root.addEventListener('click', (event) => {
  const el = event.target.closest('[data-action]');
  if (!el) return;
  const action = el.dataset.action;
  const index = Number(el.dataset.index);
  if (action === 'start') startCampaign();
  else if (action === 'hand') pickHand(index);
  else if (action === 'lane' && el.dataset.side === 'player') pickLane(index);
  else if (action === 'end-turn') endTurn();
  else if (action === 'restart-match' || action === 'retry') { if (!busy) startMatch(); }
  else if (action === 'title') { if (!busy) { state = { ...newMatch({ seed }), screen: 'title' }; draw(); } }
  else if (action === 'mute') { setMuted(!isMuted()); state.message = isMuted() ? 'Sound off.' : 'Sound on.'; draw(); }
  else if (action === 'draft') {
    campaign.bonusCards.push(state.draft[index]);
    campaign.rivalIndex += 1;
    startMatch();
  } else if (action === 'next-rival') {
    campaign.rivalIndex += 1;
    startMatch();
  }
});

document.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key >= '1' && key <= '7') pickHand(Number(key) - 1);
  else if (key === 'q') pickLane(0);
  else if (key === 'w') pickLane(1);
  else if (key === 'e') pickLane(2);
  else if (key === 'enter' || key === ' ') {
    if (state.screen === 'title') startCampaign();
    else if (state.screen === 'battle') endTurn();
  } else if (key === 'm') { setMuted(!isMuted()); draw(); }
  else if (key === 'r' && state.screen === 'battle' && !busy) startMatch();
});

// A small handle for the headless playtest: read state, never a cheat the UI offers.
window.__stormpetal = { get state() { return state; }, endTurn, pickHand, pickLane, startCampaign };

draw();
