<template>
  <main v-if="state && config && state.current" class="screen">
    <header class="mb-4 flex items-center gap-3">
      <RouterLink to="/" class="icon-btn -ms-2" aria-label="Pause and go home">
        <X :size="24" aria-hidden="true" />
      </RouterLink>
      <div class="flex-1">
        <div class="flex justify-between text-sm font-semibold">
          <span>{{ config.pack.name }}</span>
          <span class="muted tabular-nums">{{ state.dealt }} / {{ config.length }}</span>
        </div>
        <div
          class="bg-snug-deep mt-1 h-2.5 overflow-hidden rounded-full"
          role="progressbar"
          :aria-valuenow="state.dealt"
          :aria-valuemax="config.length"
          aria-label="Cards played"
        >
          <div
            class="bg-brass h-full rounded-full transition-[width] duration-300"
            :style="{ width: `${(state.dealt / config.length) * 100}%` }"
          />
        </div>
      </div>
    </header>

    <RuleTray :rules="activeRules" :sober="soberMode" />

    <div class="relative flex flex-1 flex-col" @pointerdown="onDown" @pointerup="onUp">
      <!-- Deck edge behind the live card, so it reads as a stack you're working through. -->
      <div
        class="mat bg-felt-line absolute inset-x-3 top-3 bottom-0 rotate-2 opacity-60"
        aria-hidden="true"
      />
      <Transition :name="lastAction" mode="out-in">
        <button
          :key="state.history.length"
          class="relative flex w-full flex-1 flex-col text-start select-none"
          :aria-label="finished ? 'Finish game' : 'Next card'"
          @click="advance"
        >
          <GameCard
            :dealt="state.current"
            :players="config.players"
            :sober="soberMode"
            :dealt-key="state.history.length"
          />
        </button>
      </Transition>
    </div>

    <p class="muted mt-4 text-center text-sm">
      {{
        finished
          ? 'Last card! Tap it to finish.'
          : config.pack.prominentSkip
            ? 'Not feeling a card? Skip it, no questions asked.'
            : "Tap the card when it's done, then pass the phone."
      }}
    </p>

    <div class="mt-3 grid grid-cols-2 gap-3">
      <button class="btn bg-paper" @click="doSkip">
        <SkipForward :size="20" aria-hidden="true" />
        Skip
      </button>
      <button class="btn btn-brass" @click="advance">
        {{ finished ? 'Finish' : 'Next card' }}
      </button>
    </div>
  </main>
</template>

<script setup lang="ts">
  import { computed, onMounted, ref } from 'vue';
  import { storeToRefs } from 'pinia';
  import { useRouter } from 'vue-router';
  import { SkipForward, X } from 'lucide-vue-next';
  import GameCard from '@/components/GameCard.vue';
  import RuleTray from '@/components/RuleTray.vue';
  import { useSessionStore } from '@/stores/session.store';
  import { useSettingsStore } from '@/stores/settings.store';

  const router = useRouter();
  const session = useSessionStore();
  const { state, config, finished } = storeToRefs(session);
  const { soberMode } = storeToRefs(useSettingsStore());

  const lastAction = ref<'deal' | 'skip'>('deal');

  // The rule on the current card shows on the card itself; the tray holds the ones still running.
  const activeRules = computed(
    () => state.value?.rules.filter((r) => r.cardId !== state.value?.current?.card.id) ?? [],
  );

  onMounted(() => {
    if (!state.value || !config.value) void router.replace('/packs');
  });

  function advance() {
    if (swiped) {
      swiped = false;
      return;
    }
    if (finished.value) {
      void router.push('/summary');
      return;
    }
    lastAction.value = 'deal';
    session.next();
  }

  function doSkip() {
    lastAction.value = 'skip';
    session.skip();
  }

  // Swipe left to skip, as well as the button.
  let startX = 0;
  let swiped = false;
  function onDown(e: PointerEvent) {
    startX = e.clientX;
  }
  function onUp(e: PointerEvent) {
    if (startX - e.clientX > 80) {
      swiped = true; // swallow the click that follows the swipe
      doSkip();
    }
  }
</script>

<style scoped>
  .deal-enter-active {
    transition: all 0.32s cubic-bezier(0.2, 0.9, 0.3, 1.15);
  }

  .deal-leave-active,
  .skip-leave-active {
    transition: all 0.18s ease-in;
  }

  .skip-enter-active {
    transition: all 0.25s ease-out;
  }

  .deal-enter-from {
    opacity: 0;
    transform: translateY(40px) rotate(4deg) scale(0.96);
  }

  .deal-leave-to {
    opacity: 0;
    transform: translateX(30%) rotate(8deg);
  }

  .skip-leave-to {
    opacity: 0;
    transform: translateX(-60%) rotate(-10deg);
  }

  .skip-enter-from {
    opacity: 0;
    transform: scale(0.95);
  }
</style>
