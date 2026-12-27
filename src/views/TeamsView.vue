<template>
  <main class="screen">
    <TopBar title="Pair up" :back="pack ? `/pub/${pack.id}` : '/'">
      <button class="btn-ghost" @click="shuffleTeams">
        <Shuffle :size="18" aria-hidden="true" /> Shuffle
      </button>
    </TopBar>

    <p class="muted mb-5">Who's with who? Tap one name, then another, to swap them.</p>

    <ul class="flex flex-col gap-4">
      <li v-for="(team, i) in teams" :key="i" class="panel p-3">
        <div class="flex items-center gap-2">
          <template v-for="(id, j) in team" :key="id">
            <Heart v-if="j === 1" :size="20" class="text-gilt-light shrink-0" aria-hidden="true" />
            <button
              class="flex flex-1 items-center gap-2 rounded-xl border-2 p-2 text-start font-semibold transition-colors"
              :class="picked === id ? 'border-gilt bg-snug-deep' : 'border-transparent'"
              :aria-pressed="picked === id"
              @click="pick(id)"
            >
              <PlayerAvatar :player="byId(id)" />
              <span class="truncate">{{ byId(id).name }}</span>
            </button>
          </template>
        </div>
      </li>
    </ul>

    <div class="mt-auto pt-8">
      <button class="btn btn-gilt w-full" :disabled="!pack" @click="start">
        <Play :size="22" aria-hidden="true" /> Play at {{ pack?.pub }}
      </button>
    </div>
  </main>
</template>

<script setup lang="ts">
  import { onMounted, ref } from 'vue';
  import { storeToRefs } from 'pinia';
  import { useRouter } from 'vue-router';
  import { Heart, Play, Shuffle } from 'lucide-vue-next';
  import TopBar from '@/components/TopBar.vue';
  import PlayerAvatar from '@/components/PlayerAvatar.vue';
  import type { Player } from '@/engine/types';
  import { usePlayersStore } from '@/stores/players.store';
  import { useSessionStore } from '@/stores/session.store';

  const router = useRouter();
  const playersStore = usePlayersStore();
  const { players, teams } = storeToRefs(playersStore);
  const { shuffleTeams } = playersStore;
  const session = useSessionStore();
  const { pack } = storeToRefs(session);

  const picked = ref<string | null>(null);

  onMounted(() => {
    if (!pack.value) void router.replace('/');
    playersStore.ensureTeams();
  });

  function byId(id: string): Player {
    return players.value.find((p) => p.id === id) ?? { id, name: '?' };
  }

  function pick(id: string) {
    if (!picked.value) picked.value = id;
    else {
      if (picked.value !== id) playersStore.swap(picked.value, id);
      picked.value = null;
    }
  }

  function start() {
    if (!pack.value) return;
    session.start(pack.value.id);
    void router.push('/play');
  }
</script>
