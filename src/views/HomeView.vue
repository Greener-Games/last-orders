<template>
  <main class="screen">
    <div class="flex h-11 items-center justify-between">
      <span class="muted text-sm font-semibold">{{ playerSummary }}</span>
      <RouterLink to="/settings" class="icon-btn -me-2" aria-label="Settings">
        <Settings2 :size="22" aria-hidden="true" />
      </RouterLink>
    </div>

    <h1 class="title gilt">Last Orders</h1>
    <p class="text-paper-dim mt-2">Pick a pub. Pass the phone. Do the card.</p>

    <RouterLink
      v-if="inProgress && session.pack"
      to="/play"
      class="panel mt-4 flex items-center gap-3 p-2 pe-4"
    >
      <img :src="paintUrl(session.pack.art)" alt="" class="medallion size-11" />
      <span class="flex-1">
        <span class="block text-sm font-semibold">Game in progress</span>
        <span class="font-sign text-gilt-light block">{{ session.pack.pub }}</span>
      </span>
      <Play :size="20" class="text-gilt-light" aria-hidden="true" />
      <span class="sr-only">Carry on playing</span>
    </RouterLink>

    <section class="-mx-4 my-auto py-4" aria-roledescription="carousel" aria-label="Pubs">
      <ul
        ref="track"
        class="track flex gap-3 overflow-x-auto px-[9%] pb-1"
        @scroll.passive="onScroll"
      >
        <li
          v-for="(pub, i) in pubs"
          :key="pub.key"
          class="slide w-full shrink-0"
          aria-roledescription="slide"
          :aria-label="`${i + 1} of ${pubs.length}: ${pub.pub}`"
        >
          <component
            :is="pub.to ? 'RouterLink' : 'div'"
            :to="pub.to"
            class="block transition-[opacity,scale] duration-300"
            :class="i === active ? 'opacity-100' : 'scale-95 opacity-60'"
          >
            <span class="relative block overflow-hidden rounded-md">
              <img
                :src="signUrl(pub.art)"
                :alt="`Pub sign of ${pub.pub}`"
                class="block aspect-[600/804] w-full object-cover"
                :class="{ 'brightness-60 saturate-[.35]': !pub.to }"
              />
              <span
                class="border-ink absolute end-3 top-3 rounded-full border-[1.5px] px-2.5 py-0.5 text-xs font-bold"
                :class="pub.badge === 'Free' ? 'bg-gilt-light text-ink' : 'bg-ink text-paper'"
              >
                {{ pub.badge }}
              </span>
            </span>
            <span class="font-sign text-gilt-light mt-2 block text-center text-2xl leading-tight">
              {{ pub.pub }}
            </span>
            <span class="text-paper-dim mt-0.5 block text-center text-sm">{{ pub.line }}</span>
          </component>
        </li>
      </ul>

      <div class="mt-2 flex justify-center gap-1" role="group" aria-label="Choose a pub">
        <button
          v-for="(pub, i) in pubs"
          :key="pub.key"
          class="flex size-6 items-center justify-center"
          :aria-label="`Show ${pub.pub}`"
          :aria-current="i === active || undefined"
          @click="goTo(i)"
        >
          <span
            class="block h-2 rounded-full transition-all"
            :class="i === active ? 'bg-gilt-light w-5' : 'bg-paper-dim/40 w-2'"
          ></span>
        </button>
      </div>
    </section>

    <p v-if="hiddenOwnedCount" class="muted mt-3 text-center text-sm">
      {{ hiddenOwnedCount }} {{ hiddenOwnedCount === 1 ? 'pub' : 'pubs' }} hidden by content
      settings
    </p>

    <RouterLink to="/players" class="panel flex items-center gap-3 py-1.5 ps-3 pe-1">
      <span v-if="players.length" class="flex">
        <PlayerAvatar
          v-for="(p, i) in players.slice(0, 5)"
          :key="p.id"
          :player="p"
          :class="{ '-ms-2': i > 0 }"
        />
      </span>
      <Users v-else :size="20" class="text-gilt-light" aria-hidden="true" />
      <span class="flex-1 truncate text-sm font-semibold">{{ playerNames }}</span>
      <span class="text-gilt-light flex min-h-11 items-center px-3 text-sm font-bold">
        {{ players.length ? 'Edit' : 'Add' }}
      </span>
    </RouterLink>
  </main>
</template>

<script setup lang="ts">
  import { computed, ref } from 'vue';
  import { storeToRefs } from 'pinia';
  import { Play, Settings2, Users } from 'lucide-vue-next';
  import PlayerAvatar from '@/components/PlayerAvatar.vue';
  import { paintUrl, pubLine, signUrl } from '@/components/cardTypes';
  import { useCarousel } from '@/composables/useCarousel';
  import { useContentStore } from '@/stores/content.store';
  import { usePlayersStore } from '@/stores/players.store';
  import { useSessionStore } from '@/stores/session.store';

  const session = useSessionStore();
  const content = useContentStore();
  const { visiblePacks, visibleUpcoming, hiddenOwnedCount } = storeToRefs(content);
  const { players } = storeToRefs(usePlayersStore());

  const track = ref<HTMLElement | null>(null);
  const { active, onScroll, goTo } = useCarousel(track);

  const inProgress = computed(() => !!session.state && !session.finished);

  const pubs = computed(() => [
    ...visiblePacks.value.map((p) => ({
      key: p.id,
      pub: p.pub,
      art: p.art,
      line: pubLine(p),
      to: `/pub/${p.id}`,
      badge: p.price === 'free' ? 'Free' : content.isOwned(p.id) ? 'Open' : 'Locked',
    })),
    ...visibleUpcoming.value.map((u) => ({
      key: u.pub,
      pub: u.pub,
      art: u.art,
      line: `${u.name} · coming soon`,
      to: undefined,
      badge: 'Soon',
    })),
  ]);

  const playerSummary = computed(() =>
    players.value.length ? `Tonight · ${players.value.length} players` : 'Tonight',
  );
  const playerNames = computed(() => {
    const names = players.value.map((p) => p.name);
    if (!names.length) return 'Who’s playing?';
    return names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names.at(-1)}` : names[0];
  });
</script>

<style scoped>
  .title {
    margin-top: 0.25rem;
    font-size: clamp(3rem, 14vw, 3.6rem);
    line-height: 0.95;
    text-shadow: 3px 3px 0 var(--color-ink);
  }

  /* Native scroll snapping: one sign centred, the next peeking in to invite a swipe. */
  .track {
    scroll-snap-type: x mandatory;
    scroll-padding-inline: 9%;
    scrollbar-width: none;
  }

  .track::-webkit-scrollbar {
    display: none;
  }

  .slide {
    scroll-snap-align: center;
  }
</style>
