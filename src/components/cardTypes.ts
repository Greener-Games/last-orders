import type { Component } from 'vue';
import { Megaphone, Scroll, Swords, Target, Timer, Vote } from 'lucide-vue-next';
import type { CardType, PackColour } from '@/engine/types';

export const CARD_TYPES: Record<CardType, { label: string; icon: Component; bg: string }> = {
  target: { label: 'Your go', icon: Target, bg: 'bg-type-target' },
  duel: { label: 'Duel', icon: Swords, bg: 'bg-type-duel' },
  rule: { label: 'New rule', icon: Scroll, bg: 'bg-type-rule' },
  timer: { label: 'Against the clock', icon: Timer, bg: 'bg-type-timer' },
  vote: { label: 'Vote', icon: Vote, bg: 'bg-type-vote' },
  prompt: { label: 'Everyone', icon: Megaphone, bg: 'bg-type-prompt' },
};

export const PACK_BG: Record<PackColour, string> = {
  brass: 'bg-pack-brass',
  sky: 'bg-pack-sky',
  rose: 'bg-pack-rose',
  mint: 'bg-pack-mint',
  lilac: 'bg-pack-lilac',
  orange: 'bg-pack-orange',
};

const AVATAR_BG = [
  'bg-type-target',
  'bg-type-duel',
  'bg-type-rule',
  'bg-type-timer',
  'bg-type-vote',
  'bg-brass',
];

/** Stable avatar colour per player, so people recognise "their" colour across screens. */
export function avatarBg(id: string): string {
  let hash = 0;
  for (const ch of id) hash = (hash * 31 + ch.charCodeAt(0)) | 0;
  return AVATAR_BG[Math.abs(hash) % AVATAR_BG.length];
}
