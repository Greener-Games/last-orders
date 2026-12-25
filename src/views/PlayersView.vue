<template>
  <main class="screen">
    <TopBar title="Who's playing?" />

    <form class="flex gap-2" @submit.prevent="addPlayer">
      <label for="player-name" class="flex-1">
        <span class="sr-only">Player name</span>
        <input
          id="player-name"
          ref="input"
          v-model="name"
          class="field"
          autocomplete="off"
          enterkeyhint="done"
          placeholder="Add a name"
          maxlength="20"
        />
      </label>
      <button class="btn btn-brass shrink-0 px-4" aria-label="Add player">
        <UserPlus :size="22" aria-hidden="true" />
      </button>
    </form>
    <p v-if="error" class="text-type-target mt-2 font-semibold" role="alert">{{ error }}</p>

    <TransitionGroup tag="ul" name="chip" class="mt-5 flex flex-col gap-2" aria-label="Players">
      <li v-for="p in players" :key="p.id" class="panel flex items-center gap-3 py-2 ps-3 pe-1">
        <PlayerAvatar :player="p" />
        <span class="flex-1 text-lg font-semibold">{{ p.name }}</span>
        <button class="icon-btn" :aria-label="`Remove ${p.name}`" @click="remove(p.id)">
          <X :size="20" aria-hidden="true" />
        </button>
      </li>
    </TransitionGroup>

    <p v-if="!players.length" class="muted mt-8 text-center">
      Add everyone who's playing. Cards will call people by these names.
    </p>

    <div class="mt-auto pt-8">
      <p class="muted mb-3 text-center text-sm">
        {{ players.length }} {{ players.length === 1 ? 'player' : 'players' }}
        <template v-if="players.length < 2"> · add at least 2</template>
      </p>
      <button
        class="btn btn-brass w-full"
        :disabled="players.length < 2"
        @click="router.push('/packs')"
      >
        Choose a pack
      </button>
    </div>
  </main>
</template>

<script setup lang="ts">
  import { ref } from 'vue';
  import { storeToRefs } from 'pinia';
  import { useRouter } from 'vue-router';
  import { UserPlus, X } from 'lucide-vue-next';
  import TopBar from '@/components/TopBar.vue';
  import PlayerAvatar from '@/components/PlayerAvatar.vue';
  import { usePlayersStore } from '@/stores/players.store';

  const router = useRouter();
  const store = usePlayersStore();
  const { players } = storeToRefs(store);
  const { remove } = store;

  const name = ref('');
  const error = ref<string | null>(null);
  const input = ref<HTMLInputElement | null>(null);

  function addPlayer() {
    error.value = store.add(name.value);
    if (!error.value) name.value = '';
    input.value?.focus();
  }
</script>

<style scoped>
  .chip-enter-active,
  .chip-leave-active {
    transition: all 0.2s ease;
  }

  .chip-enter-from,
  .chip-leave-to {
    opacity: 0;
    transform: translateX(-12px);
  }
</style>
