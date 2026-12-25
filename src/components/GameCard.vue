<template>
  <article
    class="mat relative flex min-h-[22rem] flex-1 flex-col p-6"
    :class="meta.bg"
    :aria-label="`${meta.label} card`"
  >
    <header class="mb-4 flex items-center gap-2 text-sm font-bold">
      <span
        class="border-ink bg-paper inline-flex size-9 items-center justify-center rounded-full border-2"
      >
        <component :is="meta.icon" :size="18" aria-hidden="true" />
      </span>
      {{ meta.label }}
      <span v-if="dealt.card.type === 'rule'" class="ms-auto opacity-75">
        Lasts {{ dealt.card.expiresAfter }} cards
      </span>
    </header>

    <p class="card-text my-auto font-bold text-balance">
      <template v-for="(part, i) in parts" :key="i">
        <strong
          v-if="part.name"
          class="decoration-ink/35 font-extrabold underline decoration-4 underline-offset-[0.18em]"
          >{{ part.text }}</strong
        >
        <template v-else>{{ part.text }}</template>
      </template>
    </p>

    <TimerRing
      v-if="dealt.card.type === 'timer' && dealt.card.duration"
      :key="dealtKey"
      :seconds="dealt.card.duration"
      class="mt-5"
    />

    <p
      v-if="sober && forfeit"
      class="border-ink/30 mt-5 border-t-2 border-dashed pt-3 text-sm font-semibold"
    >
      Sober mode forfeit idea: {{ forfeit }}
    </p>
  </article>
</template>

<script setup lang="ts">
  import { computed } from 'vue';
  import type { DealtCard, Player } from '@/engine/types';
  import { CARD_TYPES } from '@/components/cardTypes';
  import { FORFEITS, soberText } from '@/engine/sober';
  import TimerRing from '@/components/TimerRing.vue';

  const props = defineProps<{
    dealt: DealtCard;
    players: Player[];
    sober: boolean;
    dealtKey: number;
  }>();

  const meta = computed(() => CARD_TYPES[props.dealt.card.type]);
  const text = computed(() => (props.sober ? soberText(props.dealt.text) : props.dealt.text));
  const forfeit = computed(() =>
    props.dealt.card.drinkUnits > 0 ? FORFEITS[props.dealtKey % FORFEITS.length] : null,
  );

  /** Splits text so player names can be set heavier: names are what people listen for. */
  const parts = computed(() => {
    const names = props.players
      .filter((p) => props.dealt.named.includes(p.id))
      .map((p) => p.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    if (!names.length) return [{ text: text.value, name: false }];
    const re = new RegExp(`(${names.join('|')})`, 'g');
    return text.value
      .split(re)
      .filter(Boolean)
      .map((t) => ({ text: t, name: names.some((n) => new RegExp(`^${n}$`).test(t)) }));
  });
</script>

<style scoped>
  .card-text {
    font-size: clamp(1.6rem, 7vw, 2.15rem);
    line-height: 1.15;
  }
</style>
