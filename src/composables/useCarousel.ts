import { ref, type Ref } from 'vue';

/** Tracks which slide of a scroll-snap track is centred, and scrolls to a slide on demand. */
export function useCarousel(track: Ref<HTMLElement | null>) {
  const active = ref(0);

  function slides(): HTMLElement[] {
    return Array.from(track.value?.children ?? []) as HTMLElement[];
  }

  /** Picks the slide whose centre is nearest the track's centre. */
  function onScroll() {
    const el = track.value;
    if (!el) return;
    const centre = el.scrollLeft + el.clientWidth / 2;
    let best = 0;
    let bestDist = Infinity;
    slides().forEach((s, i) => {
      const dist = Math.abs(s.offsetLeft + s.offsetWidth / 2 - centre);
      if (dist < bestDist) {
        bestDist = dist;
        best = i;
      }
    });
    active.value = best;
  }

  /** Brings slide `i` to the centre, without animating when reduced motion is on. */
  function goTo(i: number) {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    slides()[i]?.scrollIntoView({
      behavior: reduce ? 'auto' : 'smooth',
      inline: 'center',
      block: 'nearest',
    });
  }

  return { active, onScroll, goTo };
}
