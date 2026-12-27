<template>
  <article
    class="board relative flex min-h-[22rem] flex-1 flex-col p-2"
    :class="meta.bg"
    :aria-label="`${meta.label} card`"
  >
    <div class="board-inner flex flex-1 flex-col px-5 py-4">
      <header class="text-gilt-light flex items-center justify-center gap-2.5">
        <span class="bg-gilt-line h-px flex-1" aria-hidden="true"></span>
        <component :is="meta.icon" :size="18" aria-hidden="true" />
        <span class="font-sign text-lg">{{ meta.label }}</span>
        <component :is="meta.icon" :size="18" aria-hidden="true" />
        <span class="bg-gilt-line h-px flex-1" aria-hidden="true"></span>
      </header>
      <p v-if="dealt.card.type === 'rule'" class="text-paper-dim mt-1 text-center text-sm">
        Lasts {{ dealt.card.expiresAfter }} cards
      </p>

      <p class="card-text my-auto text-center font-bold text-balance">
        <template v-for="(part, i) in parts" :key="i">
          <strong v-if="part.name" class="font-sign text-gilt-light font-normal">{{
            part.text
          }}</strong>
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
        class="border-gilt-line mt-5 border-t border-dashed pt-3 text-center text-sm font-semibold"
      >
        Sober mode forfeit idea: {{ forfeit }}
      </p>

      <div v-else-if="quip" class="mt-5 flex items-center justify-center gap-2.5">
        <img :src="paintUrl(pack.art)" alt="" class="medallion size-10" />
        <p class="text-paper/90 text-[15px] leading-snug italic">
          “{{ quip }}”
          <span class="text-gilt ms-1 text-xs font-bold not-italic">{{ pack.landlord }}</span>
        </p>
      </div>
    </div>
  </article>
</template>

<script setup lang="ts">
  import { computed } from 'vue';
  import type { DealtCard, Pack, Player } from '@/engine/types';
  import { CARD_TYPES, paintUrl } from '@/components/cardTypes';
  import { FORFEITS, soberText } from '@/engine/sober';
  import TimerRing from '@/components/TimerRing.vue';

  const props = defineProps<{
    dealt: DealtCard;
    players: Player[];
    pack: Pack;
    sober: boolean;
    dealtKey: number;
  }>();

  const meta = computed(() => CARD_TYPES[props.dealt.card.type]);
  const text = computed(() => (props.sober ? soberText(props.dealt.text) : props.dealt.text));
  const forfeit = computed(() =>
    props.dealt.card.drinkUnits > 0 ? FORFEITS[props.dealtKey % FORFEITS.length] : null,
  );
  // ponytail: landlord speaks on every third card; tune the cadence after playtests.
  const quip = computed(() =>
    props.dealtKey % 3 === 0 && props.pack.quips.length
      ? props.pack.quips[Math.floor(props.dealtKey / 3) % props.pack.quips.length]
      : null,
  );

  /** Splits text so player names can be set in gilt: names are what people listen for. */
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
    font-size: clamp(1.6rem, 7.5vw, 2.15rem);
    line-height: 1.15;
    text-shadow: 0 2px 0 rgb(0 0 0 / 35%);
  }
</style>
