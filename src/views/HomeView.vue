<template>
  <main class="screen">
    <div class="flex justify-end">
      <RouterLink to="/settings" class="icon-btn" aria-label="Settings">
        <Settings2 :size="24" aria-hidden="true" />
      </RouterLink>
    </div>

    <!-- The hero is the deck itself: a loose fan of beer-mat cards on the table. -->
    <div class="relative mx-auto mt-4 mb-10 h-64 w-full max-w-xs" aria-hidden="true">
      <div
        v-for="(c, i) in fan"
        :key="c.type"
        class="mat fan-card absolute inset-x-10 top-4 flex h-56 flex-col p-4"
        :class="c.bg"
        :style="{ '--r': `${c.rot}deg`, '--x': `${c.x}px`, '--d': `${i * 70}ms` }"
      >
        <component :is="c.icon" :size="22" />
        <span class="mt-auto text-lg leading-tight font-extrabold">{{ c.line }}</span>
      </div>
    </div>

    <h1 class="title text-center">Last Orders</h1>
    <p class="muted mt-3 text-center text-lg">Pass the phone. Do the card. Nobody gets left out.</p>

    <div class="mt-auto flex flex-col gap-3 pt-10">
      <button v-if="inProgress" class="btn btn-brass" @click="router.push('/play')">
        <Play :size="22" aria-hidden="true" /> Carry on playing
      </button>
      <button
        class="btn"
        :class="inProgress ? 'btn-paper' : 'btn-brass'"
        @click="router.push('/players')"
      >
        <Users :size="22" aria-hidden="true" /> {{ inProgress ? 'New game' : 'Start a game' }}
      </button>
      <button class="btn-ghost" @click="router.push('/packs')">Browse packs</button>
    </div>
  </main>
</template>

<script setup lang="ts">
  import { computed } from 'vue';
  import { useRouter } from 'vue-router';
  import { Play, Settings2, Users } from 'lucide-vue-next';
  import { CARD_TYPES } from '@/components/cardTypes';
  import { useSessionStore } from '@/stores/session.store';

  const router = useRouter();
  const session = useSessionStore();
  const inProgress = computed(() => !!session.state && !session.finished);

  const fan = [
    { type: 'rule', rot: -14, x: -46, line: 'No first names for 10 cards.' },
    { type: 'duel', rot: 9, x: 44, line: 'Sam vs Jo: thumb war.' },
    { type: 'target', rot: -2, x: 0, line: 'Tom, show us your last photo.' },
  ].map((c) => ({ ...c, ...CARD_TYPES[c.type as keyof typeof CARD_TYPES] }));
</script>

<style scoped>
  .title {
    font-size: clamp(3.5rem, 17vw, 5.25rem);
    line-height: 0.9;
    letter-spacing: -0.04em;
    color: var(--color-brass);
    text-shadow: 4px 4px 0 var(--color-ink);
  }

  .fan-card {
    transform: translateX(var(--x)) rotate(var(--r));
    animation: deal 0.5s cubic-bezier(0.2, 0.9, 0.3, 1.2) both;
    animation-delay: var(--d);
  }

  @keyframes deal {
    from {
      opacity: 0;
      transform: translate(0, 60px) rotate(0deg);
    }
  }
</style>
