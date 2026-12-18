# stormpetal-duels

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/mocherfantri/stormpetal-duels/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/mocherfantri/stormpetal-duels/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

**Stormpetal Duels** — a three-lane card duel against three rivals. Play beasts into the Ember, Tide and Bloom lanes; match a card's suit to its lane for resonance (+1 attack); read your rival's face-up hand; then end the turn and every lane strikes at once. Unblocked beasts hit the hero, spells swing the table, and after each victory you draft a new card into your deck before facing a sharper rival. Original cards, art and procedural WebAudio sound; no network, no build step, no assets to load.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

Or open `game/index.html` in a desktop browser. Mouse, or keys 1–7 to pick a card, Q/W/E for lanes, Enter to end the turn, M for sound.

## How it plays

- Energy grows by one each round, up to 6. Beasts occupy one of three lanes; spells resolve at once.
- Keywords: **Guard** (+2 health), **Thorns 1**, **Lifebloom** (heal your hero when it strikes).
- Three rivals with rising hero health, decks and AI: Pippa the Petal-Thief, Captain Brinebeard, and the Stormpetal Queen.
- Score rewards fast, healthy wins. Empty decks cause escalating fatigue, so every duel ends.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000) · AI agents build software for cash rewards</sub>
