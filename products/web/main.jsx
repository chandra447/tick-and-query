import React, { useEffect, useState, useRef } from "react";
import { createRoot } from "react-dom/client";
import { Site, Mark, Actions, contact, demo, Digits } from "./design/index.jsx";
import { Button, Dialog, DialogTitle, Chip, Tabs, Tab } from "@mui/material";
import "./style.css";

import "./report.css";
const { pile, practice, bsb, copy, summaries } = __SAMPLES__;
const invoice = practice.Q05;
const queried = (b) => b.findings.length > 0;
const supplier = (b) => b.fields.supplier_name.replace(" Pty Ltd", "");
const amount = (b) => "$" + b.fields.total.replace("$", "");
const motion = matchMedia("(prefers-reduced-motion: reduce)");
const stages = [
  "Opening invoice",
  "Reading invoice number",
  "Reading order",
  "Reading total",
  "Checking bank details",
  "BSB mismatch",
];
function usePlayback(batch, autoplay = true) {
  const [step, set] = useState(motion.matches || !autoplay ? 5 : 0);
  const [paused, pause] = useState(motion.matches);
  const [reduced, reduce] = useState(motion.matches);
  function finish() {
    pause(true);
    set(5);
  }
  function replay() {
    if (motion.matches) return finish();
    pause(false);
    set(0);
  }
  useEffect(() => {
    function preferenceChanged() {
      reduce(motion.matches);
      if (motion.matches) finish();
    }
    motion.addEventListener("change", preferenceChanged);
    return () => motion.removeEventListener("change", preferenceChanged);
  }, []);
  useEffect(() => {
    if (paused || reduced || (batch && step === 5)) return;
    const duration = batch
      ? [560, 560, 560, 560, 800]
      : [1800, 2000, 2000, 2000, 2500, 8000];
    const timer = setTimeout(
      () => set((step + 1) % stages.length),
      duration[step],
    );
    return () => clearTimeout(timer);
  }, [step, paused, reduced, batch]);
  return { step, finish, replay, paused, pause, reduced };
}
const rows = [
  ["Invoice", "invoice_number", 24, 25],
  ["Order", "po_number", 32, 15],
  ["Total", "total", 56, 84],
  ["BSB", "bsb", 66, 15],
];
function Catch({ step, finish, open, paused }) {
  const animation = useRef(null);
  const record = useRef(null),
    paper = useRef(null);
  useEffect(() => {
    if (step < 1 || step > 4 || motion.matches) return;
    const target = record.current.children[step - 1].lastElementChild;
    const [, , y, x] = rows[step - 1],
      src = paper.current.getBoundingClientRect(),
      dst = target.getBoundingClientRect();
    const dx = src.left + (src.width * x) / 100 - dst.left - dst.width / 2,
      dy = src.top + (src.height * y) / 100 - dst.top - dst.height / 2;
    const flight = target.animate(
      [
        {
          transform: `translate(${dx}px,${dy}px)`,
          background: "#fff275",
          color: "#19152a",
        },
        { transform: "translate(0,0)" },
      ],
      { duration: 950, easing: "cubic-bezier(.2,.65,.25,1)" },
    );
    animation.current = flight;
    return () => {
      flight.cancel();
      animation.current = null;
    };
  }, [step]);
  useEffect(() => {
    const flight = animation.current;
    if (!flight || flight.playState === "finished") return;
    if (paused) flight.pause();
    else flight.play();
  }, [paused]);
  return (
    <div className="catchBody">
      <button
        className="paper"
        onClick={() => open(invoice)}
        aria-label="Open the original invoice"
      >
        <img
          ref={paper}
          src="/pages/Q05.jpg"
          alt="Plinthworth Concrete invoice PC2300"
        />
        <span>View original ↗</span>
      </button>
      <div className="record">
        <h3>Invoice record</h3>
        <p>{supplier(invoice)}</p>
        <dl ref={record}>
          {rows.map(([label, key], i) => (
            <div key={key}>
              <dt>{label}</dt>
              <dd>{step > i ? invoice.fields[key] : "—"}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="stop">
        <small>
          {step === 0
            ? "Demo invoice"
            : step < 4
              ? `Invoice · Line ${[5, 8, 14][step - 1]}`
              : "Bank details · Line 16"}
        </small>
        <h2>{stages[step]}</h2>
        {step < 5 && (
          <div className="reading">
            <strong>
              {step === 0
                ? supplier(invoice)
                : invoice.fields[rows[step - 1][1]]}
            </strong>
            <p>
              {
                [
                  "Watch the invoice record fill in.",
                  "This is the supplier’s invoice number.",
                  "This is the purchase order on the invoice.",
                  "This total includes $301.00 GST.",
                  "Does this match the BSB on your supplier list?",
                ][step]
              }
            </p>
          </div>
        )}
        <div
          className="comparison"
          style={{ visibility: step === 5 ? "visible" : "hidden" }}
        >
          <p>On the invoice</p>
          <Digits value={invoice.fields.bsb} />
          <p>On your supplier list</p>
          <Digits value={bsb} />
          <p>Phone the supplier on a number you already have.</p>
        </div>
        <Button
          onFocus={() => {
            if (step === 5) finish();
          }}
          onClick={step === 5 ? () => open(invoice) : finish}
        >
          {step === 5 ? "Review invoice" : "Show result"}
        </Button>
      </div>
    </div>
  );
}
function ReviewPile({ select, decisions }) {
  const { step, finish, replay, reduced } = usePlayback(true, false);
  function open(bill) {
    finish();
    select(bill);
  }
  return (
    <section className="batch" id="inbox" aria-labelledby="inbox-title">
      <h2 id="inbox-title">Which invoices need your call?</h2>
      <p>
        The software never approves a bill and never pays one. Pick an invoice
        and decide whether to approve it.
      </p>
      <div className="batchWindow">
        <div className="bar">
          <b>Review inbox</b>
          {!reduced && (
            <button onClick={step === 5 ? replay : finish}>
              {step === 5 ? "Watch the sort" : "Skip to result"}
            </button>
          )}
        </div>
        <Pile
          key={step === 0 ? "start" : "active"}
          {...{ step, finish, open, decisions }}
        />
      </div>
      <p>{copy.training}</p>
      <details>
        <summary>Try four decisions yourself</summary>
        <p>
          Of the 18 demo invoices, 12 had something to sort out. Here are four
          of them. The rest still need a yes from a person.
        </p>
        {["P06", "Q05", "P08", "P03"].map((id) => (
          <button
            className="practice"
            key={id}
            onClick={() => open(practice[id])}
          >
            <b>{supplier(practice[id])}</b>
            <span>{practice[id].need}</span>
            <span>{decisions[id] || "Review ↗"}</span>
          </button>
        ))}
      </details>
    </section>
  );
}
function Pile({ step, finish, open, decisions }) {
  const [filter, change] = useState("Queries");
  const done = step === 5;
  const visible = pile.filter((b) =>
    filter === "Queries" ? queried(b) : !queried(b),
  );
  return (
    <div className="pileBody">
      <div>
        <h3 aria-live="polite">
          {!done
            ? "Sorting 40 invoices"
            : filter === "Queries"
              ? "29 need a look."
              : "11 with no flag."}
        </h3>
        <p>Third blind test · 40 purpose-built test invoices</p>
        <Tabs
          aria-label="Invoice groups"
          value={filter}
          onChange={(_, v) => {
            finish();
            change(v);
          }}
        >
          {["Queries", "No flag"].map((v, i) => (
            <Tab key={v} value={v} label={`${v} (${i ? 11 : 29})`} />
          ))}
        </Tabs>
        <p>
          {filter === "Queries"
            ? "It caught all 24 planted problems and flagged 5 of 16 good invoices by mistake. The target was 3 or fewer."
            : "No problem found by these checks. A person still decides."}
        </p>
        {done ? (
          <b>Pick an invoice to review ↗</b>
        ) : (
          <Button children="Finish sorting" onClick={finish} />
        )}
      </div>
      <div className="sheets">
        {(done ? visible : pile).map((b) => {
          const sorted = done || pile.indexOf(b) < step * 10;
          return (
            <button
              key={b.id}
              disabled={!done && sorted && !queried(b)}
              className={
                sorted && !queried(b) ? (done ? "clear" : "leaving") : ""
              }
              aria-label={`Open ${b.id}, ${supplier(b)}, ${decisions[b.id] || (queried(b) ? "query" : "no flag")}`}
              onClick={() => open(b)}
            >
              <img loading="lazy" alt="" src={`/pages/${b.id}-thumb.jpg`} />
              <span>{b.id}</span>
              {sorted &&
                (decisions[b.id] ? (
                  <small>{decisions[b.id]}</small>
                ) : (
                  <Mark query={queried(b)} />
                ))}
            </button>
          );
        })}
      </div>
    </div>
  );
}
function Review({ bill, close, decide }) {
  const [zoom, setZoom] = useState(false);
  const [note, setNote] = useState("");
  return (
    <Dialog
      open
      onClose={close}
      fullWidth
      maxWidth="md"
      aria-labelledby="bill-title"
      transitionDuration={motion.matches ? 0 : 160}
    >
      <DialogTitle id="bill-title">
        {bill.id} · {supplier(bill)}
        <button aria-label="Close" onClick={close}>
          ×
        </button>
      </DialogTitle>
      <div className="review">
        <div>
          <b>
            {bill.fields.invoice_number} · {amount(bill)}
          </b>
          {bill.findings.map((f, i) => (
            <div key={i}>
              <p>{f.message}</p>
              {f.line && (
                <blockquote>
                  Line {f.line} · {f.source_text}
                </blockquote>
              )}
            </div>
          ))}
          {!queried(bill) && <p>No problem found by these checks.</p>}
          {bill.falseAlarm && <Chip label="False alarm in the test" />}
          {bill === invoice && (
            <details>
              <summary>What the builder has on file</summary>
              <dl>
                {copy.supplierRecord.map(([key, value]) => (
                  <div key={key}>
                    <dt>{key}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
            </details>
          )}
          {bill.readings && (
            <details>
              <summary>What it read</summary>
              <dl>
                {bill.readings.map(([key, value, line]) => (
                  <div key={key}>
                    <dt>
                      {key} · {line}
                    </dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
            </details>
          )}
          {bill.need && (
            <label className="answer">
              What it needs from you · {bill.need}
              <small> What you type stays on this page.</small>
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Type your answer"
              />
            </label>
          )}
          <p>
            Demo only. Your decision clears when you reload. Nothing is paid.
          </p>
          <p>Tap the invoice to enlarge it.</p>
          <div className="actions">
            {["Approve", "Reject"].map((label, i) => (
              <Button
                key={label}
                children={label}
                onClick={() =>
                  decide(
                    i ? "Rejected" : "Approved",
                    note.trim() || bill.reasons?.[i],
                  )
                }
              />
            ))}
          </div>
        </div>
        <div className="scan">
          <button
            aria-label={zoom ? "Fit invoice" : "Enlarge invoice"}
            onClick={() => setZoom(!zoom)}
          >
            <img
              style={{ width: zoom ? 900 : "100%" }}
              src={`/pages/${bill.id}.jpg`}
              alt={`Invoice ${bill.fields.invoice_number}`}
            />
          </button>
        </div>
      </div>
    </Dialog>
  );
}
function Difficult({ open }) {
  const [id, choose] = useState("P08");
  const bill = practice[id];
  return (
    <section className="block difficult" id="examples">
      <div>
        <small>Difficult invoices</small>
        <h2>Crooked, stained and over the order.</h2>
        <div className="choices">
          {["P08", "P03", "Q04", "Q06"].map((key) => (
            <button
              key={key}
              aria-pressed={id === key}
              onClick={() => choose(key)}
            >
              {practice[key].title}
              <span aria-hidden="true">→</span>
            </button>
          ))}
        </div>
      </div>
      <div className="example">
        <button
          className="photo"
          onClick={() => open(bill)}
          aria-label={`Enlarge ${bill.id}`}
        >
          <img loading="lazy" src={`/pages/${id}.jpg`} alt={bill.caption} />
        </button>
        <div aria-live="polite">
          <h3>{bill.caption}</h3>
          {bill.explanation.map((t) => (
            <p key={t}>{t}</p>
          ))}
          <Button onClick={() => open(bill)}>
            Review {bill.fields.invoice_number}
          </Button>
        </div>
      </div>
    </section>
  );
}
function Results() {
  return (
    <section className="block results" id="results" tabIndex={-1}>
      <small>Three blind tests</small>
      <h2>24 of 24 problems caught, three times.</h2>
      <p>{copy.accuracy[0]}</p>
      <p className="target">{copy.accuracy[1]}</p>
      <table>
        <thead>
          <tr>
            <th scope="col">Result</th>
            {summaries.map((s, i) => (
              <th scope="col" key={i}>
                <a href={`${demo}/mistakes.html#test-${i + 1}`}>
                  {s.title.split(",")[0]} ↗
                </a>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {[
            "Planted problems caught",
            "Good invoices flagged by mistake",
            "Values read correctly",
          ].map((row, j) => (
            <tr key={row}>
              <th scope="row">{row}</th>
              {summaries.map((s, i) => (
                <td key={i}>
                  <b>{s.counts[j]}</b>
                  <span>{s.ranges[j]}</span>
                </td>
              ))}
            </tr>
          ))}
          <tr>
            <th scope="row">Caught invoices with a wrong flag too</th>
            {summaries.map((s) => (
              <td key={s.title}>
                <b>{s.extra} of 24</b>
              </td>
            ))}
          </tr>
        </tbody>
      </table>
      <p>{copy.accuracy[3]}</p>
      <p>{copy.accuracy[2]}</p>
      <p>{copy.miss}</p>
      <a className="evidenceLink" href={`${demo}/mistakes.html`}>
        See every mistake and all 120 invoices ↗
      </a>
      <details>
        <summary>How we tested it</summary>
        {copy.testing.map((t) => (
          <p key={t}>{t}</p>
        ))}
      </details>
    </section>
  );
}
function About() {
  return (
    <>
      <section className="block split" id="privacy">
        <div>
          <small>Your data</small>
          <h2>You choose where your invoices go.</h2>
          <p>{copy.privacy[0]}</p>
        </div>
        <div>
          {copy.privacy.slice(1).map((t) => (
            <p key={t}>{t}</p>
          ))}
        </div>
      </section>
      <section className="block split contact" id="contact">
        <div>
          <small>Who built it</small>
          <h2>What are you still typing in by hand?</h2>
          <p>
            {copy.who[0].replace("Every mistake is on this page.", "")}
            <a href={`${demo}/mistakes.html`}>See every mistake.</a>
          </p>
          <p>{copy.who[3]}</p>
          <details>
            <summary>Technical details</summary>
            <p>{copy.who[1]}</p>
            <p>{copy.who[2]}</p>
          </details>
        </div>
        <div>
          <p>{copy.offer[0]}</p>
          <p>{copy.offer[1]}</p>
          <h3>
            We'll test it on your documents and show you every mistake the test
            finds.
          </h3>
          {copy.offer.slice(2).map((t) => (
            <p key={t}>{t}</p>
          ))}
          <a className="email" href={`mailto:${contact}`}>
            {contact} ↗
          </a>
        </div>
      </section>
    </>
  );
}
function Decision({ decision }) {
  const { bill, result, reason } = decision,
    f = bill.fields;
  return (
    <div className="outcome" role="status" tabIndex={-1}>
      <strong>
        {bill.id} · {result}
      </strong>
      {reason && <p>Note · {reason}</p>}
      {bill.lines &&
        (result === "Approved" ? (
          <details>
            <summary>Draft bill · {f.invoice_number}</summary>
            <p>
              {f.supplier_name} · {f.invoice_date} · Due {f.due_date}
            </p>
            <p>
              {f.po_number || "Order not stated on the invoice"} ·{" "}
              {f.job_number}
            </p>
            {bill.lines.map((l, i) => (
              <p key={i}>
                {l.description} · {l.quantity} × {l.unit_price} = {l.amount}
              </p>
            ))}
            <p>
              Subtotal {f.subtotal} · GST {f.gst} · Total {amount(bill)}
            </p>
            <p>
              Bank details are left out on purpose. Nothing has been sent or
              paid.
            </p>
          </details>
        ) : (
          <p>
            Someone on your team contacts the supplier. The software doesn't.
          </p>
        ))}
    </div>
  );
}
function App() {
  const { step, finish, replay, paused, pause, reduced } = usePlayback(false);
  const [review, select] = useState(null),
    [decisions, save] = useState({}),
    [last, show] = useState(null);
  useEffect(() => {
    if (last) document.querySelector(".outcome").focus();
  }, [last]);
  const open = (bill, origin = "hero") => {
    finish();
    select({ bill, origin });
  };
  return (
    <Site
      className="catch"
      name="Invoice checker"
      link={{ href: "#inbox", text: "Review inbox" }}
    >
      <section className="hero">
        <div className="intro">
          <h1>Does the BSB match your supplier records?</h1>
          <div>
            <p>
              We build software that reads supplier invoices and checks each one
              against your orders and your supplier list.
            </p>
            <Actions
              label="Try the demo"
              onClick={() => {
                const demo = document.getElementById("demo");
                demo.focus();
                demo.scrollIntoView({ block: "start" });
                if (reduced) open(invoice);
                else replay();
              }}
            />
            <a className="privacyLink" href="#privacy">
              Please don't send any documents yet. You choose where your
              invoices go.
            </a>
          </div>
        </div>
        <div id="demo" tabIndex={-1} role="region" aria-label="Invoice demo">
          <div className="bar">
            <b>Demo invoice / PC2300</b>
            <span>Saved results</span>
            {reduced ? (
              <button onClick={() => open(invoice)}>Open invoice</button>
            ) : (
              <button onClick={() => pause(!paused)}>
                {paused ? "Resume" : "Pause"}
              </button>
            )}
          </div>
          <Catch {...{ step, finish, open, paused }} />
        </div>
        <div className="caption">
          <span role="status">
            {decisions.Q05
              ? `PC2300 · ${decisions.Q05}`
              : "Shown with test data."}
          </span>{" "}
          Nothing is paid.
        </div>
        {last?.origin === "hero" && <Decision decision={last} />}
      </section>
      <section id="next">
        <div>
          <small>How it works</small>
          <h2>One digit differs.</h2>
          <p>$3,311 could go to the wrong account.</p>
          <p>
            This demo isn't connected to email, accounting software or a bank
            yet.
          </p>
        </div>
        <div className="steps">
          {[
            ["Read", "10 m³ of concrete at $301.00"],
            ["Check", "PO-7014 has 18 m³ on order."],
            ["Ask", "The BSB is not the one on your list."],
          ].map(([label, t], i) => (
            <button key={label} onClick={() => open(invoice)}>
              <b>
                0{i + 1}　{label}
              </b>
              {t}
              <span>↗</span>
            </button>
          ))}
        </div>
      </section>
      <Difficult open={(bill) => open(bill, "examples")} />
      {last?.origin === "examples" && <Decision decision={last} />}
      <ReviewPile
        select={(bill) => select({ bill, origin: "inbox" })}
        decisions={decisions}
      />
      {last?.origin === "inbox" && <Decision decision={last} />}
      <Results />
      <About />
      {review && (
        <Review
          bill={review.bill}
          close={() => select(null)}
          decide={(result, reason) => {
            save({ ...decisions, [review.bill.id]: result });
            show({ ...review, result, reason });
            select(null);
          }}
        />
      )}
    </Site>
  );
}
createRoot(document.getElementById("root")).render(<App />);
