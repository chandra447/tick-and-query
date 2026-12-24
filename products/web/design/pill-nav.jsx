import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import * as m from "motion/react-m";
import { useReducedMotion } from "./motion.jsx";

const sections = [
  ["Agents", "agents"],
  ["Ways to start", "start"],
  ["Projects", "projects"],
  ["Contact", "talk"],
];
const narrow = matchMedia("(max-width: 800px)");
// Wide screens always show the links at the top of the page.
const atTop = () => !narrow.matches && scrollY < 80;

function useCurrentSection() {
  const [current, setCurrent] = useState(-1);
  useEffect(() => {
    const targets = sections.map(([, id]) => document.getElementById(id));
    if (targets.includes(null)) return;
    const inView = new Set();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries)
          inView[isIntersecting ? "add" : "delete"](target);
        setCurrent(targets.findLastIndex((target) => inView.has(target)));
      },
      { rootMargin: "-40% 0px -59% 0px" },
    );
    targets.forEach((target) => observer.observe(target));
    return () => observer.disconnect();
  }, []);
  return current;
}
export function PillNav({ count }) {
  const nav = useRef(null);
  const toggle = useRef(null);
  const links = useRef([]);
  const openedAt = useRef(0);
  const [open, setOpen] = useState(atTop);
  const [pointed, point] = useState(-1);
  const [glide, setGlide] = useState({ opacity: 0 });
  const current = useCurrentSection();
  const reduced = useReducedMotion();
  const { scrollY: scrolled } = useScroll();
  const turn = useSpring(
    useTransform(scrolled, (y) => y / 5),
    { stiffness: 120, damping: 20 },
  );
  useMotionValueEvent(scrolled, "change", (y) => {
    if (atTop()) {
      openedAt.current = 0;
      setOpen(true);
    } else if (Math.abs(y - openedAt.current) > 100) setOpen(false);
  });
  useEffect(() => {
    const reset = () => setOpen(atTop());
    const outside = ({ target }) => nav.current.contains(target) || reset();
    const escape = ({ key }) => {
      if (key !== "Escape" || atTop()) return;
      if (nav.current.contains(document.activeElement)) toggle.current.focus();
      reset();
    };
    narrow.addEventListener("change", reset);
    addEventListener("pointerdown", outside);
    addEventListener("keydown", escape);
    return () => {
      narrow.removeEventListener("change", reset);
      removeEventListener("pointerdown", outside);
      removeEventListener("keydown", escape);
    };
  }, []);
  const lit = pointed < 0 ? current : pointed;
  useLayoutEffect(() => {
    const link = links.current[lit];
    setGlide(
      link
        ? {
            opacity: 1,
            x: link.offsetLeft,
            y: link.offsetTop,
            width: link.offsetWidth,
            height: link.offsetHeight,
          }
        : { opacity: 0 },
    );
  }, [lit, open, count]);
  return (
    <nav
      className="pill"
      aria-label="Main"
      ref={nav}
      data-open={open || undefined}
    >
      <button
        className="pillToggle"
        ref={toggle}
        aria-expanded={open}
        aria-controls="pill-links"
        aria-label={open ? "Close menu" : "Open menu"}
        onClick={() => {
          openedAt.current = scrollY;
          setOpen(!open);
        }}
      >
        <span>
          {/* The logo's own geometry, centred so it turns on the spot. */}
          <m.svg
            viewBox="-0.64 -0.64 64 64"
            aria-hidden="true"
            style={{ rotate: reduced ? 0 : turn }}
          >
            <path d="M52.64 39.36A22.74 22.74 0 1 0 39.36 52.64L36 43.7A13.19 13.19 0 1 1 43.7 36Z" />
            <path d="M55.37 42.09A22.74 22.74 0 0 1 42.09 55.37L38.73 46.44A13.19 13.19 0 0 0 46.44 38.73Z" />
          </m.svg>
        </span>
        {!open && count > 0 && <b aria-hidden="true">{count}</b>}
      </button>
      <div className="pillLinks" id="pill-links">
        <div onPointerLeave={() => point(-1)}>
          <m.span
            className="glide"
            initial={false}
            animate={glide}
            transition={{ type: "spring", stiffness: 380, damping: 32 }}
          />
          {sections.map(([label, id], i) => (
            <a
              key={id}
              ref={(link) => {
                links.current[i] = link;
              }}
              href={`/#${id}`}
              aria-current={current === i ? "location" : undefined}
              data-lit={lit === i || undefined}
              onPointerEnter={() => point(i)}
              onFocus={() => point(i)}
              onBlur={() => point(-1)}
              onClick={() => setOpen(atTop())}
            >
              {label}
              {id === "talk" && count > 0 && (
                <b>
                  {count}
                  <span className="unseen"> chosen</span>
                </b>
              )}
            </a>
          ))}
        </div>
      </div>
    </nav>
  );
}
