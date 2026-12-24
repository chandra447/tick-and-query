// Shared motion pieces. New pages should use these before adding their own.
import React, { useEffect, useRef, useState } from "react";
import {
  domAnimation,
  LazyMotion,
  MotionConfig,
  useScroll,
  useTransform,
} from "motion/react";
import * as m from "motion/react-m";

const preference = matchMedia("(prefers-reduced-motion: reduce)");
// Unlike the library's own hook, this follows changes while the page is open.
export function useReducedMotion() {
  const [reduced, setReduced] = useState(preference.matches);
  useEffect(() => {
    const update = () => setReduced(preference.matches);
    preference.addEventListener("change", update);
    return () => preference.removeEventListener("change", update);
  }, []);
  return reduced;
}
export function MotionRoot({ children }) {
  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </LazyMotion>
  );
}
function Moving({ x = 0, y = 0, rotate = 0, offset, target, ...props }) {
  const own = useRef(null);
  const { scrollYProgress } = useScroll({ target: target ?? own, offset });
  const style = {
    x: useTransform(
      scrollYProgress,
      [0, 1],
      [x, typeof x === "string" ? "0vw" : 0],
    ),
    y: useTransform(scrollYProgress, [0, 1], [y, 0]),
    rotate: useTransform(scrollYProgress, [0, 1], [rotate, 0]),
  };
  return <m.img ref={own} style={style} {...props} />;
}
// A picture that starts moved by x, y or rotate and arrives as you scroll.
export function ScrollImage({ x, y, rotate, offset, target, ...props }) {
  if (useReducedMotion()) return <img {...props} />;
  return (
    <Moving
      {...{ x, y, rotate, target }}
      offset={offset ?? ["start end", "center center"]}
      {...props}
    />
  );
}
