import React, { useEffect, useRef, useState } from "react";
import * as m from "motion/react-m";
import { Mark } from "./design/index.jsx";
import { useReducedMotion } from "./design/motion.jsx";
import { Mascot } from "./mascot.jsx";

// Four short loops, one for each part of the system. Each is a list of beats:
// how long it lasts, the caption, and the agent's mood. The drawing reads the
// beat number. `still` is the beat shown when motion is reduced.
function useBeats(beats, still, paused) {
  const ref = useRef(null);
  const reduced = useReducedMotion();
  const [visible, setVisible] = useState(false);
  const [beat, setBeat] = useState(0);
  useEffect(() => {
    const sight = new IntersectionObserver(
      ([entry]) => setVisible(entry.isIntersecting),
      { threshold: 0.4 },
    );
    sight.observe(ref.current);
    return () => sight.disconnect();
  }, []);
  useEffect(() => {
    if (reduced || paused || !visible) return;
    const timer = setTimeout(
      () => setBeat((beat + 1) % beats.length),
      beats[beat][0],
    );
    return () => clearTimeout(timer);
  }, [beat, beats, reduced, paused, visible]);
  return [ref, reduced ? still : beat];
}
function Agent({ mood, name }) {
  return (
    <div className="sceneAgent">
      <Mascot mood={mood} />
      {name && <b>{name}</b>}
    </div>
  );
}
function Cross() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
      <path d="M6 6L18 18M18 6L6 18" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}
// Everything keeps its place in the layout, so nothing jumps as it appears.
function Show({ when, className, children }) {
  return (
    <m.div
      className={className}
      initial={false}
      animate={{ opacity: when ? 1 : 0, y: when ? 0 : 10 }}
      transition={{ duration: when ? 0.45 : 0.2 }}
    >
      {children}
    </m.div>
  );
}
const glide = { duration: 1.1, ease: [0.5, 0, 0.2, 1] };

const inboxBeats = [
  [1500, "Watching the inbox", "searching", "waiting"],
  [2300, "A bank statement arrives", "searching", "waiting"],
  [2200, "The chasing agent ticks it off", "happy", "waiting"],
  [2300, "It hands the file over", "happy", "searching"],
  [2600, "The sorting agent files it", "waiting", "happy"],
];
function Inbox({ beat }) {
  const [, , chasing, sorting] = inboxBeats[beat];
  const left = ["-14%", "25%", "25%", "75%", "75%"][beat];
  return (
    <div className="inboxScene">
      <Agent mood={chasing} name="Chasing agent" />
      <Agent mood={sorting} name="Sorting agent" />
      <m.div
        className="mail"
        initial={false}
        animate={{ left, opacity: beat ? 1 : 0 }}
        transition={beat ? glide : { duration: 0 }}
      >
        <svg viewBox="0 0 60 44" strokeLinejoin="round" strokeWidth="3">
          <path d="M3 3H57V41H3Z" fill="#fffcf5" stroke="#24134e" />
          <path d="M3 4L30 26L57 4" fill="none" stroke="#24134e" />
        </svg>
        <m.i
          initial={false}
          animate={{ scale: beat === 2 || beat === 4 ? 1 : 0 }}
        >
          <Mark />
        </m.i>
      </m.div>
    </div>
  );
}

const appBeats = [
  [1500, "One agent, two connected apps", "waiting"],
  [2100, "Email is connected", "happy"],
  [2100, "Files are connected", "happy"],
  [1500, "It tries the payroll app", "searching"],
  [3200, "Not connected, so it stops there", "puzzled"],
];
const apps = ["Email", "Files", "Payroll"];
function Apps({ beat }) {
  const target = [null, 0, 1, 2, 2][beat];
  const blocked = beat === 4;
  // The request starts at the agent and follows the line to the app.
  const y = target === null ? 50 : [16.7, 50, 83.3][target];
  return (
    <div className="appScene">
      <Agent mood={appBeats[beat][2]} />
      <div className="wires">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none">
          {[16.7, 50, 83.3].map((end, i) => (
            <path
              key={end}
              d={`M0 50L100 ${end}`}
              data-open={i === 2 || undefined}
            />
          ))}
        </svg>
        {target !== null && (
          <m.i
            className="request"
            key={target}
            data-blocked={blocked || undefined}
            initial={{ left: "0%", top: "50%" }}
            animate={
              target === 2
                ? { left: "52%", top: `${50 + (y - 50) * 0.52}%` }
                : { left: "100%", top: `${y}%` }
            }
            transition={glide}
          >
            {blocked && <Cross />}
          </m.i>
        )}
      </div>
      <ul>
        {apps.map((app, i) => (
          <li
            key={app}
            data-lit={(i < 2 && target === i) || undefined}
            data-off={i === 2 || undefined}
          >
            {app}
            <i>{i < 2 ? <Mark /> : <Cross />}</i>
          </li>
        ))}
      </ul>
    </div>
  );
}

const signInBeats = [
  [2000, "Staff use their usual login", "waiting"],
  [1900, "Entra ID checks who it is", "focused"],
  [2200, "Their group sets what they see", "happy"],
  [3200, "Sign-off stays with seniors", "happy"],
];
function SignIn({ beat }) {
  return (
    <div className="signScene">
      <Agent mood={signInBeats[beat][2]} />
      <div className="card">
        <b>{beat < 2 ? "Entra ID" : "Junior accountant"}</b>
        <m.span
          className="login"
          data-done={beat > 1 || undefined}
          initial={false}
          animate={{ scale: beat === 1 ? [1, 0.93, 1] : 1 }}
          transition={{ duration: 0.4 }}
        >
          {["Sign in", "Checking…", "Signed in", "Signed in"][beat]}
        </m.span>
        <Show when={beat > 1} className="right">
          <i>
            <Mark />
          </i>
          Client files
        </Show>
        <Show when={beat > 2} className="right off">
          <i>
            <Cross />
          </i>
          Final sign-off
        </Show>
      </div>
    </div>
  );
}

const balanceBeats = [
  [1700, "Routine work runs on its own", "focused"],
  [1700, "No need to ask", "happy"],
  [2300, "This one matters, so it asks", "puzzled"],
  [2100, "One quick answer", "happy"],
  [3000, "Two done alone, one asked", "happy"],
];
function Balance({ beat }) {
  return (
    <div className="balanceScene">
      <Agent mood={balanceBeats[beat][2]} />
      <div className="talk">
        {["Reminder sent", "Statement filed"].map((job, i) => (
          <Show key={job} when={beat >= i} className="routine">
            <i>
              <Mark />
            </i>
            {job}
          </Show>
        ))}
        <Show when={beat > 1} className="bubble asks">
          <i>
            <Mark query />
          </i>
          New bank details?
        </Show>
        <Show when={beat > 2} className="bubble person">
          <i>
            <Mark />
          </i>
          Checked, all good.
        </Show>
      </div>
    </div>
  );
}

const scenes = {
  inbox: [
    Inbox,
    inboxBeats,
    4,
    "An email reaches the chasing agent, which hands it to the sorting agent to file.",
  ],
  apps: [
    Apps,
    appBeats,
    4,
    "An agent reaches the connected email and files apps. It is stopped at the payroll app, which is not connected.",
  ],
  signIn: [
    SignIn,
    signInBeats,
    3,
    "A junior accountant signs in with Entra ID. They can open client files but cannot sign off a file.",
  ],
  balance: [
    Balance,
    balanceBeats,
    4,
    "An agent sends a reminder and files a statement on its own. It asks a person only about new bank details, then carries on.",
  ],
};
export function Scene({ name, paused }) {
  const [Drawing, beats, still, label] = scenes[name];
  const [ref, beat] = useBeats(beats, still, paused);
  return (
    <div
      className="scene"
      ref={ref}
      role="img"
      aria-label={label}
      data-paused={paused || undefined}
      data-beat={beat}
    >
      <Drawing beat={beat} />
      <span className="sceneCaption">{beats[beat][1]}</span>
    </div>
  );
}
