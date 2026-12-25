import { defineStore, storeToRefs } from 'pinia';
import { computed, ref, watch } from 'vue';
import type { SessionConfig, SessionState } from '@/engine/types';
import { createSession, drawNext, isFinished, skipCurrent } from '@/engine/deal';
import { useContentStore } from '@/stores/content.store';
import { usePlayersStore } from '@/stores/players.store';
import { useSettingsStore } from '@/stores/settings.store';
import { load, persist } from '@/utils/storage';

export const SESSION_LENGTHS = [
  { id: 'quick', label: 'Quick', cards: 25 },
  { id: 'standard', label: 'Standard', cards: 50 },
  { id: 'long', label: 'Long', cards: 100 },
] as const;

export const useSessionStore = defineStore('session', () => {
  const content = useContentStore();
  const { players, teams } = storeToRefs(usePlayersStore());
  const { adultEnabled } = storeToRefs(useSettingsStore());

  const packId = ref<string | null>(load('packId', null));
  const length = ref<number>(load('length', 50));
  const state = ref<SessionState | null>(load('session', null));
  persist('packId', packId);
  persist('session', state);
  persist('length', length);

  const pack = computed(() => (packId.value ? content.getPack(packId.value) : undefined));
  const config = computed<SessionConfig | null>(() =>
    pack.value
      ? { pack: pack.value, players: players.value, teams: teams.value, length: length.value }
      : null,
  );
  const finished = computed(
    () => !!config.value && !!state.value && isFinished(config.value, state.value),
  );

  /** Starts a fresh session on the selected pack; players and teams carry over. */
  function start(id: string): void {
    packId.value = id;
    if (!config.value) return;
    state.value = drawNext(config.value, createSession(Date.now()));
  }

  /** Deals the next card. */
  function next(): void {
    if (config.value && state.value) state.value = drawNext(config.value, state.value);
  }

  /** Swaps the current card for another, no penalty. */
  function skip(): void {
    if (config.value && state.value) state.value = skipCurrent(config.value, state.value);
  }

  /** Clears the running session. */
  function end(): void {
    state.value = null;
  }

  // Turning adult content off ends an adult-pack session immediately.
  watch(adultEnabled, (on) => {
    if (!on && packId.value && !content.getPack(packId.value)) {
      state.value = null;
      packId.value = null;
    }
  });

  return { packId, length, state, pack, config, finished, start, next, skip, end };
});
