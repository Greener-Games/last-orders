import { defineStore, storeToRefs } from 'pinia';
import { computed, ref } from 'vue';
import packData from '@/content/packs.json';
import type { Pack } from '@/engine/types';
import { visiblePacks as filterVisible } from '@/engine/catalogue';
import { UPCOMING_PUBS } from '@/components/cardTypes';
import { load, persist } from '@/utils/storage';
import { useSettingsStore } from '@/stores/settings.store';

const catalogue = packData as Pack[];
/** Free pub first, then paid pubs, with adult pubs at the end of the wall. */
const order = (p: Pack) => (p.price === 'free' ? 0 : p.adult ? 2 : 1);

export const useContentStore = defineStore('content', () => {
  const { adultEnabled } = storeToRefs(useSettingsStore());
  // ponytail: prototype entitlements live in localStorage; Firebase entitlements replace this.
  const owned = ref<string[]>(load('owned', []));
  persist('owned', owned);

  /** The single source for store, library and pack picker. Never filter p.adult elsewhere. */
  const visiblePacks = computed(() =>
    [...filterVisible(catalogue, adultEnabled.value)].sort((a, b) => order(a) - order(b)),
  );
  /** Teased pubs, through the same adult filter as real packs. */
  const visibleUpcoming = computed(() => filterVisible(UPCOMING_PUBS, adultEnabled.value));
  const hiddenOwnedCount = computed(
    () => catalogue.filter((p) => p.adult && !adultEnabled.value && isOwned(p.id)).length,
  );

  /** Free packs are always owned. */
  function isOwned(id: string): boolean {
    const pack = catalogue.find((p) => p.id === id);
    return pack?.price === 'free' || owned.value.includes(id);
  }

  /** Prototype purchase: unlocks instantly, no payment. */
  function unlock(id: string): void {
    if (!owned.value.includes(id)) owned.value.push(id);
  }

  /** Looks a pack up among the visible ones only. */
  function getPack(id: string): Pack | undefined {
    return visiblePacks.value.find((p) => p.id === id);
  }

  return { visiblePacks, visibleUpcoming, hiddenOwnedCount, isOwned, unlock, getPack };
});
