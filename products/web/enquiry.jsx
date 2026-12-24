import React, { useState } from "react";
import { Mark, contact } from "./design/index.jsx";

export function Choice({ subject, value, choose }) {
  return (
    <div className="choice" role="group" aria-label={subject}>
      {[
        ["tick", "I want this"],
        ["query", "I have a question"],
      ].map(([kind, label]) => (
        <button
          key={kind}
          className={kind}
          aria-pressed={value === kind}
          onClick={() => choose(value === kind ? undefined : kind)}
        >
          <i>
            <Mark query={kind === "query"} />
          </i>
          {label}
        </button>
      ))}
    </div>
  );
}
function draft(ticked, queried, note) {
  const list = (title, names) =>
    names.length ? [title, ...names.map((name) => `- ${name}`), ""] : [];
  const subject = [
    ticked.length && `Tick: ${ticked.join(", ")}`,
    queried.length && `Query: ${queried.join(", ")}`,
  ]
    .filter(Boolean)
    .join(". ");
  return {
    subject: subject || "One process I’d like to improve",
    body: [
      "Hi Tick and Query,",
      "",
      ...list("I want:", ticked),
      ...list("I have a question about:", queried),
      "The process:",
      note.trim() || "(what happens now, and where it goes wrong)",
      "",
    ].join("\n"),
  };
}
export function Enquiry({ choices }) {
  const [note, setNote] = useState("");
  const names = (kind) =>
    Object.keys(choices).filter((name) => choices[name] === kind);
  const { subject, body } = draft(names("tick"), names("query"), note);
  // Mail programs expect CRLF line breaks in a mailto body.
  const href = `mailto:${contact}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body.replaceAll("\n", "\r\n"))}`;
  return (
    <section className="enquiry" id="talk" tabIndex={-1}>
      <div>
        <h2>Show us one process you would like to improve.</h2>
        <p>
          We’ll help you decide what to automate, what should stay with your
          team and how to measure the difference.
        </p>
        <label htmlFor="process">
          What happens now, and where does it go wrong?
        </label>
        <textarea
          id="process"
          rows="3"
          value={note}
          onChange={(event) => setNote(event.target.value)}
        />
        <p className="aside">
          A sentence or two is enough. Please leave out real documents and
          personal details.
        </p>
      </div>
      <div className="letter">
        <dl>
          <div>
            <dt>To</dt>
            <dd>{contact}</dd>
          </div>
          <div>
            <dt>Subject</dt>
            <dd>{subject}</dd>
          </div>
        </dl>
        <pre>{body}</pre>
        <a className="send" href={href}>
          Open this in my email app ↗
        </a>
        <p className="aside">
          This page doesn’t store or send anything. You can edit the email
          before you send it.
        </p>
      </div>
    </section>
  );
}
