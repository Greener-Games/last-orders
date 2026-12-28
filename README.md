# Last Orders (prototype)

A pass-the-phone party drinking game. Pick a standalone pack, add players, and deal cards. Runs fully locally: no backend, no payments. Unlocks and settings are saved in the browser's local storage.

Built from the Vue 3 + Vite + Tailwind 4 template. Live at https://last-orders-4ebt.netlify.app. CI deploys every push to `main` once the `NETLIFY_AUTH_TOKEN` repo secret is set.

Product spec: [`docs/PRD.md`](docs/PRD.md). Player rules: [`docs/RULES.md`](docs/RULES.md).

## Run it

```sh
npm install
npm run dev
```

The dev server prints its URL. The template's deterministic-port plugin gives this project a stable port (27900). To test on a phone over wifi, run `npm run dev -- --host` and open the Network URL on the phone.

| Command                | What it does                                              |
| ---------------------- | --------------------------------------------------------- |
| `npm run content`      | Builds and validates `content/packs/*.md` into JSON       |
| `npm run check:engine` | Plays every pack end to end and asserts the dealing rules |
| `npm run lint`         | ESLint, Stylelint, Prettier and vue-tsc                   |
| `npm run build`        | Content, type-check and production build                  |

`dev` and `build` run `content` first, so editing a pack's Markdown is enough to change the game.

## How it's put together

```
content/packs/*.md     Pack source: frontmatter + one card table. Edit these in Obsidian.
scripts/build-packs.mjs  Markdown → src/content/packs.json, with the content policy enforced
src/engine/            Framework-free TypeScript. No Vue imports.
  deal.ts              Seeded draw, reuse gap, intensity ramp, player fairness, rule budget
  catalogue.ts         visiblePacks (the only adult filter), pack/player checks, pairing
  sober.ts             Drink → forfeit rewriting
  engine.check.ts      Runnable self-check
src/stores/            Pinia setup stores: settings, players, content, session
src/views/             Home → Players → Packs → (Teams) → Play → Summary, plus Settings
src/components/        GameCard, TimerRing, RuleTray, PackCover, ConfirmDialog, …
```

### Content rules (the build fails if any is broken)

- At least 50 cards per pack.
- Every pack is a pub: frontmatter needs `pub`, `art` (`badger`, `rooster`, `fox`, `owl`, `monkey` or `magpie`, matching `public/pubs/<art>-sign.webp` and `-paint.webp`), `landlord` and `landlordIntro`, plus at least 5 lines under `## Landlord lines`. Signs must follow [docs/ART_GUIDE.md](docs/ART_GUIDE.md); the build checks both images exist and the sign is 600 × 804.
- `mode: solo` packs may use `{p1}` `{p2}` `{p3}` `{anyone}`. `mode: team` packs add `{teammate}`.
- The free starter pack has no group cards (no `prompt` or `vote`).
- Adult packs (`adult: true`) are text-only and suggestive, never explicit. Physical cards are offers the other person can decline at no cost, and group adult packs never ask players to touch each other.
- At most 3 drinks per card. Every rule card needs a lifespan and every timer card a duration.

### Dealing rules

- **Reuse gap:** a card can't come back until 60% of the eligible deck has been drawn since its last appearance.
- **Intensity ramp:** gentler cards are weighted early, spicier ones late.
- **Fairness:** the least recently named player is picked first, and anyone named in the last 4 cards is held back.
- **Rule budget:** at most 3 rules can be active at once.
- **Skips:** a skipped card doesn't count toward the game length.

The session seed is stored, so a game can be replayed exactly.

## Prototype shortcuts

| Shortcut                                                     | Production version                       |
| ------------------------------------------------------------ | ---------------------------------------- |
| "Unlock pack" is free and stored in localStorage             | Payment provider + Firebase entitlements |
| All pack JSON ships in the bundle                            | Paid card text served behind entitlement |
| No adult packs yet; the toggle, confirmation and filter work | Adult pack content                       |
| No PWA/offline caching                                       | Service worker                           |
