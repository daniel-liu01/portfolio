"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { runIntro } from "./runIntro";
import "./Intro.css";

const INTRO_KEY = "portfolio-intro-seen";
const NAME = "Daniel Liu";
const LOOK = "seam"; // "outline", "filled", "split", "seam" or "inline"

// The logo as three closed outlines. The lens in the middle is where bowl and foot cross.
const SHAPES = {
  stem: "M1 1H19.02V86.41H1Z",
  bowl: "M24.19 1.17H31.49C46.37 1.17 57.75 4.6 65.64 11.46C73.53 18.32 77.47 28.82 77.47 42.97C77.47 52.35 75.6 60.27 71.84 66.74C70.86 68.42 69.78 70 68.59 71.47C65.21 75.65 60.98 78.97 55.9 81.43C49.03 84.75 40.89 86.41 31.49 86.41H24.19V71.52H31.13C31.85 71.52 32.54 71.5 33.23 71.47C37.86 71.26 41.88 70.32 45.27 68.65C49.17 66.73 52.15 63.69 54.2 59.53C56.25 55.36 57.28 49.98 57.28 43.14C57.28 36.3 56.34 30.91 54.45 26.96C52.56 23.02 49.63 20.22 45.66 18.58C41.69 16.94 36.54 16.12 30.21 16.12H24.19Z",
  foot: "M24.19 71.47H96.24V86.48H24.19Z",
};

// The rim and inline paths only show in the "split" and "inline" looks (see Intro.css)
function Piece({ id, children }) {
  const d = SHAPES[id];
  return (
    <g className={`intro-${id}`}>
      <clipPath id={`intro-clip-${id}`}>
        <path d={d} />
      </clipPath>
      <path className="intro-rim" d={d} />
      <path className="intro-body" d={d} />
      <path className="intro-inline" d={d} clipPath={`url(#intro-clip-${id})`} />
      <path className="intro-edge" d={d} clipPath={`url(#intro-clip-${id})`} />
      <path className="intro-edge intro-edge-outer" d={d} />
      {children}
    </g>
  );
}

// Set once the intro has played or been skipped, until the next full page load.
// Kept on window so a live code update in development can't replay it.
const SETTLED = "__introSettled";

// Did this page load come from refreshing the homepage itself?
function homeRefreshed() {
  const [nav] = performance.getEntriesByType("navigation");
  // A tab the browser put to sleep also counts as a reload when it wakes: not a refresh
  return (
    nav?.type === "reload" && !document.wasDiscarded && new URL(nav.name).pathname === "/"
  );
}

// Plays on the first homepage visit and on every refresh of it, but not when coming
// back to it. Keep in step with the intro-skip check in app/layout.js.
function shouldSkip() {
  if (window[SETTLED]) return true;
  try {
    if (sessionStorage.getItem(INTRO_KEY) && !homeRefreshed()) return true;
  } catch {}
  return (
    window.location.hash === "#steps" ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

export default function Intro() {
  const ref = useRef(null);
  const [gone, setGone] = useState(false);

  useLayoutEffect(() => {
    if (shouldSkip()) {
      window[SETTLED] = true;
      setGone(true);
      return undefined;
    }

    let cancelled = false;
    const intro = runIntro(ref.current, {
      scene: document.getElementById("world"),
      onDone: () => {
        window[SETTLED] = true;
        try {
          sessionStorage.setItem(INTRO_KEY, "1");
        } catch {}
        setGone(true);
      },
    });

    // Measure with the real font, but never wait long for it
    const { fontFamily, fontWeight } = getComputedStyle(ref.current.querySelector(".intro-name"));
    Promise.race([
      document.fonts.load(`${fontWeight} 100px ${fontFamily}`, NAME).catch(() => {}),
      new Promise((r) => setTimeout(r, 700)),
    ]).then(() => {
      if (cancelled) return;
      dispatchEvent(new Event("resize"));
      intro.play(0);
    });

    // Any click, key or scroll skips ahead to the pull. Blocking the scroll here,
    // instead of overflow: hidden, avoids a scrollbar jump on Windows.
    const block = (e) => {
      e.preventDefault();
      intro.skip();
    };
    const key = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if ([" ", "ArrowDown", "ArrowUp", "PageDown", "PageUp", "End", "Home"].includes(e.key)) {
        e.preventDefault();
      }
      intro.skip();
    };
    // Leaving the tab ends the intro, so it never carries on over the homepage later
    const leave = () => {
      if (!document.hidden) return;
      cancelled = true;
      intro.finish();
    };
    const el = ref.current;
    el.addEventListener("wheel", block, { passive: false });
    el.addEventListener("touchmove", block, { passive: false });
    el.addEventListener("click", intro.skip);
    window.addEventListener("keydown", key);
    document.addEventListener("visibilitychange", leave);

    return () => {
      cancelled = true;
      el.removeEventListener("wheel", block);
      el.removeEventListener("touchmove", block);
      el.removeEventListener("click", intro.skip);
      window.removeEventListener("keydown", key);
      document.removeEventListener("visibilitychange", leave);
      intro.destroy();
    };
  }, []);

  if (gone) return null;

  return (
    <div className="intro" ref={ref} aria-hidden="true">
      <svg className="intro-sheets">
        <path className="intro-sky" />
        <path className="intro-paper" />
      </svg>
      <i className="intro-cap" />
      <div className="intro-lockup">
        <p className="intro-name">
          <i className="intro-base" />
          {NAME.split("").map((ch, i) =>
            ch === "i" ? (
              // Two copies, each clipped, so the dot can fly on its own
              <span key={i}>
                <b className="intro-i">i</b>
                <b className="intro-dot">i</b>
              </span>
            ) : (
              <span key={i}>{ch}</span>
            ),
          )}
        </p>
        <svg className="intro-logo" data-look={LOOK} viewBox="0 0 97.24 87.48">
          <Piece id="bowl" />
          <Piece id="foot">
            <path
              className="intro-seam"
              pathLength="1"
              d="M20 71.47H68.59C65.21 75.65 60.98 78.97 55.9 81.43C51 83.8 46 86.2 40 89.2"
            />
          </Piece>
          <Piece id="stem" />
        </svg>
      </div>
    </div>
  );
}
