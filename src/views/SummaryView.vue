<template>
  <main class="screen">
    <div v-if="pack" class="arch border-gilt bg-wood mt-2 h-44 w-36 self-center border-2 p-1">
      <img
        :src="paintUrl(pack.art)"
        :alt="`${pack.landlord}, landlord of ${pack.pub}`"
        class="arch size-full object-cover"
      />
    </div>
    <h1 class="gilt mt-3 text-center text-[2.1rem]">Time, gentlemen, please!</h1>
    <p class="muted mt-1.5 text-center">
      {{ pack?.pub }} · {{ state?.dealt ?? 0 }} {{ state?.dealt === 1 ? 'card' : 'cards' }} played
    </p>

    <section
      v-if="ranked.length"
      class="board bg-type-target mt-5 p-2"
      aria-labelledby="named-title"
    >
      <div class="board-inner px-4 py-3">
        <h2 id="named-title" class="text-gilt-light mb-3 text-center text-xl">
          Called out the most
        </h2>
        <ol class="flex flex-col gap-2.5">
          <li v-for="(r, i) in ranked" :key="r.player.id" class="flex items-center gap-3">
            <PlayerAvatar :player="r.player" />
            <span class="flex-1 font-semibold">{{ r.player.name }}</span>
            <span v-if="i === 0" class="text-gilt-light flex items-center gap-1 text-xs font-bold">
              <Crown :size="14" aria-hidden="true" /> Most called
            </span>
            <span class="w-7 text-end font-bold tabular-nums">{{ r.count }}</span>
          </li>
        </ol>
        <p v-if="state?.skipped" class="text-paper-dim mt-3 text-center text-sm">
          {{ state.skipped }} {{ state.skipped === 1 ? 'card was' : 'cards were' }} skipped. Totally
          fine.
        </p>
      </div>
    </section>

    <p class="muted mt-4 text-center text-sm">
      Drink water, eat something, and look after whoever had the most.
      <a href="https://www.drinkaware.co.uk" class="text-gilt-light underline">Drinkaware</a>
    </p>

    <div class="mt-auto flex flex-col gap-2.5 pt-6">
      <button class="btn btn-gilt" @click="again">
        <RotateCcw :size="20" aria-hidden="true" /> Another round here
      </button>
      <button class="btn btn-outline" @click="switchPack">Try another pub</button>
    </div>
  </main>
</template>

<script setup lang="ts">
  import { computed } from 'vue';
  import { storeToRefs } from 'pinia';
  import { useRouter } from 'vue-router';
  import { Crown, RotateCcw } from 'lucide-vue-next';
  import { paintUrl } from '@/components/cardTypes';
  import PlayerAvatar from '@/components/PlayerAvatar.vue';
  import { useSessionStore } from '@/stores/session.store';
  import { usePlayersStore } from '@/stores/players.store';

  const router = useRouter();
  const session = useSessionStore();
  const { state, pack } = storeToRefs(session);
  const { players } = storeToRefs(usePlayersStore());

  const ranked = computed(() =>
    players.value
      .map((player) => ({ player, count: state.value?.nameCounts[player.id] ?? 0 }))
      .sort((a, b) => b.count - a.count),
  );

  function again() {
    if (!pack.value) return;
    session.start(pack.value.id);
    void router.push('/play');
  }

  function switchPack() {
    session.end();
    void router.push('/');
  }
</script>

<style scoped>
  .arch {
    border-radius: 999px 999px 8px 8px;
  }
</style>
