import type { Pack, Player, Team } from './types.ts';

/** The only filter for adult content (packs and teased pubs). Screens never check `adult` directly. */
export function visiblePacks<T extends { adult: boolean }>(packs: T[], adultEnabled: boolean): T[] {
  return packs.filter((p) => !p.adult || adultEnabled);
}

/** Why a pack can't start with these players, or null if it can. */
export function packBlocker(pack: Pack, players: Player[]): string | null {
  if (players.length < pack.minPlayers) return `Needs at least ${pack.minPlayers} players`;
  if (pack.mode === 'team' && players.length % 2 !== 0) return 'Team packs need an even number';
  return null;
}

/** Pairs players in order: 1+2, 3+4, … */
export function pairInOrder(players: Player[]): Team[] {
  const teams: Team[] = [];
  for (let i = 0; i + 1 < players.length; i += 2) {
    teams.push([players[i].id, players[i + 1].id]);
  }
  return teams;
}
