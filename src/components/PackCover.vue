<template>
  <div class="mat relative overflow-hidden p-5" :class="PACK_BG[pack.colour]">
    <!-- Three fanned mini-cards: the pack's own deck, peeking out. -->
    <div class="absolute -end-3 -top-8 flex" aria-hidden="true">
      <span
        v-for="(t, i) in fan"
        :key="t"
        class="border-ink block h-20 w-14 rounded-xl border-2"
        :class="CARD_TYPES[t].bg"
        :style="{
          transform: `rotate(${(i - 1) * 10}deg) translateY(${Math.abs(i - 1) * 6}px)`,
          marginInlineStart: i ? '-1.6rem' : '0',
        }"
      />
    </div>
    <div class="flex items-center gap-2 text-sm font-bold">
      <component :is="pack.mode === 'team' ? HeartHandshake : User" :size="16" aria-hidden="true" />
      {{ pack.mode === 'team' ? 'Team pack' : 'Solo pack' }}
    </div>
    <h3 class="mt-1 max-w-[70%] text-3xl">{{ pack.name }}</h3>
    <p class="mt-2 max-w-[85%] text-sm leading-snug font-medium">{{ pack.tagline }}</p>
    <div class="mt-4 flex flex-wrap items-center gap-2 text-sm font-bold">
      <span class="bg-paper/70 rounded-full px-3 py-1">{{ pack.cards.length }} cards</span>
      <span class="bg-paper/70 rounded-full px-3 py-1">{{ pack.minPlayers }}+ players</span>
      <span
        v-if="!owned"
        class="bg-ink text-paper ms-auto inline-flex items-center gap-1 rounded-full px-3 py-1"
      >
        <Lock :size="14" aria-hidden="true" /> Locked
      </span>
      <span
        v-else-if="pack.price === 'free'"
        class="bg-ink text-paper ms-auto rounded-full px-3 py-1"
        >Free</span
      >
    </div>
  </div>
</template>

<script setup lang="ts">
  import { computed } from 'vue';
  import { HeartHandshake, Lock, User } from 'lucide-vue-next';
  import type { CardType, Pack } from '@/engine/types';
  import { CARD_TYPES, PACK_BG } from '@/components/cardTypes';

  const props = defineProps<{ pack: Pack; owned: boolean }>();

  const fan = computed<CardType[]>(() => {
    const seen: CardType[] = [];
    for (const c of props.pack.cards) if (!seen.includes(c.type)) seen.push(c.type);
    return seen.slice(0, 3);
  });
</script>
