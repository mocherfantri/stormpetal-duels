// Card catalogue for Stormpetal Duels: four suits, readable costs, one clear job per card.
// Suits are told apart by colour AND shape: Ember (flame), Tide (wave), Bloom (leaf), Star (spark).
export const SUITS = {
  ember: { label: 'Ember', color: '#ff7a3c', deep: '#7a2408', glyph: 'M50 6 C62 26 82 38 82 62 a32 32 0 1 1 -64 0 C18 40 38 28 50 6 Z M50 44 C58 56 66 62 66 74 a16 16 0 1 1 -32 0 C34 62 43 55 50 44 Z' },
  tide: { label: 'Tide', color: '#38b6ff', deep: '#0a3d63', glyph: 'M6 38 C24 20 40 56 58 38 C72 24 84 30 94 38 L94 56 C76 74 60 38 42 56 C28 70 16 64 6 56 Z M6 66 C24 48 40 84 58 66 C72 52 84 58 94 66 L94 82 C76 98 60 66 42 82 C28 94 16 90 6 82 Z' },
  bloom: { label: 'Bloom', color: '#7ee06b', deep: '#1d5214', glyph: 'M84 14 C50 16 20 34 16 76 C14 88 20 92 30 90 C66 84 86 52 84 14 Z M26 82 C40 58 58 38 78 24 C60 46 42 66 26 82 Z' },
  star: { label: 'Star', color: '#ffd94d', deep: '#6b4e00', glyph: 'M50 4 L60 38 L96 38 L67 59 L78 94 L50 72 L22 94 L33 59 L4 38 L40 38 Z' },
};

// kind: 'beast' fights in a lane; 'spell' resolves at once. keyword text is shown on the card face.
export const CARDS = {
  cinderImp:   { name: 'Cinder Imp',    suit: 'ember', cost: 1, kind: 'beast', atk: 2, hp: 1, text: 'Swift spark, fragile.' },
  emberHound:  { name: 'Ember Hound',   suit: 'ember', cost: 2, kind: 'beast', atk: 3, hp: 2, text: 'Bites first, asks later.' },
  magmaTortoise:{ name: 'Magma Tortoise', suit: 'ember', cost: 4, kind: 'beast', atk: 3, hp: 6, keyword: 'Thorns 1', text: 'Thorns 1. A walking kiln.' },
  phoenixMoth: { name: 'Phoenix Moth',  suit: 'ember', cost: 5, kind: 'beast', atk: 6, hp: 4, text: 'It burns beautifully.' },
  kindle:      { name: 'Kindle',        suit: 'ember', cost: 2, kind: 'spell', text: 'Deal 3 to the weakest enemy beast, or their hero.' },
  tideSprite:  { name: 'Tide Sprite',   suit: 'tide', cost: 1, kind: 'beast', atk: 1, hp: 3, keyword: 'Lifebloom', text: 'Lifebloom: heal your hero when it strikes.' },
  reefKnight:  { name: 'Reef Knight',   suit: 'tide', cost: 3, kind: 'beast', atk: 3, hp: 4, keyword: 'Guard', text: 'Guard: +2 health in its lane.' },
  stormEel:    { name: 'Storm Eel',     suit: 'tide', cost: 3, kind: 'beast', atk: 4, hp: 2, text: 'All voltage, no patience.' },
  leviathanCalf:{ name: 'Leviathan Calf', suit: 'tide', cost: 6, kind: 'beast', atk: 7, hp: 7, text: 'The deep, still young.' },
  undertow:    { name: 'Undertow',      suit: 'tide', cost: 2, kind: 'spell', text: 'Return the strongest enemy beast to their hand.' },
  sproutCub:   { name: 'Sprout Cub',    suit: 'bloom', cost: 1, kind: 'beast', atk: 1, hp: 2, keyword: 'Lifebloom', text: 'Lifebloom: heal your hero when it strikes.' },
  thornStag:   { name: 'Thorn Stag',    suit: 'bloom', cost: 3, kind: 'beast', atk: 4, hp: 3, keyword: 'Thorns 1', text: 'Thorns 1. Antlers like brambles.' },
  elderTreant: { name: 'Elder Treant',  suit: 'bloom', cost: 5, kind: 'beast', atk: 4, hp: 8, keyword: 'Guard', text: 'Guard: +2 health in its lane.' },
  petalDancer: { name: 'Petal Dancer',  suit: 'bloom', cost: 2, kind: 'beast', atk: 2, hp: 3, text: 'Every step is a season.' },
  firstRain:   { name: 'First Rain',    suit: 'bloom', cost: 2, kind: 'spell', text: 'Heal your hero 4 and draw a card.' },
  starMole:    { name: 'Star Mole',     suit: 'star', cost: 1, kind: 'beast', atk: 2, hp: 2, text: 'Digs toward constellations.' },
  cometFox:    { name: 'Comet Fox',     suit: 'star', cost: 3, kind: 'beast', atk: 5, hp: 2, text: 'Here, then gone, then here.' },
  moonOwl:     { name: 'Moon Owl',      suit: 'star', cost: 2, kind: 'beast', atk: 2, hp: 2, text: 'Draw a card when played.' },
  auroraSerpent:{ name: 'Aurora Serpent', suit: 'star', cost: 5, kind: 'beast', atk: 5, hp: 6, keyword: 'Lifebloom', text: 'Lifebloom: heal your hero when it strikes.' },
  starfall:    { name: 'Starfall',      suit: 'star', cost: 3, kind: 'spell', text: 'Deal 2 to every enemy beast.' },
};

export const PLAYER_DECK = [
  'cinderImp', 'cinderImp', 'tideSprite', 'sproutCub', 'starMole',
  'emberHound', 'petalDancer', 'moonOwl', 'kindle', 'firstRain',
  'reefKnight', 'stormEel', 'thornStag', 'cometFox', 'undertow',
  'magmaTortoise', 'elderTreant', 'phoenixMoth', 'auroraSerpent', 'starfall',
];

// Three rivals: rising hero health, sharper decks, smarter play (ai.js reads `skill`).
export const RIVALS = [
  {
    name: 'Pippa the Petal-Thief', title: 'Rival I · garden scamp', heroHp: 16, skill: 1,
    taunt: 'Nice cards. Mind if I borrow the shiny ones?',
    deck: ['sproutCub', 'sproutCub', 'cinderImp', 'starMole', 'petalDancer', 'petalDancer',
      'tideSprite', 'emberHound', 'moonOwl', 'firstRain', 'thornStag', 'reefKnight',
      'kindle', 'cometFox', 'stormEel', 'elderTreant', 'undertow', 'magmaTortoise'],
  },
  {
    name: 'Captain Brinebeard', title: 'Rival II · storm corsair', heroHp: 21, skill: 2,
    taunt: 'The tide takes every hand eventually, duelist.',
    deck: ['tideSprite', 'tideSprite', 'cinderImp', 'starMole', 'emberHound', 'stormEel',
      'stormEel', 'reefKnight', 'reefKnight', 'moonOwl', 'undertow', 'kindle',
      'cometFox', 'thornStag', 'magmaTortoise', 'starfall', 'leviathanCalf', 'firstRain'],
  },
  {
    name: 'The Stormpetal Queen', title: 'Rival III · keeper of the gale', heroHp: 27, skill: 3,
    taunt: 'Every petal in this storm answers to me.',
    deck: ['cinderImp', 'starMole', 'tideSprite', 'emberHound', 'petalDancer', 'moonOwl',
      'stormEel', 'cometFox', 'thornStag', 'reefKnight', 'kindle', 'undertow',
      'starfall', 'magmaTortoise', 'elderTreant', 'phoenixMoth', 'auroraSerpent', 'leviathanCalf'],
  },
];

// Draft pool offered after each won match: one pick joins your deck for the next rival.
export const DRAFT_POOL = ['phoenixMoth', 'leviathanCalf', 'auroraSerpent', 'elderTreant', 'starfall', 'cometFox', 'magmaTortoise', 'undertow'];
