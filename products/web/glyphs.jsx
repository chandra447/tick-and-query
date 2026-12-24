import React, { useEffect } from "react";
import { useSpring, useTransform } from "motion/react";
import * as m from "motion/react-m";

// The big tick and question mark. `lean` and `dip` are springs, so the shapes
// bend towards the pointer and flex when something lands on them.
const soft = { stiffness: 110, damping: 9, mass: 0.9 };
const bouncy = { stiffness: 320, damping: 9 };

export function Glyphs({ box, tick, tickWidth, hit, still }) {
  const leanX = useSpring(0, soft);
  const leanY = useSpring(0, soft);
  const dip = useSpring(0, bouncy);
  useEffect(() => {
    if (still) return;
    let timer;
    hit.current = (force) => {
      dip.set(force);
      clearTimeout(timer);
      timer = setTimeout(() => dip.set(0), 80);
    };
    const move = ({ clientX, clientY, pointerType }) => {
      if (pointerType === "touch" || scrollY > innerHeight) return;
      leanX.set((clientX / innerWidth) * 2 - 1);
      leanY.set((clientY / innerHeight) * 2 - 1);
    };
    addEventListener("pointermove", move);
    return () => {
      hit.current = null;
      clearTimeout(timer);
      removeEventListener("pointermove", move);
      for (const value of [leanX, leanY, dip]) value.jump(0);
    };
  }, [still, hit, leanX, leanY, dip]);
  const [[ax, ay], [bx, by], [cx, cy]] = tick;
  const tickPath = useTransform(() => {
    const x = leanX.get();
    const y = leanY.get();
    const drop = dip.get();
    // The elbow gives way, and the long arm bows with it.
    return `M${ax + x * 7} ${ay + y * 5 - drop * 0.5}Q${(ax + bx) / 2 + x * 5} ${(ay + by) / 2 + drop * 0.7} ${bx} ${by + drop}Q${(bx + cx) / 2 + x * 14 + drop * 0.6} ${(by + cy) / 2 + y * 8 + drop * 0.8} ${cx + x * 18} ${cy + y * 12 - drop * 0.6}`;
  });
  const queryPath = useTransform(() => {
    const x = leanX.get() * 11;
    const y = leanY.get() * 13 + dip.get() * 0.5;
    return `M${456 + x} ${152 + y}C${452 + x} ${36 + y} ${588 + x} ${36 + y} ${582 + x} ${152 + y}C${578 + x * 0.8} ${226 + y * 0.6} ${512 + x * 0.3} ${218 + y * 0.4} 512 300V358`;
  });
  const drawn = (delay, duration) => ({
    initial: still ? false : { pathLength: 0, opacity: 0 },
    animate: { pathLength: 1, opacity: 1 },
    transition: {
      pathLength: { delay, duration, ease: [0.3, 0, 0.2, 1] },
      opacity: { delay, duration: 0.01 },
    },
  });
  return (
    <svg
      className="glyphs"
      viewBox={`0 0 ${box.width} ${box.height}`}
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <defs>
        <linearGradient
          id="glyph-light"
          gradientUnits="userSpaceOnUse"
          x1="60"
          y1="40"
          x2="520"
          y2="430"
        >
          <stop stopColor="#a884ff" />
          <stop offset="0.5" stopColor="#6d3fe0" />
          <stop offset="1" stopColor="#4a22b8" />
        </linearGradient>
      </defs>
      <m.path
        d={tickPath}
        stroke="url(#glyph-light)"
        strokeWidth={tickWidth}
        {...drawn(0.1, 0.6)}
      />
      <m.path
        d={queryPath}
        stroke="url(#glyph-light)"
        strokeWidth="48"
        {...drawn(0.45, 0.8)}
      />
    </svg>
  );
}
