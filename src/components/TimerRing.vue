<template>
  <div class="flex items-center gap-4">
    <div class="relative size-20 shrink-0" role="timer" :aria-label="`${remaining} seconds left`">
      <svg viewBox="0 0 80 80" class="size-full -rotate-90" aria-hidden="true">
        <circle
          cx="40"
          cy="40"
          r="34"
          fill="none"
          stroke="currentColor"
          stroke-opacity="0.2"
          stroke-width="8"
        />
        <circle
          cx="40"
          cy="40"
          r="34"
          fill="none"
          stroke="currentColor"
          stroke-width="8"
          stroke-linecap="round"
          :stroke-dasharray="CIRC"
          :stroke-dashoffset="CIRC * (1 - remaining / seconds)"
          class="transition-[stroke-dashoffset] duration-1000 ease-linear"
        />
      </svg>
      <span
        class="absolute inset-0 flex items-center justify-center text-2xl font-extrabold tabular-nums"
      >
        {{ remaining }}
      </span>
    </div>
    <button
      v-if="!running && remaining === seconds"
      class="btn btn-outline flex-1"
      @click.stop="start"
    >
      <Play :size="20" aria-hidden="true" /> Start {{ seconds }}s
    </button>
    <p v-else-if="remaining === 0" class="text-xl font-extrabold">Time's up!</p>
    <button v-else class="btn btn-outline flex-1" @click.stop="stop">Done early</button>
  </div>
</template>

<script setup lang="ts">
  import { onBeforeUnmount, ref } from 'vue';
  import { Play } from 'lucide-vue-next';

  const props = defineProps<{ seconds: number }>();
  const CIRC = 2 * Math.PI * 34;

  const remaining = ref(props.seconds);
  const running = ref(false);
  let handle: number | undefined;

  function start() {
    running.value = true;
    handle = window.setInterval(() => {
      remaining.value = Math.max(0, remaining.value - 1);
      if (remaining.value === 0) stop();
    }, 1000);
  }

  function stop() {
    running.value = false;
    window.clearInterval(handle);
    if (remaining.value > 0) remaining.value = 0;
    navigator.vibrate?.(200);
  }

  onBeforeUnmount(() => window.clearInterval(handle));
</script>
