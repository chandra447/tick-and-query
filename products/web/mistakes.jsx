import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import { Dialog, DialogTitle } from "@mui/material";
import { Site, demo } from "./design/index.jsx";
import "./report.css";
const { tests, sheets, miss } = __AUDIT__;
const back = `${demo}#results`;
function Flags({ id }) {
  const { flags, why } = sheets[id];
  return (
    <>
      {flags.map(({ m, wrong }, i) => (
        <p key={i}>
          <b>{wrong ? "Wrong flag" : "Correct flag"} · </b>
          {m}
        </p>
      ))}
      {why && <p>{why}</p>}
    </>
  );
}
function Viewer({ id, close }) {
  const { who, no, flags } = sheets[id];
  return (
    <Dialog
      open
      onClose={close}
      transitionDuration={0}
      maxWidth="md"
      fullWidth
      aria-labelledby="scan-name"
    >
      <DialogTitle id="scan-name">
        {id} · {who} · {no}
      </DialogTitle>
      <div className="viewer">
        <button onClick={close}>Close</button>
        <Flags id={id} />
        {!flags.length && <p>Nothing wrong, nothing flagged.</p>}
        <div className="annotated">
          <img src={`/pages/${id}.jpg`} alt={`Test invoice ${id}`} />
          {flags.map(({ box, wrong }, i) => {
            if (!box) return null;
            const [x, y, w, h] = box;
            return (
              <i
                key={i}
                style={{
                  left: x * 100 + "%",
                  top: y * 100 + "%",
                  width: w * 100 + "%",
                  height: h * 100 + "%",
                  outlineColor: wrong ? "#b32400" : "#4825a8",
                }}
              />
            );
          })}
        </div>
        <a href={`/pages/${id}.jpg`}>Open original scan</a>
      </div>
    </Dialog>
  );
}
function Audit() {
  const [id, open] = useState(null);
  const scan = (key) => (
    <button key={key} onClick={() => open(key)}>
      {key}
    </button>
  );
  return (
    <Site
      name="Invoice checker"
      className="audit"
      link={{ href: back, text: "← Results" }}
    >
      <h1>Every mistake.</h1>
      <p>{miss}</p>
      <nav>
        {tests.map((t, i) => (
          <a key={i} href={`#test-${i + 1}`}>
            {t.summary.title.split(",")[0]} ↓
          </a>
        ))}
      </nav>
      {tests.map(
        ({ summary, notes, groups, alarms, extra, strips, values }, i) => (
          <section className="block" key={i} id={`test-${i + 1}`} tabIndex={-1}>
            <h2>{summary.title}</h2>
            <p>{summary.description}</p>
            {notes.map((t) => (
              <p key={t}>{t}</p>
            ))}
            <h3>{alarms.length} good invoices flagged by mistake</h3>
            {alarms.map((key) => (
              <article key={key}>
                <div>
                  {scan(key)} {sheets[key].who}
                  {strips[key].map(({ file, ...props }) => (
                    <img key={file} src={`/pages/${file}`} {...props} />
                  ))}
                </div>
                <div>
                  <Flags id={key} />
                </div>
              </article>
            ))}
            <h3>Wrong or missed values</h3>
            {values.map(({ label, reason, entries }) => (
              <article key={label}>
                <div>
                  <b>{label}</b>
                  <p>{reason}</p>
                </div>
                <div>
                  {entries.map((entry) => (
                    <div key={entry}>
                      {scan(entry.split(":")[0])}{" "}
                      {entry.slice(entry.indexOf(":") + 1)}
                    </div>
                  ))}
                </div>
              </article>
            ))}
            <h3>{extra.length} of the 24 caught also had a wrong flag</h3>
            {extra.map((key) => (
              <article key={key}>
                <div>
                  {scan(key)} {sheets[key].who}
                </div>
                <div>
                  <Flags id={key} />
                </div>
              </article>
            ))}
            <h3>All 40 invoices</h3>
            {groups.map((g) => (
              <div key={g.title}>
                <p>
                  <b>{g.title}</b> · {g.detail}
                </p>
                <div className="index">{g.ids.map(scan)}</div>
              </div>
            ))}
            <a className="evidenceLink" href={back}>
              ← Back to results
            </a>
          </section>
        ),
      )}
      {id && <Viewer id={id} close={() => open(null)} />}
    </Site>
  );
}
createRoot(document.getElementById("root")).render(<Audit />);
