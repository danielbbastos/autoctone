/* The beat controller for the who-profits scene (#lucro).
 *
 * Every other scene on this page is scroll-DRIVEN: a CSS view-timeline scrubs
 * the animation, so motion happens only while the wheel is moving. This one is
 * scroll-TRIGGERED — crossing an offset flips a state, and CSS transitions carry
 * the move to completion on their own clock. That is why there is JS here at
 * all: `animation-timeline` cannot express "start, then finish without me".
 *
 * All this component does is publish which beats have been reached. The motion
 * itself is entirely in globals.css (".who-profits-scene").
 */
"use client";

import { useEffect, useState, type CSSProperties, type ReactNode } from "react";

/** Distance past the pin start, in vh, at which each beat fires. */
const BEATS = [
  80, // 1 — copy slides out left
  125, // 2 — first card       (close behind: the stage is empty until it lands)
  170, // 3 — second card
  215, // 4 — third card, then a long beat to actually read the row
  300, // 5 — the outro chain: stack, recentre, zoom, dissolve
];
/** Leaves 170vh of runway after the last beat: enough that the outro finishes
 * while still pinned, without stranding the reader on a finished plane — §6 picks
 * that plane up and resolves its copy on it. */
const TRACK_VH = 470;

/* Must stay in step with the guard wrapping the scene in globals.css — below it
 * the section is unpinned static content and there is nothing to drive. */
const ENABLED = "(prefers-reduced-motion: no-preference) and (min-width: 1024px) and (min-height: 700px)";

export function WhoProfitsStage({ children }: { children: ReactNode }) {
  // null until mounted, so the server HTML carries no data-beat and the CSS —
  // all of it gated on [data-beat] — leaves the section in normal flow.
  const [beat, setBeat] = useState<number | null>(null);
  // Transitions stay off until the rest state has painted — otherwise the cards
  // animate out of the static fallback the instant this mounts, fading from the
  // flow layout to off-stage instead of simply starting there.
  const [ready, setReady] = useState(false);
  const [track, setTrack] = useState<HTMLElement | null>(null);

  useEffect(() => {
    if (!track) return;
    const query = window.matchMedia(ENABLED);

    let raf = 0;
    let settle = 0;
    let listening = false;
    const update = () => {
      raf = 0;
      // Negative top = pixels scrolled past the moment the stage pinned.
      const passed = -track.getBoundingClientRect().top;
      const vh = window.innerHeight / 100;
      setBeat(BEATS.filter((offset) => passed >= offset * vh).length);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    const sync = () => {
      if (query.matches === listening) return;
      listening = query.matches;
      if (listening) {
        update();
        // Two frames, not one: the first paints the beat we just computed, the
        // second arms the transitions for whatever the reader does next.
        settle = requestAnimationFrame(() => {
          settle = requestAnimationFrame(() => setReady(true));
        });
        window.addEventListener("scroll", onScroll, { passive: true });
        window.addEventListener("resize", onScroll, { passive: true });
      } else {
        window.removeEventListener("scroll", onScroll);
        window.removeEventListener("resize", onScroll);
        setBeat(null);
        setReady(false);
      }
    };

    sync();
    query.addEventListener("change", sync);
    return () => {
      query.removeEventListener("change", sync);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
      if (settle) cancelAnimationFrame(settle);
    };
  }, [track]);

  return (
    <div
      ref={setTrack}
      className="who-profits-track"
      /* Cumulative, not just the current beat: attribute selectors have no `>=`,
       * so beat 3 publishes "0 1 2 3" and CSS asks [data-beat~="3"] for
       * "beat 3 or later". */
      data-beat={beat === null ? undefined : Array.from({ length: beat + 1 }, (_, i) => i).join(" ")}
      data-ready={ready ? "" : undefined}
      style={{ "--who-profits-track": `${TRACK_VH}vh` } as CSSProperties}
    >
      <div className="who-profits-stage">{children}</div>
    </div>
  );
}
