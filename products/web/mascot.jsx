import React, { useEffect } from "react";
import { useSpring } from "motion/react";
import * as m from "motion/react-m";
import { useReducedMotion } from "./design/motion.jsx";

// A character built from the shape of the Q. The logo itself stays unchanged.
// Every eye is one curve with the same points, so any mood can bend into another.
const moods = {
  searching: {
    eyes: ["M26.4 27Q26.4 31 26.4 35", "M36.4 27Q36.4 31 36.4 35"],
    tilt: -6,
    tail: 0,
  },
  puzzled: {
    eyes: ["M23.8 32.5Q26.4 31 29 31.6", "M36.6 24.5Q36.6 29 36.6 33.5"],
    tilt: 13,
    tail: -26,
  },
  focused: {
    eyes: ["M23.6 31.5Q26.4 34.6 29.2 33", "M33.6 33Q36.4 34.6 39.2 31.5"],
    tilt: -3,
    tail: 8,
  },
  waiting: {
    eyes: ["M26.4 28.5Q26.4 30 26.4 31.5", "M36.4 28.5Q36.4 30 36.4 31.5"],
    tilt: 5,
    tail: 0,
  },
  happy: {
    eyes: ["M23.2 33.5Q26.4 26 29.6 33.5", "M33.2 33.5Q36.4 26 39.6 33.5"],
    tilt: 0,
    tail: -62,
  },
};
const spring = { type: "spring", stiffness: 210, damping: 13 };

export function Mascot({ mood }) {
  const reduced = useReducedMotion();
  const lookX = useSpring(0, { stiffness: 130, damping: 16 });
  const lookY = useSpring(0, { stiffness: 130, damping: 16 });
  useEffect(() => {
    if (reduced) return;
    const look = ({ clientX, clientY, pointerType }) => {
      if (pointerType === "touch") return;
      lookX.set((clientX / innerWidth - 0.75) * 4);
      lookY.set((clientY / innerHeight - 0.3) * 4);
    };
    addEventListener("pointermove", look);
    return () => {
      removeEventListener("pointermove", look);
      lookX.jump(0);
      lookY.jump(0);
    };
  }, [reduced, lookX, lookY]);
  const { eyes, tilt, tail } = moods[mood];
  const transition = reduced ? { duration: 0 } : spring;
  const origin = { transformBox: "view-box", transformOrigin: "31.4px 31.4px" };
  return (
    <div className="mascot" data-mood={mood} aria-hidden="true">
      {/* A new key restarts the hop whenever the mood changes. */}
      <div className="hop" key={mood}>
        <m.svg
          viewBox="4 4 56 56"
          initial={false}
          animate={{ rotate: tilt }}
          transition={transition}
        >
          <defs>
            <linearGradient id="mascot-body" x1="0" y1="0" x2="1" y2="1">
              <stop stopColor="#fff" />
              <stop offset="0.5" stopColor="#d8cbff" />
              <stop offset="1" stopColor="#9576e8" />
            </linearGradient>
          </defs>
          <circle cx="31.4" cy="31.4" r="14.5" fill="#150931" />
          <path
            fill="url(#mascot-body)"
            d="M52.64464 39.36448A22.74 22.74 0 1 0 39.36448 52.64464L36.00288 43.70584A13.19 13.19 0 1 1 43.70584 36.00288Z"
          />
          <m.g
            style={origin}
            initial={false}
            animate={{ rotate: tail }}
            transition={transition}
          >
            <path
              className="tail"
              fill="#8a5cff"
              d="M55.37464 42.09448A22.74 22.74 0 0 1 42.09448 55.37464L38.73288 46.43584A13.19 13.19 0 0 0 46.43584 38.73288Z"
            />
          </m.g>
          <m.g style={{ x: lookX, y: lookY }}>
            <g className="glance">
              <g className="blink">
                {eyes.map((d, i) => (
                  <m.path
                    key={i}
                    initial={false}
                    animate={{ d }}
                    transition={reduced ? transition : { duration: 0.28 }}
                    fill="none"
                    stroke="#fff275"
                    strokeWidth="3.7"
                    strokeLinecap="round"
                  />
                ))}
              </g>
            </g>
          </m.g>
        </m.svg>
      </div>
    </div>
  );
}
