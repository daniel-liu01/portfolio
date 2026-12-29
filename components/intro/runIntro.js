// Logo intro: the stem tumbles in, the other two pieces join it, a hop knocks the name up, the screen pulls up.
// Everything is drawn from one clock by render(t), so it can be seeked or skipped.

export const TIMING = {
  // seconds: [start, end]
  roll: [0.05, 1.5], // stem tumbles in from the left and tips upright, then rocks to a stop
  bowl: [1.62, 2.3], // slides up from the bottom
  foot: [1.7, 2.4], // slides in from the right and bumps the stem
  seam: [2.42, 2.8], // white line draws on where bowl and foot cross ("seam" look only)
  // the finished logo holds still here before it moves
  crouch: [3.5, 3.68], // logo squashes down, ready to jump
  hop: [3.68, 4], // hops left while shrinking; its landing knocks the letters up
  dip: [5.1, 5.4], // small downward tug before the pull
  pull: [5.32, 6.22], // white sheet goes up
  chase: 0.15, // sky sheet follows this much later
  settle: 0.35, // mountain comes to rest this long after the sky sheet has gone
};
export const DURATION = TIMING.pull[1] + TIMING.chase + TIMING.settle;

// With a mouse or trackpad. Phones and tablets use 1 for both.
const DESKTOP = {
  size: 0.9, // logo and name
  rollSpeed: 0.81, // pace of each tumble; everything after the roll plays at 1
};

const BIG = 1.5; // logo scale before the name appears

// The stem, in logo units, and how it behaves as a heavy block
const STEM = { left: 1, right: 19.02, height: 85.41, ground: 86.41 };
const ROLL = {
  heft: 0.55, // 0 = turns evenly, 1 = hangs at the top of every tumble
  rock: 17, // speed of the teeter once upright
  rockFade: 4.6, // how fast the teeter dies out
  slam: 0.2, // squash each time it slaps down flat
  land: 0.15, // squash when it rocks back onto its base
};
const HOP = { height: 0.3, crouch: 0.17, land: 0.3 }; // height in logo heights, squashes as fractions
const POP = {
  wave: 0.035, // seconds between one letter and the next
  air: 0.4, // seconds each letter spends in the air
  peak: 0.42, // how far above the line it jumps, in font sizes
  tilt: 12, // degrees it leans at launch
  land: 0.42, // squash as it lands
  dotAir: 0.6, // the dots on the i's stay up longer
  dotPeak: 0.5, // and go this much higher than their letter
  dotBounce: 0.17, // then bounce once: height in font sizes
  dotBounceAir: 0.2,
};
const BUMP = { push: 4.6, lean: 5 }; // foot overshoot in units, stem lean in degrees

function bezier(x1, y1, x2, y2) {
  const f = (a, b, s) => 3 * a * s * (1 - s) ** 2 + 3 * b * s * s * (1 - s) + s ** 3;
  return (x) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let lo = 0;
    let hi = 1;
    for (let i = 0; i < 24; i++) {
      const m = (lo + hi) / 2;
      if (f(x1, x2, m) < x) lo = m;
      else hi = m;
    }
    return f(y1, y2, (lo + hi) / 2);
  };
}

export const EASE = {
  arrive: bezier(0.6, 0, 0.3, 0.9), // still moving as it lands, so it can bump and give
  tug: bezier(0.7, 0, 0.18, 1),
  pull: bezier(0.76, 0, 0.2, 1), // heavy sheet: resists, then goes
  settle: bezier(0.3, 0, 0.1, 1), // the mountain arrives last and softest
};

const lerp = (a, b, k) => a + (b - a) * k;
const span = ([a, b], t) => Math.min(1, Math.max(0, (t - a) / (b - a)));

// A damped spring that starts at rest when x = 0
const spring = (x, fade, speed) => (x <= 0 ? 0 : Math.exp(-fade * x) * Math.sin(speed * x));

// Height of a thrown object: up from 0, back to 0 when x = 1, reaching `peak` halfway
const arc = (x, peak) => (x <= 0 || x >= 1 ? 0 : 4 * peak * x * (1 - x));

// Whole half turns needed to cover `reach`, so the stem ends upright
const countTurns = (reach) => Math.max(2, Math.ceil(reach / (STEM.right - STEM.left + STEM.height)));

// SVG transform for the stem at time t. `reach` is the distance it has to cover.
function rollStem(t, reach) {
  const { left, right, height, ground } = STEM;
  const width = right - left;
  const stride = width + height; // ground covered by one half turn
  const [a, b] = TIMING.roll;
  const turns = countTurns(reach);

  // Fast at first, and still carrying some speed when it tips upright
  const exit = Math.min(2.6, turns * 0.8);
  const rest = 1 - span([a, b], t);
  const done = turns - exit * rest - (turns - exit) * rest * rest;

  let turn;
  let squash;
  let middle;
  if (t < b) {
    const k = Math.min(turns - 1, Math.floor(done));
    const u = done - k;
    // Gravity: slow over the top, fast as it falls flat
    const deg = 180 * (u - (ROLL.heft * Math.sin(2 * Math.PI * u)) / (2 * Math.PI));
    const dx = -(turns - k) * stride;
    turn =
      deg <= 90
        ? `translate(${dx} 0) rotate(${deg} ${right} ${ground})`
        : `translate(${dx} 0) rotate(${deg - 90} ${right + height} ${ground}) rotate(90 ${right} ${ground})`;
    squash = ROLL.slam * Math.exp(-(((deg - 90) / 13) ** 2));
    middle = dx + right + height / 2;
  } else {
    // Upright: the leftover spin becomes a teeter, first right, then back
    const x = t - b;
    const speed = (180 * (1 - ROLL.heft) * exit) / (b - a);
    const teeter = (speed / ROLL.rock) * spring(x, ROLL.rockFade, ROLL.rock);
    const bumped = -BUMP.lean * spring(t - TIMING.foot[1], 7, 15);
    const deg = teeter + bumped;
    turn = `rotate(${deg} ${deg > 0 ? right : left} ${ground})`;
    squash = ROLL.land * spring(x - Math.PI / ROLL.rock, 9, 20);
    middle = (left + right) / 2;
  }
  // Squash against the ground, keeping roughly the same area
  return `translate(${middle} ${ground}) scale(${1 + squash * 0.6} ${1 - squash}) translate(${-middle} ${-ground}) ${turn}`;
}

/**
 * @param {HTMLElement} root  the .intro element
 * @param {{ scene?: HTMLElement|null, onDone?: () => void }} options
 *   scene: element that rises into place behind the sheets. Uses the CSS
 *   `translate` property, so it does not touch the transform runClimb sets.
 */
export function runIntro(root, { scene = null, onDone } = {}) {
  const $ = (s) => root.querySelector(s);
  const logo = $(".intro-logo");
  const name = $(".intro-name");
  const letters = [...name.querySelectorAll("span")].filter((el) => el.textContent.trim());
  const lockup = $(".intro-lockup");
  const pieces = { stem: $(".intro-stem"), bowl: $(".intro-bowl"), foot: $(".intro-foot") };
  const seam = $(".intro-seam");
  const paper = $(".intro-paper");
  const sky = $(".intro-sky");
  const cap = $(".intro-cap");

  let W, H, logoW, logoH, gap, nameW, baseline, em;
  let time = 0;
  let raf = 0;
  let last = 0;
  let finished = false;
  let rollSpeed = 1;
  const desktop = matchMedia("(hover: hover) and (pointer: fine)").matches;
  if (desktop) root.style.setProperty("--intro-size", DESKTOP.size);

  // Distance the stem has to cover, in logo units
  const stemReach = () => (W / 2) * (87.48 / logoH / BIG) - 20;

  function measure() {
    W = root.clientWidth;
    H = root.clientHeight;
    logoW = logo.clientWidth;
    logoH = logo.clientHeight;
    gap = logoH * 0.3;
    nameW = name.offsetWidth;
    baseline = $(".intro-base").offsetTop;
    em = parseFloat(getComputedStyle(name).fontSize);
    name.style.setProperty("--base", `${baseline}px`);
    if (desktop) {
      // A smaller stem can need an extra tumble to cross: give it more time, not a faster roll
      const reach = stemReach();
      rollSpeed = (DESKTOP.rollSpeed * countTurns((reach + 20) * DESKTOP.size - 20)) / countTurns(reach);
    }
  }

  // A sheet whose lower edge arches upward in the middle while it moves.
  function sheet(el, p) {
    const side = H * (1 - p);
    const arch = Math.min(H * 0.2, W * 0.24) * Math.sin(Math.PI * p);
    el.setAttribute(
      "d",
      p >= 1 ? "" : `M0 -2H${W}V${side}Q${W / 2} ${side - 2 * arch} 0 ${side}Z`,
    );
    return side - arch; // height of the edge at the centre
  }

  function render(t) {
    time = t;

    // 1. The stem rolls in, then the bowl and foot slide in with a small overshoot
    const unit = (87.48 / logoH) / BIG;
    pieces.stem.setAttribute("transform", rollStem(t, stemReach()));
    const rise =
      ((H / 2) * unit + 58) * (1 - EASE.arrive(span(TIMING.bowl, t))) -
      BUMP.push * spring(t - TIMING.bowl[1], 10, 20);
    const across =
      ((W / 2) * unit + 38) * (1 - EASE.arrive(span(TIMING.foot, t))) -
      BUMP.push * spring(t - TIMING.foot[1], 10, 20);
    pieces.bowl.setAttribute("transform", `translate(0 ${rise})`);
    pieces.foot.setAttribute("transform", `translate(${across} 0)`);
    // only visible in the "seam" look
    seam.style.strokeDashoffset = 1 - EASE.tug(span(TIMING.seam, t));

    // 2. The logo crouches, hops left and lands
    const [jump, land] = TIMING.hop;
    const n = span(TIMING.hop, t);
    const scale = lerp(BIG, 1, n);
    const total = logoW + gap + nameW;
    const cx = lerp(0, (logoW - total) / 2, n);
    const down = EASE.tug(span(TIMING.crouch, t)) * (1 - span([jump, jump + 0.07], t));
    const stretch = 0.12 * Math.sin(Math.PI * Math.min(1, n * 1.6)); // long as it takes off
    const flat = HOP.crouch * down + HOP.land * spring(t - land, 9, 21) - stretch;
    const sx = scale * (1 + flat * 0.6);
    const sy = scale * (1 - flat);
    const floor = (logoH / 2) * scale - arc(n, HOP.height * logoH);
    logo.style.transform = `translate(${cx - logoW / 2}px, ${floor - (logoH * sy) / 2 - logoH / 2}px) scale(${sx}, ${sy})`;

    // The landing knocks the letters up through the baseline, nearest first
    name.style.transform = `translate(${total / 2 - nameW}px, ${logoH / 2 - baseline}px)`;
    name.style.visibility = t > land ? "visible" : "hidden";
    const below = 1; // start depth under the baseline, in font sizes
    const up = Math.sqrt(below + POP.peak);
    const fall = Math.sqrt(POP.peak);
    letters.forEach((el, i) => {
      const x = t - land - i * POP.wave;
      const k = Math.min(1, Math.max(0, x / POP.air));
      // One throw: rises from below the line, tops out at `peak`, falls to the line
      const y = (k * (up + fall) - up) ** 2 - POP.peak;
      let squash = POP.land * spring(x - POP.air, 13, 26);
      const dot = el.querySelector(".intro-dot");
      if (dot) {
        const from = POP.air * 0.35;
        const back = from + POP.dotAir;
        const high =
          arc((x - from) / POP.dotAir, POP.dotPeak) +
          arc((x - back) / POP.dotBounceAir, POP.dotBounce);
        dot.style.transform = `translateY(${-high * em}px)`;
        squash += 0.2 * spring(x - back, 13, 26); // the dot lands on its letter
      }
      el.style.transform = `translateY(${y * em}px) rotate(${POP.tilt * (1 - k) ** 1.5}deg) scale(${1 + squash * 0.5}, ${1 - squash})`;
    });

    // 3. Tug down, then pull up. The lockup is fixed to the white sheet.
    const [a, b] = TIMING.pull;
    const edge = sheet(paper, EASE.pull(span([a, b], t)));
    root.classList.toggle("is-lifting", t > a);
    cap.style.display = edge > 4 ? "" : "none";
    sheet(sky, EASE.pull(span([a + TIMING.chase, b + TIMING.chase], t)));
    const tug = Math.sin((Math.PI / 2) * EASE.tug(span(TIMING.dip, t))) * logoH * 0.14;
    lockup.style.transform = `translateY(${edge - H + tug}px)`;

    // 4. The mountain climbs the last stretch into place
    if (scene) {
      const s = EASE.settle(span([a + 0.35, DURATION], t));
      scene.style.translate = s < 1 ? `0 ${(1 - s) * H * 0.22}px` : "";
    }
  }

  function frame(now) {
    // Cap the step so a busy main thread slows the intro instead of skipping it
    const dt = Math.min(0.034, last ? (now - last) / 1000 : 0);
    last = now;
    // Back to full speed by the time the bowl sets off
    const speed = lerp(rollSpeed, 1, span([TIMING.roll[1], TIMING.bowl[0]], time));
    render(Math.min(DURATION, time + dt * speed));
    if (time >= DURATION) {
      finished = true;
      raf = 0;
      onDone?.();
      return;
    }
    raf = requestAnimationFrame(frame);
  }

  const api = {
    play(from = time) {
      cancelAnimationFrame(raf);
      finished = false;
      last = 0;
      render(from);
      raf = requestAnimationFrame(frame);
    },
    pause() {
      cancelAnimationFrame(raf);
      raf = 0;
    },
    seek(t) {
      api.pause();
      render(t);
    },
    // Leave early, but still leave with the pull. Mid-assembly it goes straight up.
    skip() {
      if (!finished && time < TIMING.dip[0]) time = TIMING.dip[0];
    },
    // End now, with everything in its final place
    finish() {
      if (finished) return;
      api.pause();
      render(DURATION);
      finished = true;
      onDone?.();
    },
    get time() {
      return time;
    },
    get playing() {
      return raf !== 0;
    },
    destroy() {
      api.pause();
      removeEventListener("resize", onResize);
      if (scene) scene.style.translate = "";
    },
  };

  function onResize() {
    measure();
    render(time);
  }

  measure();
  render(0);
  root.classList.add("is-ready");
  addEventListener("resize", onResize);
  return api;
}
