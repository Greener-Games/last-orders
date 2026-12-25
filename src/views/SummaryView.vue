<template>
  <main class="screen">
    <div class="mt-6 text-center">
      <PartyPopper :size="48" class="text-brass mx-auto" aria-hidden="true" />
      <h1 class="mt-3 text-5xl">That's last orders!</h1>
      <p class="muted mt-2 text-lg">
        {{ pack?.name }} · {{ state?.dealt ?? 0 }}
        {{ state?.dealt === 1 ? 'card' : 'cards' }} played
      </p>
    </div>

    <section v-if="ranked.length" class="mat bg-paper mt-8 p-5" aria-labelledby="named-title">
      <h2 id="named-title" class="mb-4 text-xl">Called out the most</h2>
      <ol class="flex flex-col gap-3">
        <li v-for="(r, i) in ranked" :key="r.player.id" class="flex items-center gap-3">
          <PlayerAvatar :player="r.player" />
          <span class="flex-1 font-semibold">{{ r.player.name }}</span>
          <Crown v-if="i === 0" :size="18" aria-label="Most named" />
          <span class="font-bold tabular-nums">{{ r.count }}</span>
        </li>
      </ol>
      <p v-if="state?.skipped" class="mt-4 text-sm font-medium">
        {{ state.skipped }} {{ state.skipped === 1 ? 'card was' : 'cards were' }} skipped. Totally
        fine.
      </p>
    </section>

    <p class="muted mt-6 text-center text-sm">
      Drink water, eat something, and look after whoever had the most.
      <a href="https://www.drinkaware.co.uk" class="text-paper underline">Drinkaware</a>
    </p>

    <div class="mt-auto flex flex-col gap-3 pt-8">
      <button class="btn btn-brass" @click="again">
        <RotateCcw :size="20" aria-hidden="true" /> Play {{ pack?.name }} again
      </button>
      <button class="btn btn-paper" @click="switchPack">Switch pack, same players</button>
    </div>
  </main>
</template>

<script setup lang="ts">
  import { computed } from 'vue';
  import { storeToRefs } from 'pinia';
  import { useRouter } from 'vue-router';
  import { Crown, PartyPopper, RotateCcw } from 'lucide-vue-next';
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
    void router.push('/packs');
  }
</script>
