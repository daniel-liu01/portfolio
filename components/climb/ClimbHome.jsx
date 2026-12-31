"use client";

import { useLayoutEffect, useRef } from "react";
import MountainScene, { FarMountains } from "./MountainScene";
import { runClimb } from "./runClimb";
import "./ClimbHome.css";

export default function ClimbHome() {
  const rootRef = useRef(null);

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    const stayOnWork = window.location.hash === "#steps";
    if (window.location.hash && !stayOnWork) {
      window.history.replaceState(null, "", window.location.pathname + window.location.search);
    }
    if (!stayOnWork) window.scrollTo(0, 0);
    return runClimb(root);
  }, []);

  return (
    <div className="climb-home" id="top" ref={rootRef}>
      <main>
        <section className="climb" id="climb" aria-label="Selected work, shown as a climb up a mountain">
          <div className="stage" id="stage">
            <div className="sky" />
            <div className="sky-night" />
            <div className="stars" id="stars" aria-hidden="true" />
            <div className="moon" aria-hidden="true" />

            <h1 className="sr">Daniel Liu: UX/UI designer. Design, research and branding.</h1>

            <div className="wide-title" id="wideTitle" aria-hidden="true">
              <p className="wide-kicker">
                Combining design, research, and branding to craft meaningful user experiences.
              </p>
              <p className="wide-name">
                <span className="wide-first" aria-hidden="true">
                  {"DANIEL".split("").map((ch, i) => (
                    <span key={i} style={{ "--i": i }}>
                      {ch}
                    </span>
                  ))}
                </span>
                <span className="wide-last" aria-hidden="true">
                  {"LIU".split("").map((ch, i) => (
                    <span key={i} style={{ "--i": i + 6 }}>
                      {ch}
                    </span>
                  ))}
                </span>
              </p>
            </div>
            {/* Behind the main scene, moved by the same camera. Separate layers fade without redrawing */}
            <div className="world world-far" id="far" aria-hidden="true">
              <FarMountains />
            </div>
            <div className="world world-far" id="next" aria-hidden="true">
              <svg id="nextSvg" width="2000" height="1125" viewBox="0 0 2000 1125" />
            </div>

            <div className="world" id="world" aria-hidden="true">
              <MountainScene />
              {/* In front of the mountain, so its bottom edge can't show as a line in the snow */}
              <div className="ground" />
              <svg id="trail" width="2000" height="1125" viewBox="0 0 2000 1125">
                <path id="route" className="route" />
                <g id="prints" />
                <g id="flags" />
                <g id="summit">
                  <line className="sum-pole" x1="984" y1="204" x2="984" y2="136" />
                  <path className="sum-flag" d="M984 136 L1022 147 L984 158 Z" />
                  <text className="summit-t" x="1038" y="152">
                    SUMMIT
                  </text>
                  <text className="summit-s" x="1038" y="176">
                    [ 5,378 m ]
                  </text>
                </g>
              </svg>
              <div className="pg" id="pg">
                <div className="pg-shadow" />
                <div className="pg-flip" id="pgFlip">
                  <div className="pg-body" id="pgBody">
                    <img alt="" src="/climb/penguin.svg" />
                  </div>
                </div>
              </div>
            </div>

            <a className="skip" href="#steps" id="skip">
              Skip the climb, see all work
            </a>
            <a
              className="trail-link trail-link--work"
              href="#steps"
              id="seeWork"
              tabIndex={-1}
              aria-hidden="true"
            >
              <span>Scroll</span>
              <svg
                className="cue-arrow down"
                viewBox="0 0 26 18"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.4"
                aria-hidden="true"
              >
                <path d="M1 3l12 12L25 3" />
              </svg>
            </a>
            <div className="fade" id="fade" />
            <div className="cue" id="cue">
              <svg
                className="cue-arrow up"
                viewBox="0 0 26 18"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.4"
                aria-hidden="true"
              >
                <path d="M1 15l12-12L25 15" />
              </svg>
              <span>Scroll to climb</span>
              <svg
                className="cue-arrow down"
                viewBox="0 0 26 18"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.4"
                aria-hidden="true"
              >
                <path d="M1 3l12 12L25 3" />
              </svg>
            </div>

            <aside className="gauge" id="gauge" aria-hidden="true">
              <div className="g-track" id="gTrack">
                <div className="g-fill" />
                <div className="g-dot" />
              </div>
            </aside>
            <div className="cards" id="cards" />

            <section className="finale" id="finale" aria-label="Introduction">
              {/* A block of ice under a snow cap */}
              <div className="finale-bg" aria-hidden="true">
                <div className="ice-block">
                  <svg className="ice-drift" viewBox="0 0 540 70" preserveAspectRatio="none">
                    <path className="ice-drift-back" d="M0 14C70-6 150 8 230 26C310 42 380 40 460 70H0Z" />
                    <path d="M0 34C60 14 130 24 200 38C270 52 330 50 390 70H0Z" />
                  </svg>
                </div>
                <svg className="ice-tail" viewBox="480 215 53 52">
                  <path d="M520 225L531.93 258.38C533.4 262.64 529.8 266.92 525.34 266.22L485.97 260H492C507.46 260 520 247.46 520 232Z" />
                </svg>
                <svg className="ice-cap" viewBox="0 0 540 64" preserveAspectRatio="none">
                  <path className="ice-cap-shade" transform="translate(0 6)" d="M-5 44C-9 22 4 4 30 5C70-3 120 3 170 1C240-4 300 5 360 2C420-3 470 4 512 3C536 4 548 20 545 40C544 52 532 54 528 44C523 32 510 30 498 33C486 36 484 50 474 50C463 50 464 34 450 29C420 22 380 24 350 27C336 29 334 38 326 38C317 38 316 28 300 26C240 20 190 24 150 27C134 29 134 44 122 44C110 44 112 31 96 30C76 28 66 32 60 40C54 50 44 50 40 42C36 34 26 36 20 44C14 56-2 58-5 44Z" />
                  <path d="M-5 44C-9 22 4 4 30 5C70-3 120 3 170 1C240-4 300 5 360 2C420-3 470 4 512 3C536 4 548 20 545 40C544 52 532 54 528 44C523 32 510 30 498 33C486 36 484 50 474 50C463 50 464 34 450 29C420 22 380 24 350 27C336 29 334 38 326 38C317 38 316 28 300 26C240 20 190 24 150 27C134 29 134 44 122 44C110 44 112 31 96 30C76 28 66 32 60 40C54 50 44 50 40 42C36 34 26 36 20 44C14 56-2 58-5 44Z" />
                </svg>
              </div>
              <h2>Hi, I&rsquo;m Daniel!</h2>
              <p className="body">
                I&rsquo;m a product designer based in Vancouver. I create with empathy, bringing
                design, research, and branding together to craft meaningful user experiences.
              </p>
              <div className="cta">
                <a className="btn" href="#wide" id="revealWide">
                  Explore the full site <span aria-hidden="true">→</span>
                </a>
              </div>
            </section>
          </div>
        </section>

        <section className="steps" id="steps" aria-label="All work">
          <div className="wrap">
            <p className="eyebrow">The trail so far</p>
            <h2>My Work</h2>
            <div className="grid" id="grid" />
          </div>
        </section>
      </main>
      <div className="sr" aria-live="polite" id="live" />
    </div>
  );
}
