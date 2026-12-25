export const FORFEITS = [
  'Do 5 star jumps.',
  'Give the player on your left a genuine compliment.',
  'Hand your phone to the group for 3 cards.',
  'Speak only in questions until your next turn.',
  'Take on the next rule card yourself, whoever it names.',
];

/** Rewrites drink instructions as forfeits for sober mode. */
export function soberText(text: string): string {
  return text
    .replace(/\bhand out (\d) drinks?\b/gi, 'hand out a forfeit')
    .replace(/\b(\d) drinks?\b/gi, 'a forfeit')
    .replace(/\bdrinks? (\d)( each| too| instead| anyway| out of spite)?\b/gi, (m) =>
      /^drinks/i.test(m) ? 'takes a forfeit' : 'take a forfeit',
    )
    .replace(/\byou both drink\b/gi, 'you both take a forfeit')
    .replace(/\bboth drink\b/gi, 'both take a forfeit')
    .replace(/\bdrinking buddies\b/gi, 'forfeit buddies');
}
