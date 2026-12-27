<template>
  <main class="screen">
    <div class="flex h-11 items-center justify-between">
      <span class="muted text-sm font-semibold">{{ playerSummary }}</span>
      <RouterLink to="/settings" class="icon-btn -me-2" aria-label="Settings">
        <Settings2 :size="22" aria-hidden="true" />
      </RouterLink>
    </div>

    <h1 class="title gilt mt-1">Last Orders</h1>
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

    <ul class="mt-5 grid grid-cols-2 gap-x-3 gap-y-4" aria-label="Pubs">
      <li v-for="pub in pubs" :key="pub.key">
        <component
          :is="pub.to ? 'RouterLink' : 'div'"
          :to="pub.to"
          class="flex flex-col gap-1"
          :aria-disabled="!pub.to || undefined"
        >
          <span class="relative block overflow-hidden rounded-md">
            <img
              :src="signUrl(pub.art)"
              :alt="`Pub sign of ${pub.pub}`"
              class="block aspect-[600/804] w-full object-cover"
              :class="{ 'brightness-60 saturate-[.35]': !pub.to }"
            />
            <span
              class="border-ink absolute end-2 top-2 rounded-full border-[1.5px] px-2.5 py-0.5 text-[11px] font-bold"
              :class="pub.badge === 'Free' ? 'bg-gilt-light text-ink' : 'bg-ink text-paper'"
            >
              {{ pub.badge }}
            </span>
          </span>
          <span class="font-sign text-gilt-light text-[17px] leading-tight">{{ pub.pub }}</span>
          <span class="text-paper-dim text-xs leading-snug">{{ pub.line }}</span>
        </component>
      </li>
    </ul>

    <p v-if="hiddenOwnedCount" class="muted mt-4 text-center text-sm">
      {{ hiddenOwnedCount }} {{ hiddenOwnedCount === 1 ? 'pub' : 'pubs' }} hidden by content
      settings
    </p>

    <RouterLink to="/players" class="panel mt-auto flex items-center gap-3 py-1.5 ps-3 pe-1">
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
  import { computed } from 'vue';
  import { storeToRefs } from 'pinia';
  import { Play, Settings2, Users } from 'lucide-vue-next';
  import PlayerAvatar from '@/components/PlayerAvatar.vue';
  import { UPCOMING_PUBS, paintUrl, pubLine, signUrl } from '@/components/cardTypes';
  import { useContentStore } from '@/stores/content.store';
  import { usePlayersStore } from '@/stores/players.store';
  import { useSessionStore } from '@/stores/session.store';

  const session = useSessionStore();
  const content = useContentStore();
  const { visiblePacks, hiddenOwnedCount } = storeToRefs(content);
  const { players } = storeToRefs(usePlayersStore());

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
    ...UPCOMING_PUBS.map((u) => ({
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
    font-size: clamp(3rem, 14vw, 3.6rem);
    line-height: 0.95;
    text-shadow: 3px 3px 0 var(--color-ink);
  }
</style>
