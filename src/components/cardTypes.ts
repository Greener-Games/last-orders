import type { Component } from 'vue';
import { Megaphone, Scroll, Swords, Target, Timer, Vote } from 'lucide-vue-next';
import type { CardType, Pack, PubArt } from '@/engine/types';

export const CARD_TYPES: Record<CardType, { label: string; icon: Component; bg: string }> = {
  target: { label: 'Your go', icon: Target, bg: 'bg-type-target' },
  duel: { label: 'Duel', icon: Swords, bg: 'bg-type-duel' },
  rule: { label: 'New rule', icon: Scroll, bg: 'bg-type-rule' },
  timer: { label: 'Against the clock', icon: Timer, bg: 'bg-type-timer' },
  vote: { label: 'Vote', icon: Vote, bg: 'bg-type-vote' },
  prompt: { label: 'Everyone', icon: Megaphone, bg: 'bg-type-prompt' },
};

const base = import.meta.env.BASE_URL;

/** The full hanging sign, used as the pack cover. */
export const signUrl = (art: PubArt) => `${base}pubs/${art}-sign.webp`;

/** The painted panel alone, used for landlord portraits and medallions. */
export const paintUrl = (art: PubArt) => `${base}pubs/${art}-paint.webp`;

/** A pub that's announced but not playable yet. */
export interface UpcomingPub {
  pub: string;
  name: string;
  art: PubArt;
  adult: boolean;
}

export const UPCOMING_PUBS: UpcomingPub[] = [
  { pub: 'The Quizzing Owl', name: 'Pub Quiz', art: 'owl', adult: false },
  { pub: 'The Cheeky Monkey', name: 'After Hours · 18+ couples', art: 'monkey', adult: true },
];

/** Short line under a pub's name: which pack it is and who it suits. */
export const pubLine = (p: Pack) => `${p.name} · ${p.mode === 'team' ? 'for couples' : 'solo'}`;

const AVATAR_BG = [
  'bg-type-target',
  'bg-type-duel',
  'bg-type-rule',
  'bg-type-timer',
  'bg-type-vote',
];

/** Stable avatar colour per player, so people recognise "their" colour across screens. */
export function avatarBg(id: string): string {
  let hash = 0;
  for (const ch of id) hash = (hash * 31 + ch.charCodeAt(0)) | 0;
  return AVATAR_BG[Math.abs(hash) % AVATAR_BG.length];
}
