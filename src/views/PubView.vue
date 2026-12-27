<template>
  <main v-if="pack" class="screen">
    <div class="flex h-11 items-center">
      <RouterLink to="/" class="icon-btn -ms-2" aria-label="Back to pubs">
        <ArrowLeft :size="24" aria-hidden="true" />
      </RouterLink>
    </div>

    <img
      :src="signUrl(pack.art)"
      :alt="`Pub sign of ${pack.pub}`"
      class="-mt-6 block h-44 w-[132px] self-center rounded-md object-cover"
    />
    <h1 class="gilt mt-2 text-center text-[2rem]">{{ pack.pub }}</h1>

    <div class="mt-2 flex flex-wrap justify-center gap-1.5">
      <span class="chip">{{ pack.name }}</span>
      <span class="chip">{{ pack.mode === 'team' ? 'Team' : 'Solo' }}</span>
      <span class="chip">{{ pack.minPlayers }}+ players</span>
      <span class="chip">{{ pack.cards.length }} cards</span>
    </div>

    <div class="mt-4 flex items-start gap-2.5">
      <img :src="paintUrl(pack.art)" alt="" class="medallion size-11" />
      <div class="bg-paper text-ink flex-1 rounded-[4px_14px_14px_14px] px-3 py-2">
        <p class="text-[15px] leading-snug font-semibold">“{{ pack.landlordIntro }}”</p>
        <p class="text-wood mt-1 text-xs font-bold">{{ pack.landlord }}, landlord</p>
      </div>
    </div>

    <p class="muted mt-4 mb-2 text-sm font-bold">What’s on tap</p>
    <ul class="flex flex-col gap-2">
      <li
        v-for="c in samples"
        :key="c.id"
        class="board-sm px-3 py-2 text-sm leading-snug font-semibold"
        :class="CARD_TYPES[c.type].bg"
      >
        {{ resolveText(c.text, demoNames, demoNames[1]) }}
      </li>
    </ul>

    <div v-if="owned" class="mt-4">
      <p id="length-label" class="muted mb-2 text-sm font-semibold">Game length</p>
      <div class="segmented" role="group" aria-labelledby="length-label">
        <button
          v-for="l in SESSION_LENGTHS"
          :key="l.id"
          :aria-pressed="length === l.cards"
          @click="length = l.cards"
        >
          {{ l.label }} <span class="text-xs opacity-75">· {{ l.cards }}</span>
        </button>
      </div>
    </div>

    <div class="mt-auto pt-5">
      <p v-if="owned && blocker" class="mb-3 text-center text-sm font-semibold">
        {{ blocker }}.
        <RouterLink :to="`/players?pub=${pack.id}`" class="text-gilt-light underline"
          >Edit players</RouterLink
        >
      </p>
      <button v-if="!owned" class="btn btn-gilt w-full" @click="unlock(pack.id)">
        <LockOpen :size="20" aria-hidden="true" /> Unlock this pub
      </button>
      <p v-if="!owned" class="muted mt-2 text-center text-xs">Prototype: unlocking is free.</p>
      <button
        v-else
        class="btn btn-gilt w-full"
        :disabled="!!blocker && players.length >= 2"
        @click="play"
      >
        <Play :size="20" aria-hidden="true" /> Play at {{ pack.pub }}
      </button>
    </div>
  </main>
</template>

<script setup lang="ts">
  import { computed, onMounted } from 'vue';
  import { storeToRefs } from 'pinia';
  import { useRouter } from 'vue-router';
  import { ArrowLeft, LockOpen, Play } from 'lucide-vue-next';
  import { CARD_TYPES, paintUrl, signUrl } from '@/components/cardTypes';
  import { packBlocker } from '@/engine/catalogue';
  import { resolveText } from '@/engine/deal';
  import { useContentStore } from '@/stores/content.store';
  import { usePlayersStore } from '@/stores/players.store';
  import { SESSION_LENGTHS, useSessionStore } from '@/stores/session.store';

  const props = defineProps<{ id: string }>();
  const router = useRouter();
  const content = useContentStore();
  const { players } = storeToRefs(usePlayersStore());
  const session = useSessionStore();
  const { length } = storeToRefs(session);
  const { unlock } = content;

  const pack = computed(() => content.getPack(props.id));
  const owned = computed(() => content.isOwned(props.id));
  const blocker = computed(() => (pack.value ? packBlocker(pack.value, players.value) : null));

  const demoNames = [
    { id: 'a', name: 'Tom' },
    { id: 'b', name: 'Sam' },
    { id: 'c', name: 'Jo' },
  ];
  const samples = computed(() => {
    const cards = pack.value?.cards ?? [];
    const step = Math.max(1, Math.floor(cards.length / 3));
    return [cards[step - 1], cards[step * 2 - 1], cards[cards.length - 1]].filter((c) => !!c);
  });

  // An unknown or hidden pub (e.g. adult content switched off) goes back to the pub wall.
  onMounted(() => {
    if (!pack.value) void router.replace('/');
  });

  /** Starts a game here, collecting players or teams first when needed. */
  function play() {
    if (!pack.value) return;
    if (players.value.length < 2) {
      void router.push(`/players?pub=${pack.value.id}`);
      return;
    }
    if (pack.value.mode === 'team') {
      session.packId = pack.value.id;
      void router.push('/teams');
      return;
    }
    session.start(pack.value.id);
    void router.push('/play');
  }
</script>
