<template>
  <RouterView v-slot="{ Component }">
    <Transition name="screen" mode="out-in">
      <component :is="Component" />
    </Transition>
  </RouterView>

  <div
    v-if="!ageConfirmed"
    class="bg-snug/95 fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-sm"
    role="dialog"
    aria-modal="true"
    aria-labelledby="age-title"
  >
    <div class="mat bg-paper w-full max-w-sm p-6 text-center">
      <Beer :size="44" class="mx-auto mb-3" aria-hidden="true" />
      <h2 id="age-title" class="mb-3 text-3xl">Are you 18 or over?</h2>
      <p class="mb-6 leading-relaxed">
        Last Orders is a drinking game for adults. Every card can be skipped, and sober mode swaps
        drinks for forfeits.
      </p>
      <div class="flex flex-col gap-3">
        <button class="btn btn-brass" @click="ageConfirmed = true">I'm 18 or over</button>
        <a class="btn-ghost text-ink hover:bg-ink/10" href="https://www.drinkaware.co.uk"
          >I'm not</a
        >
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { storeToRefs } from 'pinia';
  import { Beer } from 'lucide-vue-next';
  import { useSettingsStore } from '@/stores/settings.store';

  const { ageConfirmed } = storeToRefs(useSettingsStore());
</script>

<style>
  .screen-enter-active,
  .screen-leave-active {
    transition:
      opacity 0.18s ease,
      transform 0.18s ease;
  }

  .screen-enter-from {
    opacity: 0;
    transform: translateY(8px);
  }

  .screen-leave-to {
    opacity: 0;
  }
</style>
