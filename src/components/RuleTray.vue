<template>
  <section v-if="rules.length" aria-label="Rules in play" class="mb-3">
    <ul class="flex flex-col gap-2">
      <li
        v-for="rule in rules"
        :key="rule.cardId"
        class="board-sm bg-type-rule flex items-start gap-3 px-3 py-2 text-sm"
      >
        <Scroll :size="18" class="text-gilt-light mt-0.5 shrink-0" aria-hidden="true" />
        <span class="flex-1 leading-snug">{{ sober ? soberText(rule.text) : rule.text }}</span>
        <span
          class="font-sign text-gilt-light shrink-0 tabular-nums"
          :aria-label="`${rule.remaining} cards left`"
        >
          {{ rule.remaining }}
        </span>
      </li>
    </ul>
  </section>
</template>

<script setup lang="ts">
  import { Scroll } from 'lucide-vue-next';
  import type { ActiveRule } from '@/engine/types';
  import { soberText } from '@/engine/sober';

  defineProps<{ rules: ActiveRule[]; sober: boolean }>();
</script>
