<template>
  <main class="screen">
    <TopBar title="Pick a pack" :back="players.length ? '/players' : '/'" />

    <div class="mb-5">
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

    <ul class="flex flex-col gap-5">
      <li v-for="pack in visiblePacks" :key="pack.id">
        <button
          class="block w-full text-start transition-transform active:scale-[0.98]"
          :aria-label="`${pack.name}, ${pack.mode} pack`"
          @click="selected = pack.id"
        >
          <PackCover :pack="pack" :owned="isOwned(pack.id)" />
        </button>
      </li>
    </ul>

    <p v-if="hiddenOwnedCount" class="muted mt-5 text-center text-sm">
      {{ hiddenOwnedCount }} {{ hiddenOwnedCount === 1 ? 'pack' : 'packs' }} hidden by content
      settings
    </p>

    <!-- Pack sheet -->
    <Transition name="sheet">
      <div v-if="sheetPack" class="fixed inset-0 z-40 flex items-end justify-center">
        <button
          class="absolute inset-0 bg-black/55"
          aria-label="Close pack"
          tabindex="-1"
          @click="selected = null"
        />
        <section
          class="bg-paper text-ink border-ink relative w-full max-w-md rounded-t-[2rem] border-3 border-b-0 p-5 pb-6"
          role="dialog"
          aria-modal="true"
          :aria-label="sheetPack.name"
        >
          <div class="mb-4 flex items-start gap-3">
            <div class="flex-1">
              <h2 class="text-3xl">{{ sheetPack.name }}</h2>
              <p class="mt-1 font-medium">{{ sheetPack.tagline }}</p>
            </div>
            <button
              class="icon-btn text-ink hover:bg-ink/10 -me-2"
              aria-label="Close"
              @click="selected = null"
            >
              <X :size="22" aria-hidden="true" />
            </button>
          </div>

          <p class="mb-2 text-sm font-bold">A taste of what's inside</p>
          <ul class="mb-5 flex flex-col gap-2">
            <li
              v-for="c in samples"
              :key="c.id"
              class="border-ink rounded-2xl border-2 px-3 py-2 text-sm leading-snug font-semibold"
              :class="CARD_TYPES[c.type].bg"
            >
              {{ resolveText(c.text, demoNames, demoNames[1]) }}
            </li>
          </ul>

          <p v-if="sheetPack.mode === 'team'" class="mb-4 text-sm font-medium">
            Team pack: you'll pair up into couples before the first card.
          </p>

          <p v-if="blocker && isOwned(sheetPack.id)" class="mb-3 text-center font-bold">
            {{ blocker }}
          </p>

          <button
            v-if="!isOwned(sheetPack.id)"
            class="btn btn-brass w-full"
            @click="unlock(sheetPack.id)"
          >
            <LockOpen :size="20" aria-hidden="true" /> Unlock pack (prototype, free)
          </button>
          <button
            v-else
            class="btn btn-brass w-full"
            :disabled="!!blocker"
            @click="play(sheetPack.id)"
          >
            <Play :size="20" aria-hidden="true" /> Play {{ sheetPack.name }}
          </button>
        </section>
      </div>
    </Transition>
  </main>
</template>

<script setup lang="ts">
  import { computed, ref } from 'vue';
  import { storeToRefs } from 'pinia';
  import { useRouter } from 'vue-router';
  import { LockOpen, Play, X } from 'lucide-vue-next';
  import TopBar from '@/components/TopBar.vue';
  import PackCover from '@/components/PackCover.vue';
  import { CARD_TYPES } from '@/components/cardTypes';
  import { packBlocker } from '@/engine/catalogue';
  import { resolveText } from '@/engine/deal';
  import { useContentStore } from '@/stores/content.store';
  import { usePlayersStore } from '@/stores/players.store';
  import { SESSION_LENGTHS, useSessionStore } from '@/stores/session.store';

  const router = useRouter();
  const content = useContentStore();
  const { visiblePacks, hiddenOwnedCount } = storeToRefs(content);
  const { isOwned, unlock } = content;
  const { players } = storeToRefs(usePlayersStore());
  const session = useSessionStore();
  const { length } = storeToRefs(session);

  const selected = ref<string | null>(null);
  const sheetPack = computed(() => visiblePacks.value.find((p) => p.id === selected.value));
  const blocker = computed(() =>
    sheetPack.value ? packBlocker(sheetPack.value, players.value) : null,
  );

  const demoNames = [
    { id: 'a', name: 'Tom' },
    { id: 'b', name: 'Sam' },
    { id: 'c', name: 'Jo' },
  ];
  const samples = computed(() => {
    const cards = sheetPack.value?.cards ?? [];
    const step = Math.max(1, Math.floor(cards.length / 3));
    return [cards[step - 1], cards[step * 2 - 1], cards[cards.length - 1]].filter((c) => !!c);
  });

  function play(id: string) {
    const pack = content.getPack(id);
    if (!pack) return;
    if (pack.mode === 'team') {
      session.packId = id;
      void router.push('/teams');
      return;
    }
    session.start(id);
    void router.push('/play');
  }
</script>

<style scoped>
  .sheet-enter-active,
  .sheet-leave-active {
    transition: opacity 0.2s ease;
  }

  .sheet-enter-active section,
  .sheet-leave-active section {
    transition: transform 0.25s cubic-bezier(0.2, 0.9, 0.3, 1);
  }

  .sheet-enter-from,
  .sheet-leave-to {
    opacity: 0;
  }

  .sheet-enter-from section,
  .sheet-leave-to section {
    transform: translateY(100%);
  }
</style>
