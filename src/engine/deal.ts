import type { ActiveRule, Card, DealtCard, Player, SessionConfig, SessionState } from './types.ts';

export const MAX_ACTIVE_RULES = 3;
export const REUSE_GAP_RATIO = 0.6;
export const PLAYER_COOLDOWN = 4;

/** Seeded PRNG step (mulberry32). Returns [0..1) and the next state, so sessions replay exactly. */
export function nextRandom(state: number): [number, number] {
  const next = (state + 0x6d2b79f5) | 0;
  let t = next;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return [((t ^ (t >>> 14)) >>> 0) / 4294967296, next];
}

/** Intensity weights per third of the session: gentle openers, spicier finish. */
const RAMP: Record<number, number>[] = [
  { 1: 3, 2: 3, 3: 1, 4: 0.4 },
  { 1: 1.5, 2: 2, 3: 2, 4: 1 },
  { 1: 0.6, 2: 1, 3: 2, 4: 2.5 },
];

/** Cards playable with this many players. */
export function eligibleCards(cards: Card[], playerCount: number): Card[] {
  return cards.filter((c) => c.minPlayers <= playerCount);
}

/** Cards that must sit out because they were drawn too recently. */
export function reuseGap(eligibleCount: number): number {
  return Math.max(0, Math.min(Math.floor(eligibleCount * REUSE_GAP_RATIO), eligibleCount - 1));
}

/** Fresh session state. */
export function createSession(seed: number): SessionState {
  return {
    rng: seed | 0,
    dealt: 0,
    skipped: 0,
    history: [],
    lastNamed: {},
    nameCounts: {},
    rules: [],
    current: null,
  };
}

/** True once the configured number of cards has been dealt. */
export function isFinished(config: SessionConfig, state: SessionState): boolean {
  return state.dealt >= config.length;
}

function weightedPick(cards: Card[], weights: number[], roll: number): Card {
  const total = weights.reduce((a, b) => a + b, 0);
  let target = roll * total;
  for (let i = 0; i < cards.length; i++) {
    target -= weights[i] ?? 0;
    if (target <= 0) return cards[i];
  }
  return cards[cards.length - 1];
}

function pickPlayers(
  count: number,
  players: Player[],
  state: SessionState,
  rng: number,
): [Player[], number] {
  const drawIndex = state.history.length;
  let seed = rng;
  const scored = players.map((p) => {
    const [roll, next] = nextRandom(seed);
    seed = next;
    const last = state.lastNamed[p.id] ?? -Infinity;
    const cooling = drawIndex - last < PLAYER_COOLDOWN ? 1 : 0;
    // Least recently named first; cooldown pushes recent players back; roll breaks ties.
    return { p, key: cooling * 1e6 + (Number.isFinite(last) ? last : -1e5) + roll };
  });
  scored.sort((a, b) => a.key - b.key);
  return [scored.slice(0, count).map((s) => s.p), seed];
}

function slotCount(text: string): number {
  if (text.includes('{p3}')) return 3;
  if (text.includes('{p2}')) return 2;
  return 1;
}

function teammateOf(config: SessionConfig, playerId: string): Player | undefined {
  const team = config.teams.find((t) => t.includes(playerId));
  const otherId = team?.find((id) => id !== playerId);
  return config.players.find((p) => p.id === otherId);
}

/** Fill placeholders with player names. */
export function resolveText(text: string, named: Player[], teammate?: Player): string {
  return text
    .replaceAll('{p1}', named[0]?.name ?? 'Someone')
    .replaceAll('{p2}', named[1]?.name ?? 'someone')
    .replaceAll('{p3}', named[2]?.name ?? 'someone')
    .replaceAll('{anyone}', named[0]?.name ?? 'someone')
    .replaceAll('{teammate}', teammate?.name ?? 'your teammate');
}

/** Deal the next card. Pure: returns a new state. */
export function drawNext(config: SessionConfig, prev: SessionState): SessionState {
  const { pack, players, length } = config;
  let rng = prev.rng;
  const eligible = eligibleCards(pack.cards, players.length);
  const gap = reuseGap(eligible.length);
  const recent = new Set(gap ? prev.history.slice(-gap) : []);

  let pool = eligible.filter((c) => !recent.has(c.id));
  if (prev.rules.length >= MAX_ACTIVE_RULES) {
    const noRules = pool.filter((c) => c.type !== 'rule');
    if (noRules.length) pool = noRules;
  }
  if (!pool.length) pool = eligible;

  const third = Math.min(2, Math.floor((prev.dealt / Math.max(1, length)) * 3));
  const ramp = RAMP[third] ?? {};
  const weights = pool.map((c) => ramp[c.intensity] ?? 1);
  const [roll, afterRoll] = nextRandom(rng);
  rng = afterRoll;
  const card = weightedPick(pool, weights, roll);

  const [named, afterPlayers] = pickPlayers(slotCount(card.text), players, prev, rng);
  rng = afterPlayers;
  const teammate = named[0] ? teammateOf(config, named[0].id) : undefined;
  const namedIds = named.map((p) => p.id);
  if (teammate && card.text.includes('{teammate}')) namedIds.push(teammate.id);

  const dealtCard: DealtCard = {
    card,
    text: resolveText(card.text, named, teammate),
    named: namedIds,
  };

  const rules: ActiveRule[] = prev.rules
    .map((r) => ({ ...r, remaining: r.remaining - 1 }))
    .filter((r) => r.remaining > 0);
  if (card.type === 'rule' && card.expiresAfter) {
    rules.push({ cardId: card.id, text: dealtCard.text, remaining: card.expiresAfter });
  }

  const drawIndex = prev.history.length;
  const lastNamed = { ...prev.lastNamed };
  const nameCounts = { ...prev.nameCounts };
  for (const id of namedIds) {
    lastNamed[id] = drawIndex;
    nameCounts[id] = (nameCounts[id] ?? 0) + 1;
  }

  return {
    ...prev,
    rng,
    dealt: prev.dealt + 1,
    history: [...prev.history, card.id],
    lastNamed,
    nameCounts,
    rules,
    current: dealtCard,
  };
}

/** Replace the current card without penalty. The skipped card doesn't count toward length. */
export function skipCurrent(config: SessionConfig, prev: SessionState): SessionState {
  const skippedId = prev.current?.card.id;
  return drawNext(config, {
    ...prev,
    dealt: Math.max(0, prev.dealt - 1),
    skipped: prev.skipped + 1,
    rules: prev.rules.filter((r) => r.cardId !== skippedId),
  });
}
