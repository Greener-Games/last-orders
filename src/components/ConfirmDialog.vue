<template>
  <dialog
    ref="dialog"
    class="bg-paper text-ink border-ink m-auto w-[min(26rem,calc(100%-2rem))] rounded-3xl border-3 p-6 backdrop:bg-black/60"
    :style="{ boxShadow: 'var(--shadow-mat)' }"
    @cancel.prevent="emit('cancel')"
  >
    <h2 class="mb-3 text-2xl">{{ title }}</h2>
    <div class="mb-6 space-y-3 text-base leading-relaxed">
      <slot />
    </div>
    <div class="flex flex-col gap-3">
      <!-- Cancel comes first, so showModal() focuses it and the safe choice is the default. -->
      <button class="btn bg-white" @click="emit('cancel')">{{ cancelLabel }}</button>
      <button class="btn btn-brass" @click="emit('confirm')">{{ confirmLabel }}</button>
    </div>
  </dialog>
</template>

<script setup lang="ts">
  import { ref, watch } from 'vue';

  const props = defineProps<{
    open: boolean;
    title: string;
    confirmLabel: string;
    cancelLabel?: string;
  }>();
  const emit = defineEmits<{ confirm: []; cancel: [] }>();

  const dialog = ref<HTMLDialogElement | null>(null);

  watch(
    () => props.open,
    (open) => {
      if (open) dialog.value?.showModal();
      else dialog.value?.close();
    },
    { flush: 'post' },
  );
</script>
