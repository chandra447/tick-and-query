import React, { useEffect, useRef, useState } from "react";
import { Mark } from "./design/index.jsx";
import { useReducedMotion } from "./design/motion.jsx";
import { Choice } from "./enquiry.jsx";
import { Mascot } from "./mascot.jsx";
import { Scene } from "./scenes.jsx";

// One scripted file moving through an accounting firm.
// Each message: who, whether they are a person, what they say, and whether it is a question.
const stages = [
  {
    name: "Chase",
    mood: "searching",
    text: "An agent tracks what each client still needs to send. The usual reminders go out on their own, and it is designed to bring unusual cases to you.",
    messages: [
      [
        "Chasing agent",
        false,
        "Client 14 still needs to send a March bank statement and one fuel receipt. Usual reminder sent.",
      ],
      ["Chasing agent", false, "The statement is in. Ticked off the list."],
      ["Chasing agent", false, "The receipt is in too. Nothing for you to do."],
    ],
  },
  {
    name: "Sort",
    mood: "puzzled",
    text: "A second agent files what arrives against the right client. Anything that doesn’t match waits for a person.",
    messages: [
      [
        "Chasing agent",
        false,
        "Both documents are in. Handing over to the sorting agent.",
      ],
      ["Sorting agent", false, "Bank statement filed under Client 14, March."],
      [
        "Sorting agent",
        false,
        "The receipt says $480. The bank says $408. Which is right?",
        true,
      ],
    ],
  },
  {
    name: "Prepare",
    mood: "focused",
    text: "Agents gather the documents and point out what to check. The aim is for a junior accountant to prepare more of the file before a senior reviews it.",
    messages: [
      ["Junior accountant", true, "Checked with the client. $408 is right."],
      [
        "Preparing agent",
        false,
        "File drafted. Two balances moved more than last quarter. Source documents linked. Can you explain them?",
        true,
      ],
      ["Junior accountant", true, "Notes added to both. Ready for review."],
    ],
  },
  {
    name: "Sign off",
    mood: "happy",
    text: "A senior reviews the file, changes what needs changing and signs it off. We leave this step to a person.",
    messages: [
      [
        "Preparing agent",
        false,
        "File, notes and open questions are ready for a senior.",
      ],
      ["Senior accountant", true, "Changed one note. Signed off."],
      [
        "Activity log",
        false,
        "Recorded: each agent’s steps, and each decision and who made it.",
      ],
    ],
  },
];
// The scene stays in view while its taller track scrolls past, one stage at a time.
function useStageScroll(count) {
  const track = useRef(null);
  const scene = useRef(null);
  const [current, setCurrent] = useState(0);
  const reduced = useReducedMotion();
  const measure = () => {
    const free = innerHeight - scene.current.offsetHeight;
    // Centred when there is room. A scene taller than the screen rests on its
    // bottom edge, so the conversation is always visible.
    const top = free > 168 ? free / 2 : Math.min(84, free - 16);
    return {
      top,
      start: track.current.getBoundingClientRect().top - top,
      room: track.current.offsetHeight - scene.current.offsetHeight,
    };
  };
  useEffect(() => {
    const update = () => {
      const { top, start, room } = measure();
      scene.current.style.top = `${top}px`;
      const stage = Math.floor((-start / room) * count);
      setCurrent(Math.min(count - 1, Math.max(0, stage)));
    };
    const resize = new ResizeObserver(update);
    resize.observe(scene.current);
    addEventListener("scroll", update, { passive: true });
    addEventListener("resize", update);
    return () => {
      resize.disconnect();
      removeEventListener("scroll", update);
      removeEventListener("resize", update);
    };
  }, [count]);
  const go = (stage) => {
    const { start, room } = measure();
    scrollBy({
      top: start + (room * (stage + 0.5)) / count,
      behavior: reduced ? "instant" : "smooth",
    });
  };
  return { track, scene, current, go };
}
export function Accounting() {
  const { track, scene, current, go } = useStageScroll(stages.length);
  return (
    <section className="firm" id="agents" tabIndex={-1}>
      <small>Shown here: an accounting firm</small>
      <h2>Agents do the chasing. Your team makes the calls.</h2>
      <p>
        This is how we would set it up. Each agent has one job, hands work on in
        a shared channel and is designed to stop when it needs a person.
      </p>
      <div className="firmTrack" ref={track}>
        <div className="firmScene" ref={scene}>
          <ol className="stages">
            {stages.map(({ name, text }, i) => (
              <li key={name} data-on={current === i || undefined}>
                <button aria-pressed={current === i} onClick={() => go(i)}>
                  {name}
                </button>
                <p>{text}</p>
              </li>
            ))}
          </ol>
          <div className="channel">
            <Mascot mood={stages[current].mood} />
            <h3>Client 14, quarterly file</h3>
            <div className="threads">
              {stages.map(({ name, messages }, i) => (
                <ul key={name} data-on={current === i || undefined}>
                  {messages.map(([who, person, says, asks]) => (
                    <li
                      key={says}
                      data-person={person || undefined}
                      data-asks={asks || undefined}
                    >
                      <i>
                        <Mark query={asks} />
                      </i>
                      <div>
                        <b>{who}</b>
                        <p>{says}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              ))}
            </div>
            <p className="channelNote">
              Scripted demo. Client 14 isn’t a real client.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

const ways = [
  {
    id: "one-job",
    name: "One job",
    text: "One agent takes on one routine job. The scope is small and fixed, and we agree it in writing first: what the agent reads, what it does on its own and when it asks.",
    fit: "Choose this to see how an agent fits your team before going further.",
  },
  {
    id: "agent-system",
    name: "A connected agent system",
    text: "Several agents work from the same information and hand work to each other. Your team can follow the work and step in where it matters.",
    fit: "Choose this when work passes through several people, inboxes and apps.",
  },
];
const firstJobs = [
  [
    "Compare invoices with orders",
    "For example, supplier invoices in construction, with differences flagged.",
  ],
  [
    "Chase missing documents",
    "For example, at an accounting firm, then sort what comes in.",
  ],
  [
    "Follow up quotes",
    "For example, draft replies for a trade business when a quote gets no answer.",
  ],
  [
    "Turn emailed orders into drafts",
    "For example, at a wholesaler, for someone to check.",
  ],
];
export function Ways({ choices, mark }) {
  return (
    <section className="ways" id="start" tabIndex={-1}>
      <h2>Two ways to start</h2>
      <p>Your choice goes into the email at the bottom of the page.</p>
      <div className="wayPair">
        {ways.map(({ id, name, text, fit }) => (
          <article key={id} id={id} data-choice={choices[name]}>
            <h3>{name}</h3>
            <p>{text}</p>
            <p>{fit}</p>
            <Choice
              subject={name}
              value={choices[name]}
              choose={(value) => mark({ ...choices, [name]: value })}
            />
          </article>
        ))}
      </div>
      <h3>A first job could be</h3>
      <dl className="firstJobs">
        {firstJobs.map(([job, example]) => (
          <div key={job}>
            <dt>{job}</dt>
            <dd>{example}</dd>
          </div>
        ))}
      </dl>
      <p className="otherJob">
        Is a different job eating your time? <a href="#talk">Tell us about it</a>.
      </p>
    </section>
  );
}

const chain = [
  ["Client", "Client 14"],
  "sent the",
  ["Document", "March bank statement"],
  "needed for the",
  ["Task", "Quarterly file"],
  "which follows the",
  ["Rule", "A senior signs off"],
];
const parts = [
  [
    "inbox",
    "Agents with their own inboxes",
    "Each agent would get its own inbox and one clear job. Agents would hand work to each other in shared channels that your team can read and join.",
  ],
  [
    "apps",
    "Connected to the apps you use",
    "We would connect your email, files, accounting and job software where the app has an API that allows it. We check this before we agree the scope.",
  ],
  [
    "signIn",
    "Your existing sign-in",
    "Staff would sign in with their work account through Microsoft Entra ID or Active Directory. The groups you manage there would decide who can see and do what.",
  ],
  [
    "balance",
    "The right amount of asking",
    "If an agent asks about everything, your team gets more work. If it never asks, mistakes slip through. We would agree the middle with you: routine steps run on their own and the few that matter come to a person. Each agent would get only the access its job needs, and a log would record what it did.",
  ],
];
export function System() {
  const [paused, setPaused] = useState(false);
  const reduced = useReducedMotion();
  return (
    <section className="system" id="system" tabIndex={-1}>
      <h2>Inside a connected agent system</h2>
      <p>
        This is how we would build it. We start with a shared map of your
        business: your clients, documents, tasks and rules, and how they
        connect. The technical name is an ontology. It gives every agent the
        same picture of how your business works.
      </p>
      <p className="chain">
        {chain.map((link) =>
          typeof link === "string" ? (
            <span key={link}> {link} </span>
          ) : (
            <strong key={link[0]}>
              <small>{link[0]}</small> {link[1]}
            </strong>
          ),
        )}
      </p>
      <div className="parts">
        {parts.map(([scene, title, text]) => (
          <article key={scene}>
            <Scene name={scene} paused={paused} />
            <h3>{title}</h3>
            <p>{text}</p>
          </article>
        ))}
      </div>
      <p className="scenesNote">
        Scripted demos.
        {!reduced && (
          <button onClick={() => setPaused(!paused)}>
            {paused ? "Play" : "Pause"}
          </button>
        )}
      </p>
    </section>
  );
}
