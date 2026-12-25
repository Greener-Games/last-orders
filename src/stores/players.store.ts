import { defineStore } from 'pinia';
import { ref } from 'vue';
import type { Player, Team } from '@/engine/types';
import { pairInOrder } from '@/engine/catalogue';
import { load, persist } from '@/utils/storage';

export const MAX_PLAYERS = 12;

export const usePlayersStore = defineStore('players', () => {
  const players = ref<Player[]>(load('players', []));
  const teams = ref<Team[]>(load('teams', []));

  persist('players', players);
  persist('teams', teams);

  /** Adds a player; returns an error message if the name can't be used. */
  function add(rawName: string): string | null {
    const name = rawName.trim();
    if (!name) return 'Type a name first';
    if (players.value.length >= MAX_PLAYERS) return `${MAX_PLAYERS} players is the limit`;
    if (players.value.some((p) => p.name.toLowerCase() === name.toLowerCase()))
      return `${name} is already playing`;
    players.value.push({ id: crypto.randomUUID(), name });
    return null;
  }

  /** Removes a player and any team they were in. */
  function remove(id: string): void {
    players.value = players.value.filter((p) => p.id !== id);
    teams.value = teams.value.filter((t) => !t.includes(id));
  }

  /** Rebuilds teams if they no longer cover every player exactly once. */
  function ensureTeams(): void {
    const ids = new Set(players.value.map((p) => p.id));
    const covered = teams.value.flat();
    const valid =
      covered.length === players.value.length &&
      new Set(covered).size === covered.length &&
      covered.every((id) => ids.has(id));
    if (!valid) teams.value = pairInOrder(players.value);
  }

  /** Swaps two players between (or within) teams. */
  function swap(a: string, b: string): void {
    teams.value = teams.value.map((t) => t.map((id) => (id === a ? b : id === b ? a : id)) as Team);
  }

  /** Random pairings. */
  function shuffleTeams(): void {
    const shuffled = [...players.value].sort(() => Math.random() - 0.5);
    teams.value = pairInOrder(shuffled);
  }

  return { players, teams, add, remove, ensureTeams, swap, shuffleTeams };
});
