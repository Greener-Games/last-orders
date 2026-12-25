import { defineStore } from 'pinia';
import { ref } from 'vue';
import { load, persist } from '@/utils/storage';

export const useSettingsStore = defineStore('settings', () => {
  const ageConfirmed = ref(load('ageConfirmed', false));
  const soberMode = ref(load('soberMode', false));
  /** Device-local by design: enabling adult packs here never enables them on another device. */
  const adultEnabled = ref(load('adultEnabled', false));

  persist('ageConfirmed', ageConfirmed);
  persist('soberMode', soberMode);
  persist('adultEnabled', adultEnabled);

  return { ageConfirmed, soberMode, adultEnabled };
});
