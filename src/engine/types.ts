export type CardType = 'prompt' | 'target' | 'duel' | 'rule' | 'timer' | 'vote';
export type PackMode = 'solo' | 'team';
export type PubArt = 'badger' | 'rooster' | 'fox' | 'owl' | 'monkey' | 'magpie';

export interface Card {
  id: string;
  type: CardType;
  text: string;
  intensity: number;
  minPlayers: number;
  drinkUnits: number;
  expiresAfter?: number;
  duration?: number;
}

export interface Pack {
  id: string;
  name: string;
  tagline: string;
  mode: PackMode;
  minPlayers: number;
  intensity: number;
  price: 'free' | 'standard';
  adult: boolean;
  prominentSkip: boolean;
  /** The pub this pack is themed as, e.g. The Fighting Cocks. */
  pub: string;
  art: PubArt;
  landlord: string;
  landlordIntro: string;
  /** One-liners the landlord drops on some cards. */
  quips: string[];
  cards: Card[];
}

export interface Player {
  id: string;
  name: string;
}

/** A pair of player ids. Team packs require every player to be in exactly one team. */
export type Team = [string, string];

export interface SessionConfig {
  pack: Pack;
  players: Player[];
  teams: Team[];
  length: number;
}

export interface DealtCard {
  card: Card;
  /** Card text with names filled in. */
  text: string;
  /** Player ids named by this card, in slot order. */
  named: string[];
}

export interface ActiveRule {
  cardId: string;
  text: string;
  remaining: number;
}

export interface SessionState {
  rng: number;
  /** Cards dealt that count toward session length. */
  dealt: number;
  skipped: number;
  history: string[];
  /** Draw index at which each player was last named. */
  lastNamed: Record<string, number>;
  nameCounts: Record<string, number>;
  rules: ActiveRule[];
  current: DealtCard | null;
}
