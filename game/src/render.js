// Rendering for Stormpetal Duels: title, the three-lane table, victory draft and defeat.
import { CARDS, RIVALS, SUITS } from './cards.js';
import { LANES } from './state.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export function suitIcon(suit, cls = 'suit-icon') {
  return `<svg class="${cls}" viewBox="0 0 100 100" aria-hidden="true"><path d="${SUITS[suit].glyph}" fill="currentColor"/></svg>`;
}

export function cardFace(card, { playable = false, selected = false, mini = false, action = '', index = -1 } = {}) {
  const suit = SUITS[card.suit];
  const stats = card.kind === 'beast'
    ? `<span class="stat atk" title="Attack">${card.atk}</span><span class="stat hp" title="Health">${card.hp}</span>`
    : '<span class="spell-tag">SPELL</span>';
  return `<button type="button" class="card suit-${card.suit}${mini ? ' mini' : ''}${playable ? ' playable' : ''}${selected ? ' selected' : ''}"
    style="--suit:${suit.color};--deep:${suit.deep}" data-action="${action}" data-index="${index}"
    aria-label="${esc(card.name)}, cost ${card.cost}, ${suit.label}. ${esc(card.text)}">
    <span class="card-top"><span class="cost" title="Energy cost">${card.cost}</span><span class="card-name">${esc(card.name)}</span></span>
    <span class="card-art">${suitIcon(card.suit, 'art-icon')}<span class="art-ring"></span></span>
    <span class="card-text">${esc(card.text)}</span>
    <span class="card-foot"><span class="suit-name">${suitIcon(card.suit)}${suit.label}</span>${stats}</span>
  </button>`;
}

function beastTile(beast, side, lane, fx) {
  if (!beast) return `<div class="lane-slot empty" data-action="lane" data-index="${lane}" data-side="${side}"><span>${side === 'player' ? 'Play a beast here' : 'Open lane'}</span></div>`;
  const suit = SUITS[beast.suit];
  const hits = fx.filter((e) => e.side === side && e.lane === lane && e.amount);
  const floats = hits.map((e) => `<span class="float-num ${e.type === 'heal' ? 'heal' : ''}">${e.type === 'heal' ? '+' : '−'}${e.amount}</span>`).join('');
  return `<div class="lane-slot beast suit-${beast.suit}${beast.justPlayed ? ' just-played' : ''}${beast.hp < beast.maxHp ? ' wounded' : ''}"
    style="--suit:${suit.color};--deep:${suit.deep}" data-side="${side}" data-index="${lane}">
    ${floats}
    <span class="beast-art">${suitIcon(beast.suit, 'art-icon')}</span>
    <span class="beast-main">
      <span class="beast-name">${esc(beast.name)}${beast.resonant ? ' <em class="resonance" title="Resonance: +1 attack in its own lane">◆ resonant</em>' : ''}</span>
      <span class="beast-sub">${suit.label}${beast.keyword ? ` · ${esc(beast.keyword)}` : ''}</span>
      <span class="beast-stats"><span class="stat atk">${beast.atk}</span><span class="stat hp">${beast.hp}</span></span>
    </span>
  </div>`;
}

function heroBar(state, side, fx) {
  const hero = state[side];
  const pct = Math.max(0, Math.min(100, (hero.hp / hero.maxHp) * 100));
  const pips = Array.from({ length: hero.maxEnergy }, (_, i) => `<span class="pip${i < hero.energy ? ' full' : ''}"></span>`).join('');
  const hit = fx.some((e) => e.type === 'heroDamage' && e.side === side);
  return `<div class="hero-bar ${side}${hit ? ' shaken' : ''}">
    <span class="hero-name">${esc(hero.name)}</span>
    <span class="hp-track"><span class="hp-fill" style="width:${pct}%"></span><span class="hp-label">♥ ${hero.hp} / ${hero.maxHp}</span></span>
    <span class="energy" title="Energy">${pips}<b>${hero.energy}/${hero.maxEnergy}</b></span>
    <span class="deck-count" title="Cards left in deck">▦ ${hero.deck.length}</span>
  </div>`;
}

function renderBattle(state, fx) {
  const foeHand = state.foe.hand.map((c, i) => cardFace(c, { mini: true, index: i })).join('');
  const foeLanes = state.foe.lanes.map((b, i) => beastTile(b, 'foe', i, fx)).join('');
  const laneLabels = LANES.map((l) => `<div class="lane-label suit-${l.suit}" style="--suit:${SUITS[l.suit].color}">${suitIcon(l.suit)} ${l.name}<small>matching suit +1 ⚔</small></div>`).join('');
  const myLanes = state.player.lanes.map((b, i) => beastTile(b, 'player', i, fx)).join('');
  const myHand = state.player.hand.map((c, i) => cardFace(c, {
    index: i, action: 'hand', selected: state.selected === i,
    playable: state.phase === 'play' && c.cost <= state.player.energy,
  })).join('');
  const log = state.log.slice(-5).map((line) => `<li>${esc(line)}</li>`).join('');
  const selected = state.player.hand[state.selected];
  const hint = selected
    ? (selected.kind === 'beast' ? `Choose a lane for ${esc(selected.name)} (keys Q W E).` : `${esc(selected.name)} resolves at once — click it again to cast.`)
    : 'Click a glowing card, then a lane. Keys 1–7 pick, Enter ends the turn.';
  return `<main class="table">
    <section class="board">
      ${heroBar(state, 'foe', fx)}
      <div class="foe-hand" aria-label="Opponent hand, face up">${foeHand || '<span class="no-cards">No cards in hand</span>'}</div>
      <div class="lanes foe-lanes">${foeLanes}</div>
      <div class="lanes lane-labels">${laneLabels}</div>
      <div class="lanes my-lanes">${myLanes}</div>
      <div class="my-hand" aria-label="Your hand">${myHand || '<span class="no-cards">No cards — end the turn.</span>'}</div>
      ${heroBar(state, 'player', fx)}
    </section>
    <aside class="rail">
      <h1 class="rail-title">STORMPETAL<br>DUELS</h1>
      <div class="score-box"><span>Score</span><b>${state.score}</b><span>Round ${state.round}</span></div>
      <div class="rival-box"><b>${esc(state.rival.name)}</b><span>${esc(state.rival.title)}</span><p>“${esc(state.rival.taunt)}”</p></div>
      <p class="message" role="status">${esc(state.message)}</p>
      <p class="hint">${hint}</p>
      <button type="button" class="end-turn" data-action="end-turn" ${state.phase !== 'play' ? 'disabled' : ''}>End Turn ⚔<small>both sides strike</small></button>
      <div class="rail-buttons">
        <button type="button" data-action="restart-match">↺ Restart match</button>
        <button type="button" data-action="mute">♪ Sound</button>
        <button type="button" data-action="title">☰ Title</button>
      </div>
      <ul class="log">${log}</ul>
    </aside>
  </main>`;
}

function renderTitle(state) {
  const fan = ['phoenixMoth', 'leviathanCalf', 'elderTreant', 'auroraSerpent']
    .map((id, i) => cardFace({ id, ...CARDS[id] }, { index: i })).join('');
  const ladder = RIVALS.map((r, i) => `<li><b>${['I', 'II', 'III'][i]}. ${esc(r.name)}</b><span>${esc(r.title)} · ♥ ${r.heroHp}</span></li>`).join('');
  return `<main class="title-screen">
    <div class="title-copy">
      <p class="kicker">A THREE-LANE CARD DUEL</p>
      <h1>STORMPETAL<br><span>DUELS</span></h1>
      <p class="tagline">Play beasts into the Ember, Tide and Bloom lanes. Match a suit to its lane for resonance, read your rival's open hand, then end the turn — every lane strikes at once.</p>
      <ul class="how">
        <li><b>1</b> Spend energy (it grows each round, to 6).</li>
        <li><b>2</b> Beasts block their lane; unblocked beasts hit the hero.</li>
        <li><b>3</b> Beat three rivals. Draft a new card after each win.</li>
      </ul>
      <button type="button" class="big-button" data-action="start">▶ Duel Pippa, Rival I</button>
      <p class="keys">Mouse or keys 1–7 · Q W E lanes · Enter end turn · M sound</p>
    </div>
    <div class="title-side">
      <div class="card-fan">${fan}</div>
      <ol class="ladder">${ladder}</ol>
    </div>
  </main>`;
}

function renderEnd(state) {
  const won = state.screen === 'victory';
  const champion = won && state.rivalIndex >= RIVALS.length - 1;
  const draft = won && !champion && state.draft.length
    ? `<p class="draft-label">Victory draft — pick one card to add to your deck:</p>
       <div class="draft-row">${state.draft.map((id, i) => cardFace({ id, ...CARDS[id] }, { action: 'draft', index: i, playable: true })).join('')}</div>`
    : '';
  return `<main class="end-screen ${won ? 'won' : 'lost'}">
    <p class="kicker">${champion ? 'CHAMPION OF THE GALE' : won ? `RIVAL ${['I', 'II', 'III'][state.rivalIndex]} DEFEATED` : 'THE STORM TAKES THIS ONE'}</p>
    <h1>${champion ? '👑 You rule the Stormpetal!' : won ? '🏆 VICTORY!' : '💀 DEFEAT'}</h1>
    <p class="end-line">${won
      ? `${esc(state.rival.name)} bows out with your hero at ♥ ${state.player.hp} after ${state.round} rounds.`
      : `${esc(state.rival.name)} wins in round ${state.round}. Your beasts fought well — shuffle up and strike again.`}</p>
    <div class="end-stats">
      <span>Score <b>${state.score}</b></span><span>Your hero ♥ <b>${Math.max(0, state.player.hp)}</b></span>
      <span>Rival hero ♥ <b>${Math.max(0, state.foe.hp)}</b></span><span>Rounds <b>${state.round}</b></span>
    </div>
    ${draft}
    <div class="end-buttons">
      ${won && !champion && !state.draft.length ? '<button type="button" class="big-button" data-action="next-rival">Next rival ▶</button>' : ''}
      ${champion ? '<button type="button" class="big-button" data-action="start">↺ New campaign</button>' : ''}
      ${!won ? '<button type="button" class="big-button" data-action="retry">↺ Retry this rival</button>' : ''}
      <button type="button" class="ghost-button" data-action="title">☰ Title screen</button>
    </div>
  </main>`;
}

export function render(state, fx = []) {
  if (state.screen === 'title') return renderTitle(state);
  if (state.screen === 'victory' || state.screen === 'defeat') return renderEnd(state);
  return renderBattle(state, fx);
}
