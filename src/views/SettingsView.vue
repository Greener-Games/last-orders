<template>
  <main class="screen">
    <TopBar title="Settings" />

    <ul class="flex flex-col gap-3">
      <li>
        <label for="sober" class="panel flex cursor-pointer items-center gap-4 p-4">
          <GlassWater :size="24" class="text-type-rule shrink-0" aria-hidden="true" />
          <span class="flex-1">
            <span class="block text-lg font-bold">Sober mode</span>
            <span class="muted block text-sm">Every drink becomes a forfeit.</span>
          </span>
          <input id="sober" v-model="soberMode" type="checkbox" class="toggle" />
        </label>
      </li>

      <li>
        <label for="adult" class="panel flex cursor-pointer items-center gap-4 p-4">
          <Flame :size="24" class="text-type-target shrink-0" aria-hidden="true" />
          <span class="flex-1">
            <span class="block text-lg font-bold">Show adult packs</span>
            <span class="muted block text-sm">Off by default. Only affects this device.</span>
          </span>
          <input
            id="adult"
            :checked="adultEnabled"
            type="checkbox"
            class="toggle"
            @click.prevent="toggleAdult"
          />
        </label>
      </li>
    </ul>

    <p v-if="adultEnabled && !hasAdultPacks" class="muted mt-3 text-sm">
      There aren't any adult packs in this prototype yet, so nothing new will appear.
    </p>

    <div class="mt-auto flex flex-col gap-2 pt-10">
      <button class="btn-ghost text-type-target" @click="resetOpen = true">
        <Trash2 :size="18" aria-hidden="true" /> Reset all prototype data
      </button>
      <p class="muted text-center text-xs">
        Last Orders prototype. Everything is saved on this device only.
      </p>
    </div>

    <ConfirmDialog
      :open="adultOpen"
      title="Show adult packs?"
      confirm-label="Show adult packs"
      cancel-label="Keep them hidden"
      @confirm="confirmAdult"
      @cancel="adultOpen = false"
    >
      <p>Adult packs are flirty, suggestive dares written for consenting adults.</p>
      <p>
        Every card can be skipped, no questions asked. You can turn this off any time, and your
        purchases stay safe.
      </p>
      <p>This only changes this device.</p>
    </ConfirmDialog>

    <ConfirmDialog
      :open="resetOpen"
      title="Reset everything?"
      confirm-label="Reset"
      @confirm="reset"
      @cancel="resetOpen = false"
    >
      <p>This clears players, unlocked packs, settings and any game in progress on this device.</p>
    </ConfirmDialog>
  </main>
</template>

<script setup lang="ts">
  import { ref } from 'vue';
  import { storeToRefs } from 'pinia';
  import { Flame, GlassWater, Trash2 } from 'lucide-vue-next';
  import TopBar from '@/components/TopBar.vue';
  import ConfirmDialog from '@/components/ConfirmDialog.vue';
  import packData from '@/content/packs.json';
  import { useSettingsStore } from '@/stores/settings.store';
  import { clearAll } from '@/utils/storage';

  const { soberMode, adultEnabled } = storeToRefs(useSettingsStore());
  const hasAdultPacks = packData.some((p) => p.adult);

  const adultOpen = ref(false);
  const resetOpen = ref(false);

  // Switching on always asks first; switching off is instant.
  function toggleAdult() {
    if (adultEnabled.value) adultEnabled.value = false;
    else adultOpen.value = true;
  }

  function confirmAdult() {
    adultEnabled.value = true;
    adultOpen.value = false;
  }

  function reset() {
    clearAll();
    window.location.assign(import.meta.env.BASE_URL);
  }
</script>

<style scoped>
  .toggle {
    appearance: none;
    flex-shrink: 0;
    width: 3.5rem;
    height: 2rem;
    border: 3px solid var(--color-ink);
    border-radius: 999px;
    background: var(--color-snug-deep);
    position: relative;
    cursor: pointer;
    transition: background-color 0.15s;
  }

  .toggle::after {
    content: '';
    position: absolute;
    inset-block-start: 2px;
    inset-inline-start: 2px;
    width: 1.35rem;
    height: 1.35rem;
    border-radius: 999px;
    background: var(--color-paper);
    transition: transform 0.15s;
  }

  .toggle:checked {
    background: var(--color-brass);
  }

  .toggle:checked::after {
    transform: translateX(1.5rem);
  }
</style>
