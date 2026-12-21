/*
 * Motion is progressive enhancement: everything must look right without it.
 * CSS animations live inside @media (prefers-reduced-motion: no-preference);
 * this helper is the JS equivalent for the count-up numbers.
 */

export function motionAllowed(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: no-preference)").matches
  );
}

/*
 * The first-load intro (fade-up, count-up, line draw-in) plays once per
 * visit, not every time the person switches tabs and comes back.
 */
let introPlayed = false;

export function hasIntroPlayed(): boolean {
  return introPlayed;
}

export function markIntroPlayed(): void {
  introPlayed = true;
}
