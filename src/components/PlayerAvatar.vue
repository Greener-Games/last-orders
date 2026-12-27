<template>
  <span
    class="border-gilt text-paper inline-flex shrink-0 items-center justify-center rounded-full border-2 font-extrabold"
    :class="[avatarBg(player.id), size === 'lg' ? 'size-12 text-lg' : 'size-9 text-sm']"
    aria-hidden="true"
  >
    {{ initials }}
  </span>
</template>

<script setup lang="ts">
  import { computed } from 'vue';
  import type { Player } from '@/engine/types';
  import { avatarBg } from '@/components/cardTypes';

  const props = defineProps<{ player: Player; size?: 'md' | 'lg' }>();

  const initials = computed(() =>
    props.player.name
      .split(/\s+/)
      .map((w) => w[0])
      .join('')
      .slice(0, 2)
      .toUpperCase(),
  );
</script>
