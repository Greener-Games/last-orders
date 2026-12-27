// Runnable engine self-check: `npm run check:engine`. Fails loudly if dealing logic breaks.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  createSession,
  drawNext,
  eligibleCards,
  reuseGap,
  skipCurrent,
  MAX_ACTIVE_RULES,
} from './deal.ts';
import { pairInOrder, visiblePacks, packBlocker } from './catalogue.ts';
import { soberText } from './sober.ts';
import type { Pack, Player, SessionConfig } from './types.ts';

const packs = JSON.parse(
  readFileSync(new URL('../content/packs.json', import.meta.url), 'utf8'),
) as Pack[];

const names = ['Tom', 'Sam', 'Alex', 'Jo', 'Priya', 'Kai'];
const makePlayers = (n: number): Player[] =>
  names.slice(0, n).map((name, i) => ({ id: `p${i}`, name }));

for (const pack of packs) {
  for (const n of [pack.minPlayers, 4, 6]) {
    if (n < pack.minPlayers || (pack.mode === 'team' && n % 2)) continue;
    const players = makePlayers(n);
    const config: SessionConfig = { pack, players, teams: pairInOrder(players), length: 100 };
    let state = createSession(42);
    const gap = reuseGap(eligibleCards(pack.cards, n).length);

    for (let i = 0; i < 100; i++) {
      state = i % 9 === 8 ? skipCurrent(config, state) : drawNext(config, state);
      const dealt = state.current!;
      assert.ok(!/\{\w+\}/.test(dealt.text), `${dealt.card.id} unresolved: ${dealt.text}`);
      assert.ok(state.rules.length <= MAX_ACTIVE_RULES, 'rule budget exceeded');
      const last = state.history.slice(-gap - 1, -1);
      assert.ok(!last.includes(dealt.card.id), `${dealt.card.id} repeated inside reuse gap`);
      if (pack.mode === 'team' && dealt.card.text.includes('{teammate}')) {
        const [a, b] = dealt.named;
        assert.ok(
          config.teams.some((t) => t.includes(a) && t.includes(b)),
          'wrong teammate',
        );
      }
    }
    assert.equal(state.dealt, 100 - Math.floor(100 / 9), `${pack.id}: dealt count off with skips`);
    const counts = Object.values(state.nameCounts);
    assert.ok(Math.max(...counts) - Math.min(...counts) <= 25, `${pack.id}@${n}: naming unfair`);
  }
}

// Same seed, same session.
const p = packs.find((x) => !x.adult && x.mode === 'solo')!;
const cfg: SessionConfig = { pack: p, players: makePlayers(4), teams: [], length: 10 };
const a = drawNext(cfg, drawNext(cfg, createSession(7)));
const b = drawNext(cfg, drawNext(cfg, createSession(7)));
assert.deepEqual(a.history, b.history, 'seeded sessions must replay');

// Adult gating and pack rules.
const adult = { ...p, id: 'pack.test-adult', adult: true };
assert.equal(visiblePacks([p, adult], false).length, 1);
assert.equal(visiblePacks([p, adult], true).length, 2);
assert.deepEqual(
  visiblePacks([{ adult: false }, { adult: true }], false),
  [{ adult: false }],
  'teased adult pubs must stay hidden',
);
const team = packs.find((x) => x.mode === 'team')!;
assert.ok(packBlocker(team, makePlayers(3)), 'odd players must block team packs');
assert.equal(packBlocker(team, makePlayers(4)), null);

// Sober mode never leaves a numeric drink instruction behind.
for (const pk of packs)
  for (const c of pk.cards) {
    assert.ok(
      !/drinks? \d|\d drinks?/i.test(soberText(c.text)),
      `sober miss ${c.id}: ${soberText(c.text)}`,
    );
  }

console.info('engine check passed');
