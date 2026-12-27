---
title: Last Orders — Product Requirements Document
status: Draft v0.4
owner: TBC
updated: 2026-12-24
tags: [prd, party-game, web-app, vue3]
---

# Last Orders — PRD

A pass-the-phone party game for groups (Picolo-style), built as a web app with a free starter pack and paid standalone packs, including an opt-in adult tier for couples.

> **v0.4 changes (prototype build):** packs declare `mode: solo | team`, which replaces `requiresPairing`. Solo cards name individual players; team cards centre on you and your teammate (`{teammate}` replaces `{partner}`), and teams are always pairs. The starter pack has no group cards (no prompts or votes). Packs are authored in `content/packs/*.md` and built and validated by `npm run content`.
>
> **v0.3 changes:** packs are standalone, with one pack per session and no combining (§6.0). Removed `requires` and `ageRating`; the app is 18+ throughout and `adult` is the only content flag. Pairing is confirmed as local, on one device. Added a pack-switch flow and dropped mid-session purchase. Pack size is settled at a minimum of 50 cards per pack, and repeats are allowed after a reuse gap.
>
> **v0.2 changes:** adult content gating (§8), pack manifest flags (§6.1), `{partner}` placeholder and pairing (§6.4, §7), adult content policy and compliance position (§12.2), pack catalogue (§6.5), phasing for couples/adult packs (§15).

## 1. Problem Statement

Groups at a house party want instant, zero-setup entertainment. Existing options are app-store-only, ad-heavy, or ship all content up front with no reason to return. Nothing solves the "we've done all these cards" problem after two sessions.

**Cost of not solving:** no repeat sessions, no revenue after install, no word-of-mouth (the game is only shared when it's still novel).

## 2. Goals

| Goal                                                                 | Measured by                                                 |
| -------------------------------------------------------------------- | ----------------------------------------------------------- |
| A group can start playing in under 45 seconds from URL to first card | Time-to-first-card, p50                                     |
| Sessions last a full "round set" without content fatigue             | Median cards dealt per session ≥ 40                         |
| Content is monetisable without gating the core loop                  | Free-to-paid conversion ≥ 3% of returning groups            |
| Adding a pack is a content task, not an engineering task             | New pack shippable with zero code changes                   |
| The game works on a bad house-party wifi connection                  | Full session playable offline after first load              |
| Nobody encounters adult content they didn't opt into                 | Zero adult packs visible with the toggle off, on any screen |

## 3. Non-Goals (v1)

- **Multi-device / networked play.** One device passed around. Sync adds lobby codes, presence, reconnection — a separate initiative.
- **User accounts as a requirement.** Anonymous local play only; an account exists purely to restore purchases.
- **User-generated cards.** Moderation liability and no clear v1 revenue. Architecture should not preclude it (see P2).
- **Native app store builds.** PWA first; wrappers only if store distribution proves necessary. Note: store policies on sexual content are stricter than UK law and may exclude adult packs from any wrapped build.
- **Photo/video capture dares.** Storage, consent, and moderation cost far exceeds value.
- **Explicit or pornographic content.** Adult packs are suggestive couples' dares (Smudge / Lovehoney _Oh!_ register), never graphic. See §11.2.
- **Formal age verification (ID / facial estimation).** Not required for this content profile; revisit only if the content policy in §11.2 changes.

## 4. Users

- **The Host** — opens the game, enters names, drives the session. Wants no setup friction.
- **The Group (4–10)** — passive until named by a card. Wants to be surprised and not singled out repeatedly.
- **The Couple (2)** — plays alone, usually late evening. Wants a deck that works at two players and an adult tier they control.
- **The Buyer** — usually the Host, at the end of a session or when the group wants a change of tone. Buying happens between sessions, never mid-card.

## 5. User Stories

**Host**

- As a host, I want to add player names in one screen so we can start immediately.
- As a host, I want to pick one pack for the session so the tone matches the group.
- As a host, I want to switch to a different pack without re-entering players so changing the vibe takes seconds.
- As a host, I want to set session length (Quick / Standard / Long) so the game has an ending.
- As a host, I want to remove a player mid-game so cards stop naming someone who left.

**Player**

- As a player, I want to skip a card without breaking the game so I'm never forced into something I'm uncomfortable with.
- As a player, I want persistent rule cards visible so I can remember what's still in force.
- As a player, I want a sober mode where drink instructions become forfeits so non-drinkers can play.

**Couple**

- As a couple, I want to nominate who's paired with whom on the shared device so partner cards name the right person. Pairing is local name-to-name matching in setup; there's no device or account pairing.
- As a couple, I want a deck that reaches a full Standard session with only two players.

**Adult content**

- As a device owner, I want adult packs hidden by default so they never appear at a mixed party or on a shared device.
- As a device owner, I want to switch adult content on in Settings with a clear confirmation of what I'm enabling.
- As a device owner, I want switching it off to hide adult packs instantly without losing my purchase.
- As a buyer, I want to know hidden purchases still exist so I don't think I've lost them.

**Buyer**

- As a buyer, I want to preview an expansion's tone before paying so I don't buy the wrong vibe.
- As a buyer, I want a newly bought pack to be playable straight away with the players already entered.
- As a buyer, I want to restore purchases on a new device so I'm not re-buying content.

## 6. Content Model — the core architectural decision

**Cards are data, never code.** A pack is a signed JSON manifest plus a card array. The engine understands _card types_, not card content.

### 6.0 Packs are standalone

- **One pack per session.** Packs are never combined, merged or layered.
- **Every pack is a complete game.** No pack depends on another one. The starter pack is free, not a prerequisite.
- **Switching packs** keeps players and pairings but starts a fresh session: new deck, empty rules tray, and history reset.
- **Consequence:** each pack has to carry its own intensity ramp, a mix of card types, and enough depth for its supported player counts. Content authors can't lean on another pack to fill gaps.
- **Minimum 50 cards per pack**, counted as a total regardless of player count. CI-enforced. Packs can be expanded later; adding cards to a pack is a content release.
- **Repeats are allowed** within a session, subject to the reuse gap in §7.

### 6.1 Pack manifest

```json
{
  "id": "pack.nightcap",
  "schemaVersion": 1,
  "name": "Nightcap",
  "description": "Flirty, warm, late-night.",
  "intensity": 4,
  "tags": ["couples", "flirty"],
  "minPlayers": 2,
  "price": { "tier": "standard" },
  "cardCount": 34,
  "locale": "en-GB",
  "adult": false,
  "textOnly": false,
  "requiresPairing": true,
  "prominentSkip": true
}
```

| Flag              | Default | Effect                                                                                                  |
| ----------------- | ------- | ------------------------------------------------------------------------------------------------------- |
| `adult`           | `false` | Pack is excluded everywhere unless the adult toggle is on (§8). Implies `textOnly` and `prominentSkip`. |
| `textOnly`        | `false` | CI rejects any illustrative imagery on card faces; generic type icons only. Forced `true` when `adult`. |
| `requiresPairing` | `false` | Activating the pack triggers the pairing step and enables `{partner}`.                                  |
| `prominentSkip`   | `false` | Skip renders as a visible button on the card face, not just a swipe.                                    |

### 6.2 Card schema

```json
{
  "id": "grudge.014",
  "type": "duel",
  "text": "{p1} and {p2}: thumb war. Loser drinks 2.",
  "slots": 2,
  "weight": 1.0,
  "intensity": 2,
  "tags": ["physical-light"],
  "minPlayers": 4,
  "duration": null,
  "expiresAfter": null,
  "drinkUnits": 2
}
```

### 6.3 Card types (v1 — closed set)

| Type     | Slots | Behaviour                                                         |
| -------- | ----- | ----------------------------------------------------------------- |
| `prompt` | 0     | Group-wide instruction, no named player                           |
| `target` | 1     | Names one player                                                  |
| `duel`   | 2     | Names two players, one outcome                                    |
| `rule`   | 0–1   | Persists for `expiresAfter` cards, shown in the active-rules tray |
| `timer`  | 0–2   | Countdown challenge, `duration` in seconds                        |
| `vote`   | 0     | Group votes, loser takes the forfeit                              |

**Rule:** adding a new card _type_ is an engine release. Adding cards or packs is not. Resist type proliferation — most ideas fit an existing type.

### 6.4 Placeholders

`{p1}`, `{p2}`, `{p3}` (distinct players), `{anyone}` (may repeat), `{host}`, `{group}`, `{partner}` (resolves to `{p1}`'s paired partner; only valid in packs with `requiresPairing`). Resolved at deal time, never at authoring time.

**Pairing is local.** It's a setup step on the one shared device, where players' names are matched into couples. It's stored in `sessionStore` and has no account, network or second-device involvement.

### 6.5 Pack catalogue

| Pack                    | Status          | Players    | Intensity | Adult   | Notes                                                           |
| ----------------------- | --------------- | ---------- | --------- | ------- | --------------------------------------------------------------- |
| Opening Round (starter) | Built, 52 cards | 2+         | 1–3       | No      | Free. The Jolly Badger                                          |
| 01 — Grudge Match       | Built, 50 cards | 4+         | 3–4       | No      | The Fighting Cocks                                              |
| 02 — Nightcap           | Built, 50 cards | 2+ (pairs) | 2–4       | No      | Team pack. The Velvet Fox                                       |
| 03 — Pub Quiz           | Built, 57 cards | 2+         | 1–3       | No      | Trivia, closest-wins, lists. The Quizzing Owl                   |
| 04 — After Hours        | Built, 54 cards | 2+ (pairs) | 2–4       | **Yes** | Adult couples team pack. The Cheeky Monkey                      |
| 05 — Loose Lips         | Built, 54 cards | 3+         | 2–4       | **Yes** | Adult group pack, no touching between players. The Saucy Magpie |

## 7. The Deal Engine

Weighted draw with fairness constraints — this is where the game feels good or bad:

- **Visibility filter (first)** — the pack picker reads only from `visiblePacks` (§10), so an adult pack can't be selected with the toggle off.
- **Reuse gap** — repeats are allowed, but a card can't reappear until at least N other cards have been drawn. N = 60% of the eligible deck after player-count filtering (30 for a full 50-card deck). Small groups and long sessions will see more repeats; that's by design.
- **Player cooldown** — a player cannot be `{p1}` twice within 4 cards; the engine rebalances toward least-recently-named players.
- **Intensity ramp** — session divided into thirds; intensity 1–2 cards weighted early, 3–4 late. Prevents the deck opening with the strongest card.
- **Rule budget** — max 3 concurrent active rules; a new rule card is suppressed if the budget is full.
- **Eligibility filter** — cards below `minPlayers` are excluded from the deck build, not skipped at draw time.
- **Pairing filter** — `{partner}` cards are excluded at build time for unpaired players; `{p1}` selection for those cards draws only from paired players.
- **Deterministic seed** — session seed stored so a session can be replayed for debugging.

Deck is built **once at session start** from the selected pack, then drawn from. Rebuild on a player or pairing change. A pack switch starts a new session instead of rebuilding.

## 8. Adult Content Gating

Adult packs are **off by default, invisible by default, and controlled per device.**

### 8.1 Behaviour

- **Settings toggle:** "Show adult packs". Off by default.
- **Device-local, never synced.** Purchases sync to the account; visibility does not. Enabling it on one device must not enable it on another device signed into the same account (e.g. a shared family tablet).
- **Confirmation every time it's enabled.** Dialog states what's being enabled, that content is for consenting adults, that every card is skippable, and that it can be switched off any time. Explicit confirm; cancel is the default action.
- **When off, adult packs are absent from everything:** store, library, pack picker, session summary, store prompts, search.
- **Turning off during an adult-pack session ends that session at once** and returns to the pack picker with players kept. Since packs aren't combined, nothing from it can carry on.
- **Purchases are retained, never revoked.** The library shows a neutral line — _"1 pack hidden by content settings"_ — without naming it, so hidden purchases don't become refund requests.
- **Subscription includes adult packs, hidden.** All-access entitlement grants them; visibility is still governed by the toggle.
- **No public exposure.** Adult manifests are never rendered on public, shareable or indexed pages; no sample cards outside the gate.

### 8.2 Threat model

This is **accidental-exposure prevention, not security.** Anyone who wants to can flip a local flag. That is acceptable: the goal is that nobody stumbles into adult content at a party or on a shared device. Do not spend budget beyond that.

### 8.3 Acceptance criteria

- Given a fresh install, when the user opens the store, then no adult pack appears.
- Given the toggle is off, when the user restores purchases that include an adult pack, then it is entitled but not shown, and the library displays the hidden count.
- Given the user enables the toggle, when they cancel the confirmation, then the toggle remains off.
- Given an adult-pack session is in progress, when the toggle is switched off, then the session ends, the pack picker opens with players retained, and the adult pack isn't listed.
- Given the toggle is on for device A, when the same account signs in on device B, then adult packs are hidden on device B.

## 9. Requirements

### P0 — Must have

- [ ] Age gate (18+ self-declaration) before first session; persisted locally.
- [ ] Player setup: add/remove names, min 2, max 12.
- [ ] Session length selector: Quick (25), Standard (50), Long (100) cards.
- [ ] Starter pack bundled in the client, playable fully offline.
- [ ] Single-pack selection per session. Pack switch keeps players and pairings and starts a fresh session.
- [ ] Tap-to-advance card view, swipe-to-skip, no accidental double-advance.
- [ ] Active rules tray, always visible, showing remaining lifespan.
- [ ] Sober mode toggle — substitutes every drink instruction with a forfeit (see RULES.md).
- [ ] Pack store: browse, preview 3 sample cards, purchase, then go straight to play with the current players.
- [ ] Purchase restore via email/social sign-in.
- [ ] End-of-session summary with a store prompt.
- [ ] Adult content toggle — off by default, device-local, confirmation on every enable (§8).
- [ ] Single `visiblePacks` selector feeds store, library and pack picker (§10).
- [ ] Hidden-purchase count shown in library when adult packs are hidden.

**Acceptance — pack switch**

- Given a session is in progress
- When the host picks a different pack (owned, or bought from the store)
- Then a new session starts on that pack, players and pairings are kept, and the deck, rules tray and history are reset.

### P0 for Nightcap release

- [ ] Pairing step on activating a `requiresPairing` pack; editable mid-session.
- [ ] `{partner}` placeholder and build-time pairing filter.
- [ ] `prominentSkip` card-face skip button.
- [ ] 2-player deck depth check: Nightcap on its own must reach a Standard session at 2 players. If it can't, more 2-player cards ship first.

### P1 — Should have

- [ ] Intensity filter (Tame / Standard / Spicy) applied at deck build.
- [ ] Per-player "sitting this one out" toggle without removal.
- [ ] Card report button (flags content ID for review).
- [ ] Bundle pricing and an "all packs" subscription.
- [ ] Optional PIN lock on the adult toggle for shared devices.

### P2 — Future considerations (design for, don't build)

- Multi-device sync — keep all session state in a single serialisable object so it can move server-side later. Adult toggle stays device-local even then.
- Custom packs / pack editor — keep the card schema strict and validated so third-party JSON is safe to ingest.
- Localisation — no string concatenation in card text; `{placeholders}` only, `locale` on every manifest.
- Territory gating — the `adult` flag is enough to block adult packs in a region if that's ever needed. No separate rating field.

## 10. Technical Architecture

Vite + Vue 3, Firebase-first. Start from the Vue template project, copied (not forked) and cleaned per its README.

**Frontend**

- Vue 3 + Vite, PWA with service-worker caching for offline play.
- Vanilla CSS with design tokens (no utility framework).
- Pinia store split: `sessionStore` (players, pairings, `packId`, deck, history), `contentStore` (packs, entitlements, `visiblePacks`), `settingsStore` (sober mode, `adultEnabled`).
- `adultEnabled` persists to `localStorage` only — never written to Firestore.
- Engine as a **framework-free TS module** (`/src/engine`) — pure functions, no Vue imports. Unit-testable and portable.

**Visibility — one selector, no exceptions**

```ts
// contentStore
const visiblePacks = computed(() =>
  catalogue.value.filter((p) => !p.adult || settings.adultEnabled),
);
```

Every screen reads `visiblePacks`. Filtering `p.adult` inside a component is a code-review reject — that's how one screen eventually leaks.

**Content delivery**

- Starter pack bundled at build time.
- Paid packs fetched from storage at unlock, then cached in IndexedDB.
- **Never ship paid card text to unentitled clients.** Store returns manifests and only serves the card array behind an entitlement check.
- Adult manifests are returned only to clients that request them with the adult flag; they're never part of the public catalogue response or any pre-rendered page.
- Switching the adult toggle off does not purge cached adult packs (purchase retained); it only removes them from `visiblePacks`.

**Backend (Firebase)**

- Auth: anonymous by default, upgraded on purchase.
- Firestore: `users/{uid}/entitlements` — array of owned pack IDs. No visibility state stored server-side.
- Cloud Function: payment webhook → write entitlement → issue signed content token.
- Storage: pack JSON, served via a function that validates the token.

**Realistic threat model:** an entitled user can extract pack JSON from their own cache. Accept this. The controls above stop casual scraping, not a determined developer. Do not spend engineering budget on client-side DRM.

**Content pipeline**

- Cards authored as Markdown (see pack files) → build script → validated JSON → published.
- CI fails the build on: fewer than 50 cards in a pack, unknown types, bad placeholders, missing `minPlayers`, `drinkUnits` > 3, `{partner}` in a pack without `requiresPairing`, or any illustrative image asset referenced by a `textOnly`/`adult` pack.

## 11. Monetisation

- **Starter pack:** free, ~45 cards, complete game.
- **Packs:** standalone, one-off purchase each, plus an all-access subscription (includes adult packs, hidden by default).
- **Purchase moment:** end-of-session summary and the pack picker. Don't interrupt mid-card. There's no mid-session purchase flow.
- **Adult packs are only marketed inside the gate.** No adult upsell in summaries or store prompts while the toggle is off.
- **No ads.** Ads in a pass-the-phone game are handed to a stranger's hands — poor experience, poor conversion.

## 12. Safety & Compliance

### 12.1 All packs

- 18+ age gate, plus store-listing age rating.
- Every card is skippable with no penalty — surfaced in the tutorial, not buried in settings.
- `drinkUnits` capped at 3 per card; **no chugging, no shots, no "finish your drink", no timed-consumption** cards in any pack. CI-enforced.
- No cards involving driving, medication, nudity, non-consensual contact, or targeting a specific player's appearance.
- Sober mode is a first-class feature, not an afterthought.
- Responsible-drinking notice at session start and in the summary, with a link to Drinkaware.

### 12.2 Adult packs

**Content policy (CI- and review-enforced):**

- Register: flirty, sensual, suggestive couples' dares and prompts — comparable to Smudge or Lovehoney _Oh!_. Not graphic, not explicit, not written for the purpose of sexual arousal.
- Text plus generic type icons only. No illustrative or photographic imagery on cards.
- Consent built in: cards invite, the recipient always chooses; skip is prominent on every card.
- Written for two consenting adults. No third parties, nothing involving anyone not playing.
- No content involving intoxication-as-consent, coercion, pain, or anything a reasonable player couldn't decline mid-card.

**Compliance position (UK):**

- **Online Safety Act Part 5** (mandatory "highly effective" age assurance) applies to provider _pornographic_ content. Adult packs as specified are not pornographic, and are text-only regardless — so Part 5 is not expected to apply. Self-declared 18+ plus the opt-in gate is proportionate.
- **ICO Children's Code:** self-declaration gate plus off-by-default adult content is a proportionate age-assurance measure for this risk level.
- **Changes that would reopen this:** adding imagery to adult cards, moving toward explicit content, or user-generated adult content. Any of these triggers a fresh legal review before build.

## 13. Success Metrics

**Leading (0–4 weeks)**

- Time to first card, p50 < 45s.
- Session completion rate (reached summary) ≥ 60%.
- Cards dealt per session, median ≥ 40.
- Skip rate per card — any card above 25% is flagged for rewrite.
- Adult-exposure incidents (reports of adult content seen with toggle off) = 0.

**Lagging (1–3 months)**

- Return sessions per group within 30 days ≥ 2.
- Free-to-paid conversion ≥ 3% of returning groups.
- Pack attach rate (avg. packs owned per paying user) ≥ 1.6.

## 14. Open Questions

- **[Legal]** Short consult with a UK digital/media solicitor before charging for adult packs — confirm the §12.2 position and territory restrictions.
- **[Legal]** Age-gate sufficiency and territory restrictions for a drinking-game listing generally.
- **[Engineering]** Payment provider — check its restricted-business terms cover couples/sexual-wellness content before building the adult store path.
- **[Design]** Does the intensity ramp feel good, or does the group want manual escalation control?
- **[Design]** Nightcap scope — keep the group-of-couples cards, or move them to a later "House Party" pack for a sharper 2-player product?
- **[Data]** Is per-card skip telemetry acceptable without an account? (Anonymous card-ID counters only; adult-pack telemetry stays on-device or is aggregated by pack only.)

## 15. Phasing

- **Phase 1 — Playable core (2–3 weeks):** engine module, session flow, pack picker and switch, starter pack, offline PWA, no payments.
- **Phase 2 — Commerce (2 weeks):** auth, entitlements, store UI, Grudge Match, restore, `visiblePacks` selector (even before any adult pack exists, so no screen is built without it).
- **Phase 3 — Polish (1–2 weeks):** intensity filter, telemetry, summary screen, content pipeline hardening.
- **Phase 4 — Couples (2 weeks):** pairing step, `{partner}`, `prominentSkip`, 2-player depth fixes, Nightcap release.
- **Phase 5 — Adult tier (1–2 weeks + legal check):** adult toggle and confirmation, hidden-purchase handling, `textOnly` CI rule, adult manifest isolation, first adult pack.
