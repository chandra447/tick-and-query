import React, { useEffect, useRef, useState } from "react";
import { Mark } from "./design/index.jsx";
import { useReducedMotion } from "./design/motion.jsx";
import { Glyphs } from "./glyphs.jsx";

// The last one is unsure. It lands as the dot of the question mark.
const work = [
  "New receipt",
  "Bank statement",
  "Order email",
  "Quote reply",
  "Amounts differ",
];
const unsure = work.length - 1;
const STEP = 1000 / 60;
// Shapes share one coordinate system with the SVG below.
const BOX = { width: 620, height: 470, floor: 462 };
const TICK = [
  [40, 256],
  [164, 396],
  [360, 128],
];
const TICK_WIDTH = 66;
const DOT_X = 512;
const FLOOR = 2;

// Drops the slips and returns a stop function. With `settled`, it works out
// the resting places at once.
function simulate(Matter, tray, slips, settled, onHit) {
  const { Engine, Bodies, Composite, Events } = Matter;
  const scale = tray.clientWidth / BOX.width;
  const engine = Engine.create({ enableSleeping: true });
  const fixed = (x, y, w, h, angle = 0) =>
    Bodies.rectangle(x * scale, y * scale, w * scale, h * scale, {
      isStatic: true,
      angle,
      friction: 0.8,
    });
  const floor = fixed(BOX.width / 2, BOX.floor + 50, BOX.width * 2, 100);
  floor.collisionFilter.category = FLOOR;
  const stroke = ([x1, y1], [x2, y2]) =>
    fixed(
      (x1 + x2) / 2,
      (y1 + y2) / 2,
      Math.hypot(x2 - x1, y2 - y1) + TICK_WIDTH * 0.8,
      TICK_WIDTH,
      Math.atan2(y2 - y1, x2 - x1),
    );
  // Read every size before writing any style, so layout runs once.
  const sizes = slips.map((slip) => [slip.offsetWidth, slip.offsetHeight]);
  const bodies = sizes.map(([w, h], i) => {
    const last = i === sizes.length - 1;
    return Bodies.rectangle(
      last
        ? Math.min(DOT_X * scale, tray.clientWidth - w / 2 - 2)
        : (186 + (i % 2 ? 9 : -9)) * scale,
      -40 - i * 95,
      w,
      h,
      {
        angle: last ? 0.05 : (i % 2 ? 1 : -1) * 0.12,
        restitution: 0.22,
        friction: 0.7,
        chamfer: { radius: 4 },
        // The unsure slip passes everything except the floor.
        collisionFilter: { mask: last ? FLOOR : ~0 },
      },
    );
  });
  Composite.add(engine.world, [
    floor,
    fixed(-50, 0, 100, 6000),
    stroke(TICK[0], TICK[1]),
    stroke(TICK[1], TICK[2]),
    ...bodies,
  ]);
  function place() {
    bodies.forEach(({ position, angle }, i) => {
      const [w, h] = sizes[i];
      slips[i].style.transform =
        `translate(${position.x - w / 2}px,${position.y - h / 2}px) rotate(${angle}rad)`;
    });
  }
  if (settled) {
    for (let i = 0; i < 480; i++) Engine.update(engine, STEP);
    place();
    return () => Engine.clear(engine);
  }
  Events.on(engine, "collisionStart", ({ pairs }) => {
    const speed = Math.max(
      ...pairs.map(({ bodyA, bodyB }) => Math.max(bodyA.speed, bodyB.speed)),
    );
    if (speed > 2) onHit(Math.min(speed * 2.2, 26));
  });
  let frame = 0,
    last = 0,
    owed = 0;
  function draw(now) {
    // A slow frame never triggers more than two catch-up steps.
    owed = Math.min(owed + (last ? now - last : STEP), STEP * 2);
    last = now;
    for (; owed >= STEP; owed -= STEP) Engine.update(engine, STEP);
    place();
    frame = bodies.every((body) => body.isSleeping)
      ? 0
      : requestAnimationFrame(draw);
  }
  function resume() {
    if (frame) return;
    last = 0;
    frame = requestAnimationFrame(draw);
  }
  function pause() {
    cancelAnimationFrame(frame);
    frame = 0;
  }
  const observer = new IntersectionObserver(([entry]) =>
    entry.isIntersecting ? resume() : pause(),
  );
  observer.observe(tray);
  return () => {
    observer.disconnect();
    pause();
    Engine.clear(engine);
  };
}

export function WorkDrop() {
  const reduced = useReducedMotion();
  const tray = useRef(null);
  const hit = useRef(null);
  const [run, setRun] = useState(0);
  const [live, setLive] = useState(false);
  const [failed, setFailed] = useState(false);
  const [marked, setMarked] = useState(0);
  useEffect(() => {
    if (failed) return;
    const element = tray.current;
    let cancelled = false,
      timer = 0,
      stop;
    const width = element.clientWidth;
    setMarked(reduced ? work.length : 0);
    const resized = new ResizeObserver(() => {
      // Phone address bars change the height while scrolling. Only width matters.
      if (element.clientWidth !== width) setRun((n) => n + 1);
    });
    const seen = new IntersectionObserver(async ([entry]) => {
      if (!entry.isIntersecting) return;
      seen.disconnect();
      try {
        const [{ default: Matter }] = await Promise.all([
          import("matter-js"),
          document.fonts.ready,
        ]);
        if (cancelled) return;
        const slips = [...element.querySelectorAll(".slip")].filter(
          (slip) => slip.offsetWidth,
        );
        stop = simulate(Matter, element, slips, reduced, (force) =>
          hit.current?.(force),
        );
        setLive(true);
        resized.observe(element);
        if (reduced) return;
        let count = 0;
        const next = () => {
          setMarked(++count);
          if (count < work.length) timer = setTimeout(next, 260);
        };
        timer = setTimeout(next, 1500);
      } catch {
        if (!cancelled) setFailed(true);
      }
    });
    seen.observe(element);
    return () => {
      cancelled = true;
      clearTimeout(timer);
      seen.disconnect();
      resized.disconnect();
      stop?.();
      setLive(false);
    };
  }, [reduced, failed, run]);
  // Someone who stays on the opening sees fresh work arrive once a minute.
  useEffect(() => {
    if (reduced || failed) return;
    let timer;
    const sight = new IntersectionObserver(
      ([entry]) => {
        clearInterval(timer);
        if (entry.isIntersecting)
          timer = setInterval(() => {
            if (!document.hidden) setRun((n) => n + 1);
          }, 60_000);
      },
      { threshold: 0.5 },
    );
    sight.observe(tray.current);
    return () => {
      clearInterval(timer);
      sight.disconnect();
    };
  }, [reduced, failed]);
  return (
    <div className="drop">
      <div
        ref={tray}
        className={failed ? "tray failed" : live ? "tray live" : "tray"}
        aria-hidden="true"
      >
        <Glyphs
          box={BOX}
          tick={TICK}
          tickWidth={TICK_WIDTH}
          hit={hit}
          still={reduced}
        />
        {work.map((label, i) => (
          <span
            key={label}
            className={[
              "slip",
              i === unsure && "unsure",
              (failed || i < marked) && "marked",
            ]
              .filter(Boolean)
              .join(" ")}
          >
            {label}
            <Mark query={i === unsure} />
          </span>
        ))}
      </div>
      <div className="dropNote">
        <p>
          Routine work gets a tick. Anything the agent flags waits for a person.
        </p>
      </div>
    </div>
  );
}
