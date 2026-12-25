import { useEffect, useLayoutEffect } from "react";
import { useLocation, useNavigationType } from "react-router-dom";

/** Scroll position of each history entry, by its router key. */
const positions = new Map<string, number>();

const BLOCKS = "section, article, li, tr, .ov-card, .pg-head";

/** How far down the screen the "what am I reading" point is. */
const PROBE = 0.3;

/*
 * Scroll position:
 *  - a new page starts at the top, Back returns to where the person was;
 *  - turning the phone keeps the card being read in view, although every
 *    card above it changes height.
 */
export function useScrollKeeper() {
  const { key } = useLocation();
  const navigationType = useNavigationType();

  useLayoutEffect(() => {
    window.scrollTo(
      0,
      navigationType === "POP" ? (positions.get(key) ?? 0) : 0,
    );
  }, [key, navigationType]);

  useEffect(() => {
    let frame = 0;
    let settling = 0;
    let width = window.innerWidth;

    let anchor: { block: Element; into: number } | null = null;
    let progress = 0;

    const remember = () => {
      frame = 0;
      positions.set(key, window.scrollY);

      const root = document.documentElement;
      const y = window.innerHeight * PROBE;
      const block = document
        .elementFromPoint(window.innerWidth / 2, y)
        ?.closest(BLOCKS);
      const box = block?.getBoundingClientRect();

      anchor =
        block && box && box.height > 0
          ? { block, into: (y - box.top) / box.height }
          : null;
      progress =
        window.scrollY / Math.max(1, root.scrollHeight - window.innerHeight);
    };

    const onScroll = () => {
      // While the page is being re-laid out the browser moves the scroll
      // position itself; that is not the person scrolling.
      if (!settling && !frame) {
        frame = requestAnimationFrame(remember);
      }
    };

    const restore = () => {
      settling = 0;

      if (anchor?.block.isConnected) {
        const box = anchor.block.getBoundingClientRect();

        window.scrollBy(
          0,
          box.top + anchor.into * box.height - window.innerHeight * PROBE,
        );
      } else {
        const root = document.documentElement;

        window.scrollTo(
          0,
          progress * (root.scrollHeight - window.innerHeight),
        );
      }

      remember();
    };

    const onResize = () => {
      if (window.innerWidth === width) {
        return;
      }

      width = window.innerWidth;

      if (window.scrollY < 8 && !settling) {
        return;
      }

      cancelAnimationFrame(frame);
      frame = 0;
      window.clearTimeout(settling);
      settling = window.setTimeout(restore, 120);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);

    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(settling);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
    };
  }, [key]);
}
