import React, { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import Button from "@mui/material/Button";
import { Site, demo } from "./design/index.jsx";
import { ScrollImage, useReducedMotion } from "./design/motion.jsx";
import CardSwap, { Card } from "./react-bits/CardSwap.jsx";
import { WorkDrop } from "./motion.jsx";
import { Accounting, System, Ways } from "./agents.jsx";
import { HowWeWork } from "./orbit.jsx";
import { Enquiry } from "./enquiry.jsx";
import ring from "../../brand/assets/ring-mark.svg?no-inline";
import "./home.css";

const orderDemo = "/demos/changed-order";
const [caught, flagged] = __THIRD_TEST__;
const projects = [
  {
    image: "oratio",
    title: "Oratio",
    heading: "An agent that builds voice agents",
    type: "Oratio, hackathon winner",
    href: "https://github.com/chandra447/Oratio",
    action: "View repository ↗",
    video: "https://youtu.be/S38T1F3W5_o",
    watch: "Watch the demo ↗",
    description:
      "Give it a written procedure and your documents. Oratio plans, writes and reviews the code for a voice or text agent that answers from them.",
    result: (
      <p className="result">
        <b>Winner, Best Amazon Bedrock Application</b> in the AWS AI Agent
        Global Hackathon.{" "}
        <a href="https://aws-agent-hackathon.devpost.com/updates/38140-congratulations-to-the-winners-of-the-aws-ai-agent-global-hackathon">
          See the winners ↗
        </a>
      </p>
    ),
  },
  {
    image: "wfm",
    title: "WFM Automation Studio",
    heading: "Build event-driven agentic workflows",
    type: "WFM Automation Studio, workflow demo",
    href: "https://github.com/chandra447/wfm-automation-studio",
    action: "View repository ↗",
    video: "https://youtu.be/ds2eEZ2Bl2g",
    watch: "Watch the 25-second demo ↗",
    description:
      "An event starts the workflow. AI proposes a change in an application, fixed rules check it and a person decides before anything is written. This one covers staff rosters and timesheets. Demo only. It is not connected to a real rostering or pay system.",
  },
  {
    image: "order",
    title: "One order, two quantities",
    type: "Reliability demo",
    href: orderDemo,
    action: "See how it is designed to stop",
    description:
      "When an order changes by email, a reliable agent doesn’t guess. It stops, asks the right person and keeps a record. Try four problems and see where it is designed to stop.",
  },
  {
    image: "invoice",
    title: "Invoice checker",
    type: "Interactive demo",
    href: demo,
    action: "Try the demo",
    description:
      "Compare an invoice with a supplier record, review the flagged line and make the final call.",
    result: (
      <p className="result">
        <b>
          {caught} planted problems caught. {flagged} good invoices flagged by
          mistake.
        </b>{" "}
        The target was 3 false alarms or fewer, so it missed. Third blind test,
        40 purpose-built test invoices.{" "}
        <a href={`${demo}#results`}>See every test and mistake</a>
      </p>
    ),
  },
  {
    image: "memory",
    title: "Pi Hermes Memory",
    type: "Open source",
    href: "https://github.com/chandra447/pi-hermes-memory",
    action: "View repository ↗",
    description:
      "A memory extension for the Pi coding agent. It lets developers search previous sessions and carry project decisions into the next one.",
  },
];
const steps = [
  [
    "Understand",
    "We follow the work with the people who do it. Together we agree what a good result looks like and how to measure it.",
  ],
  [
    "Build",
    "You try an early version on your own awkward cases, using test accounts.",
  ],
  [
    "Test",
    "We show you every mistake the tests find. Missed problems and false alarms are counted separately.",
  ],
  [
    "Roll out",
    "It runs beside your team first. You decide when to rely on it and what always needs a person.",
  ],
  [
    "Support",
    "Support is free for the first 30 days after rollout. After that it is a paid monthly service, agreed for each job. We watch for errors, fix them and test each change before you get it.",
  ],
];
function Projects() {
  const deck = useRef(null);
  const front = useRef(0);
  const [current, setCurrent] = useState(0);
  const reduced = useReducedMotion();
  const show = (index) => {
    front.current = index;
    setCurrent(index);
  };
  useEffect(() => {
    // Links such as /#project-memory open that project.
    const follow = () => {
      const index = projects.findIndex(
        ({ image }) => location.hash === `#project-${image}`,
      );
      if (index >= 0) pick(index);
    };
    follow();
    addEventListener("hashchange", follow);
    return () => removeEventListener("hashchange", follow);
  }, [reduced]);
  // The deck only moves one card at a time, so step to the chosen one.
  const timers = useRef([]);
  function pick(index) {
    timers.current.forEach(clearTimeout);
    if (!deck.current) return show(index);
    const steps = (index - front.current + projects.length) % projects.length;
    if (steps === projects.length - 1) return deck.current.prev();
    timers.current = Array.from({ length: steps }, (_, i) =>
      setTimeout(() => deck.current?.next(), i * 110),
    );
  }
  const picture = ({ image, title }) => (
    <img
      loading="lazy"
      width="1024"
      height="576"
      src={`/projects/${image}.webp`}
      alt={`${title} preview`}
      draggable={false}
    />
  );
  return (
    <section id="projects" tabIndex={-1}>
      <h2>Projects</h2>
      <p>
        Demos built by our founder, and an open-source project our founder
        maintains with other contributors. See how we design for reliable AI.
      </p>
      <div className="showcase">
        <div>
          {reduced ? (
            picture(projects[current])
          ) : (
            <CardSwap
              ref={deck}
              width={640}
              height={360}
              cardDistance={34}
              verticalDistance={40}
              skewAmount={2}
              cardRadius={14}
              autoplay={false}
              theme="light"
              onChange={show}
            >
              {projects.map((project) => (
                <Card key={project.image}>{picture(project)}</Card>
              ))}
            </CardSwap>
          )}
          <div
            className="projectNames"
            role="group"
            aria-label="Choose a project"
          >
            {projects.map(({ image, title }, i) => (
              <button
                key={image}
                aria-pressed={current === i}
                onClick={() => pick(i)}
              >
                {title}
              </button>
            ))}
          </div>
        </div>
        <div className="details">
          {projects.map(
            (
              {
                image,
                title,
                heading,
                type,
                href,
                action,
                video,
                watch,
                description,
                result,
              },
              i,
            ) => (
              <article
                id={`project-${image}`}
                key={image}
                data-on={current === i || undefined}
              >
                <small>{type}</small>
                <h3>{heading ?? title}</h3>
                <p>{description}</p>
                {result}
                <div className="projectLinks">
                  <a href={href}>{action}</a>
                  {video && <a href={video}>{watch}</a>}
                </div>
              </article>
            ),
          )}
        </div>
        <span className="unseen" role="status">
          Showing {projects[current].title}
        </span>
      </div>
    </section>
  );
}
function Home() {
  const [choices, mark] = useState({});
  return (
    <Site
      className="home"
      count={Object.values(choices).filter(Boolean).length}
      closing={<Enquiry choices={choices} />}
    >
      <section className="opening">
        <div>
          <h1>Keep the decisions. Hand over the rest.</h1>
          <p>
            We design and build AI agents for small businesses. They take on the
            routine work, and your team makes the calls.
          </p>
          <Button color="secondary" size="large" href="#talk">
            Tell us about one routine job ↓
          </Button>
        </div>
        <WorkDrop />
      </section>
      <Accounting />
      <Ways choices={choices} mark={mark} />
      <System />
      <Projects />
      <HowWeWork steps={steps} />
      <section className="about" id="about" tabIndex={-1}>
        <figure>
          <ScrollImage
            src={ring}
            alt=""
            width="380"
            height="380"
            rotate={-200}
          />
          <figcaption>
            The purple piece is yours: the judgement calls. The rest is work we
            can take on.
          </figcaption>
        </figure>
        <div>
          <h2>You work directly with our founder.</h2>
          <p>
            Chandra, a Melbourne developer with 5+ years’ experience, is
            responsible for the work. You explain the problem to the person who
            solves it. When a job needs extra help, we bring it in and tell you
            who. We start from the result you want, such as less retyping or
            quicker replies.
          </p>
          <h3>He has done this at scale.</h3>
          <p>
            Chandra has built AI agents and systems that real customers use at
            scale, and is an expert in machine learning. He knows where these
            projects usually go wrong, so we plan for it before we build: what
            the agent can do alone, when it asks a person, and how we test it.
          </p>
        </div>
      </section>
    </Site>
  );
}
const oldHashes = [
  "#demo",
  "#next",
  "#examples",
  "#inbox",
  "#inbox-title",
  "#results",
  "#privacy",
  "#contact",
];
// Vite preview serves this entry for extensionless URLs without a trailing slash.
if (location.pathname === demo) {
  document.title = "Invoice checker";
  import("./main.jsx");
} else if (location.pathname === orderDemo) {
  document.title = "One order, two quantities · Tick and Query";
  import("./example.jsx");
} else if (
  oldHashes.includes(location.hash) ||
  ["pile", "catch"].includes(new URLSearchParams(location.search).get("view"))
) {
  location.replace(demo + location.search + location.hash);
} else {
  window.addEventListener("hashchange", () => {
    if (oldHashes.includes(location.hash))
      location.replace(demo + location.hash);
  });
  createRoot(document.getElementById("root")).render(<Home />);
}
