import React, { useEffect, useRef, useState } from "react";
import {
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import { Mark } from "./design/index.jsx";
import { useReducedMotion } from "./design/motion.jsx";

const TAU = Math.PI * 2;
const degrees = Math.PI / 180;
const clamp = (n, low = 0, high = 1) => Math.min(high, Math.max(low, n));
const smooth = (n) => n * n * (3 - 2 * n);
const mix = (a, b, t) => a + (b - a) * t;

// The logo's proportions, as fractions of its outer radius.
const INNER = 0.58;
const MIDDLE = (1 + INNER) / 2;
const CUT = [20.6 * degrees, 69.4 * degrees];
const LIFT = 0.17;
const TURN = 72 * degrees;

const flaggedWork = ["Amounts differ", "Missing page", "Sent twice"];
const routineWork = [
  "Bank statement",
  "New receipt",
  "Order email",
  "Quote reply",
];
const COUNT = 24;
const items = Array.from({ length: COUNT }, (_, i) => {
  const flagged = i % 8 === 3;
  const order = Math.floor(i / 8);
  return {
    flagged,
    order,
    label: flagged ? flaggedWork[order] : routineWork[(i - 2) / 6],
    // Golden-ratio spacing scatters evenly without looking like a grid.
    x: (0.07 + i * 0.618 + (flagged ? order * 0.27 : 0)) % 1,
    y: (0.31 + i * 0.755) % 1,
    slot: (i - Math.floor((i + 4) / 8)) / (COUNT - 3),
    push: [0, 0],
  };
});

function scene(width, height) {
  return width > 800
    ? {
        x: width * 0.26,
        y: height * 0.49,
        r: Math.min(height * 0.285, width * 0.17),
      }
    : {
        x: width * 0.5,
        // Short phones need the space for text.
        y: height * (height < 700 ? 0.29 : 0.35),
        r: Math.min(width * 0.32, height * (height < 700 ? 0.14 : 0.18)),
      };
}
// Where one piece of work sits at each of the five steps.
function locate(item, step, ring, turn, time) {
  const at = (angle, radius) => [
    ring.x + Math.cos(angle) * radius * ring.r,
    ring.y + Math.sin(angle) * radius * ring.r,
  ];
  if (step === 0)
    return at(
      item.x * TAU + Math.sin(item.y * 40 + time * 0.3) * 0.22,
      1.27 + item.y * 0.23 + Math.cos(item.x * 40 + time * 0.4) * 0.05,
    );
  if (step < 3) return at(item.x * TAU + time * 0.07, step === 1 ? 1.42 : 1.28);
  if (item.flagged)
    return at(
      turn + (45 + (item.order - 1) * (step === 3 ? 21 : 15)) * degrees,
      step === 3 ? 1.42 : MIDDLE + LIFT,
    );
  return at(turn + mix(CUT[1] + 0.15, CUT[0] + TAU - 0.15, item.slot), MIDDLE);
}
function drawRing(context, { x, y, r }, turn) {
  const glow = context.createRadialGradient(x, y, r * 0.5, x, y, r * 2.1);
  glow.addColorStop(0, "rgba(132, 88, 255, 0.42)");
  glow.addColorStop(0.45, "rgba(98, 54, 214, 0.2)");
  glow.addColorStop(1, "rgba(60, 24, 150, 0)");
  context.fillStyle = glow;
  context.fillRect(x - r * 2.1, y - r * 2.1, r * 4.2, r * 4.2);
  context.lineWidth = 1;
  for (const [size, alpha] of [
    [1.28, 0.3],
    [1.42, 0.2],
    [1.75, 0.1],
  ]) {
    context.strokeStyle = `rgba(201, 184, 255, ${alpha})`;
    context.beginPath();
    context.arc(x, y, r * size, 0, TAU);
    context.stroke();
  }
  // Light falls from the upper left and stays put while the ring turns.
  const light = context.createLinearGradient(x - r, y - r, x + r, y + r);
  light.addColorStop(0, "#ffffff");
  light.addColorStop(0.45, "#d8cbff");
  light.addColorStop(1, "#8a6be0");
  const arc = (from, to, cx, cy, fill) => {
    context.fillStyle = fill;
    context.beginPath();
    context.arc(cx, cy, r, turn + from, turn + to);
    context.arc(cx, cy, r * INNER, turn + to, turn + from, true);
    context.closePath();
    context.fill();
  };
  arc(CUT[1], CUT[0] + TAU, x, y, light);
  const middle = turn + 45 * degrees;
  const sx = x + Math.cos(middle) * r * LIFT;
  const sy = y + Math.sin(middle) * r * LIFT;
  const violet = context.createLinearGradient(sx - r, sy - r, sx + r, sy + r);
  violet.addColorStop(0, "#a07bff");
  violet.addColorStop(1, "#5a2be0");
  arc(CUT[0], CUT[1], sx, sy, violet);
}
function drawItem(context, item, x, y, position, small) {
  const query = item.flagged && position > 1.5 && position < 3.6;
  const done = position > (item.flagged ? 3.6 : 2.6);
  const size = (query ? 13 : done ? 10 : 6) * (small ? 0.78 : 1);
  context.fillStyle = query
    ? "#fff275"
    : done
      ? item.flagged
        ? "#fff275"
        : "#24134e"
      : "#cbbcf7";
  context.beginPath();
  context.arc(x, y, size, 0, TAU);
  context.fill();
  if (query) {
    context.fillStyle = "#191822";
    context.font = `700 ${size * 1.45}px "DM Sans Variable", sans-serif`;
    context.textAlign = "center";
    context.fillText("?", x, y + size * 0.5);
  } else if (done) {
    context.strokeStyle = item.flagged ? "#24134e" : "#e6dcff";
    context.lineWidth = size * 0.24;
    context.beginPath();
    context.moveTo(x - size * 0.45, y);
    context.lineTo(x - size * 0.1, y + size * 0.36);
    context.lineTo(x + size * 0.48, y - size * 0.34);
    context.stroke();
  }
  const visible = item.flagged
    ? clamp((2.6 - position) * 3)
    : clamp((1.7 - position) * 2);
  if (!item.label || !visible || (small && !item.flagged)) return;
  context.globalAlpha = visible;
  context.font = `600 ${small ? 12 : 15}px "DM Sans Variable", sans-serif`;
  // Keep labels inside the picture on narrow screens.
  const left = small && x > context.canvas.clientWidth * 0.6;
  const length = context.measureText(item.label).width;
  const start = left ? x - size - 14 - length : x + size + 14;
  context.fillStyle = "rgba(26, 12, 61, 0.82)";
  context.beginPath();
  context.roundRect(start - 8, y - 13, length + 16, 26, 6);
  context.fill();
  context.textAlign = "left";
  context.fillStyle = query ? "#fff275" : "#e6dcff";
  context.fillText(item.label, start, y + 5);
  context.globalAlpha = 1;
}

function Scene({ steps }) {
  const track = useRef(null);
  const canvas = useRef(null);
  const [active, setActive] = useState(0);
  const last = steps.length - 1;
  const { scrollYProgress } = useScroll({
    target: track,
    offset: ["start start", "end end"],
  });
  // Each step holds still for most of its share of the scroll, then turns.
  const goal = useTransform(scrollYProgress, (progress) => {
    const share = progress * steps.length;
    const index = Math.min(last, Math.floor(share));
    return index === last
      ? last
      : index + smooth(clamp((share - index - 0.55) / 0.45));
  });
  const place = useSpring(goal, { stiffness: 130, damping: 22 });
  useMotionValueEvent(goal, "change", (value) => setActive(Math.round(value)));
  useEffect(() => {
    const element = canvas.current;
    const context = element.getContext("2d");
    let width, height, frame;
    const pointer = [-1e4, -1e4];
    function resize() {
      const ratio = Math.min(devicePixelRatio, 2);
      width = element.clientWidth;
      height = element.clientHeight;
      element.width = width * ratio;
      element.height = height * ratio;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
    }
    function draw(now) {
      frame = requestAnimationFrame(draw);
      const position = clamp(place.get(), 0, last);
      const time = now / 1000;
      const ring = scene(width, height);
      const turn = position * TURN;
      const from = Math.min(last - 1, Math.floor(position));
      context.clearRect(0, 0, width, height);
      drawRing(context, ring, turn);
      items.forEach((item, i) => {
        // Items leave one after another, not as a block.
        const share = smooth(
          clamp((position - from) * 1.5 - (i / COUNT) * 0.5),
        );
        const a = locate(item, from, ring, turn, time);
        const b = locate(item, from + 1, ring, turn, time);
        const x = mix(a[0], b[0], share);
        const y = mix(a[1], b[1], share);
        const dx = x - pointer[0];
        const dy = y - pointer[1];
        const distance = Math.hypot(dx, dy) || 1;
        const force = clamp(1 - distance / 150) * 46;
        item.push[0] = mix(item.push[0], (dx / distance) * force, 0.12);
        item.push[1] = mix(item.push[1], (dy / distance) * force, 0.12);
        drawItem(
          context,
          item,
          x + item.push[0],
          y + item.push[1],
          position,
          width <= 800,
        );
      });
    }
    const move = (event) => {
      const box = element.getBoundingClientRect();
      pointer[0] = event.clientX - box.left;
      pointer[1] = event.clientY - box.top;
    };
    const leave = () => pointer.fill(-1e4);
    const stage = element.parentElement;
    const sizes = new ResizeObserver(resize);
    const sight = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (entry.isIntersecting) frame = requestAnimationFrame(draw);
    });
    resize();
    sizes.observe(element);
    sight.observe(track.current);
    stage.addEventListener("pointermove", move);
    stage.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(frame);
      sizes.disconnect();
      sight.disconnect();
      stage.removeEventListener("pointermove", move);
      stage.removeEventListener("pointerleave", leave);
    };
  }, [place, last]);
  function go(index) {
    const box = track.current.getBoundingClientRect();
    const range = box.height - canvas.current.clientHeight;
    scrollTo({
      top: scrollY + box.top + ((index + 0.3) / steps.length) * range,
      behavior: "smooth",
    });
  }
  return (
    <section className="orbit" id="work" ref={track}>
      <div className="stage">
        <canvas ref={canvas} aria-hidden="true" />
        <div className="stageText">
          <h2>How we work</h2>
          <ol>
            {steps.map(([name, text], i) => (
              <li key={name} data-active={active === i}>
                <h3>{name}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ol>
        </div>
        <div className="stageSteps" role="group" aria-label="Go to a step">
          {steps.map(([name], i) => (
            <button
              key={name}
              data-past={i <= active}
              aria-current={active === i ? "step" : undefined}
              onClick={() => go(i)}
            >
              {name}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
export function HowWeWork({ steps }) {
  if (!useReducedMotion()) return <Scene steps={steps} />;
  return (
    <section className="work" id="work">
      <h2>How we work</h2>
      <ol>
        {steps.map(([name, text]) => (
          <li key={name}>
            <Mark />
            <h3>{name}</h3>
            <p>{text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
