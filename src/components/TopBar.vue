<template>
  <header class="mb-5 flex min-h-11 items-center gap-1">
    <button v-if="back" class="icon-btn -ms-2" aria-label="Back" @click="goBack">
      <ArrowLeft :size="24" aria-hidden="true" />
    </button>
    <h1 v-if="title" class="gilt flex-1 text-2xl">{{ title }}</h1>
    <span v-else class="flex-1"></span>
    <slot />
  </header>
</template>

<script setup lang="ts">
  import { ArrowLeft } from 'lucide-vue-next';
  import { useRouter } from 'vue-router';

  const props = defineProps<{ title: string; back?: string }>();
  const router = useRouter();

  function goBack() {
    void router.push(props.back ?? '/');
  }
</script>
