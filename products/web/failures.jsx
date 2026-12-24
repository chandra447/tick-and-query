import React, { useState } from "react";

const normal = {
  done: ["Read the request", "Found the matching record", "Prepared a draft"],
};
const failures = [
  {
    trigger: "The same request arrives twice",
    done: ["Read the request", "Found the matching record"],
    stop: "This looks like one it already handled",
    held: ["Prepare a second draft"],
    why: "The customer, reference and details are the same. It could be a resend, or they could want another one.",
    ask: "Is this the same request?",
    answers: [
      [
        "Yes, it’s a resend",
        "It’s filed with the first request. There is still only one draft.",
      ],
      [
        "No, it’s a new one",
        "A second draft is prepared with your answer attached. It waits for approval.",
      ],
    ],
  },
  {
    trigger: "Two records disagree",
    done: ["Read the request", "Found the matching record"],
    stop: "The request and your records don’t match",
    held: ["Choose which one is right", "Change your records"],
    why: "It could be a typing error, a real change or an attempt at fraud. The agent can’t tell which.",
    ask: "Check with the customer or supplier on contact details you already have. Has something changed?",
    answers: [
      [
        "No, nothing changed",
        "The request is rejected and your records stay as they were.",
      ],
      [
        "Yes, they confirmed it",
        "Someone on your team updates the record. The agent checks again before it prepares a draft.",
      ],
    ],
  },
  {
    trigger: "Another system stops responding",
    done: ["Read the request", "Checked the details", "Sent one draft"],
    stop: "The other system didn’t reply",
    held: ["Send it again", "Mark the work as finished"],
    why: "The draft may have been saved before the connection dropped. Sending it again could create two.",
    ask: "Look in the other system. Is the draft there?",
    answers: [
      [
        "Yes, it’s there",
        "The agent records it and doesn’t send another. It still waits for approval.",
      ],
      [
        "No, nothing there",
        "The agent sends it once more. If that fails too, it stops and asks again.",
      ],
    ],
  },
  {
    trigger: "Some information is missing",
    done: ["Read the request", "Found the matching record"],
    stop: "A detail it needs isn’t there",
    held: ["Guess the missing detail", "Carry on without it"],
    why: "Your records hold two possible answers, and the request doesn’t say which one applies.",
    ask: "Do you know the answer?",
    answers: [
      [
        "Yes, I’ll add it",
        "Your answer is saved with a note that it came from you. The draft waits for approval.",
      ],
      [
        "No, ask the customer",
        "The agent writes a question for you to check and send. The work stays on hold.",
      ],
    ],
  },
];
export function Failures() {
  const [picked, pick] = useState(null);
  const [answer, setAnswer] = useState(null);
  const failure = failures[picked];
  const run = failure ?? normal;
  function trigger(index) {
    pick(index);
    setAnswer(null);
  }
  return (
    <section className="wrong" id="wrong" tabIndex={-1}>
      <h2>What happens when the AI gets it wrong?</h2>
      <p>
        It should stop, tell you why and ask a person. Pick a problem, then
        answer as the person on duty.
      </p>
      <div className="picker">
        <div className="triggers" role="group" aria-label="Problems to try">
          {failures.map(({ trigger: label }, i) => (
            <button
              key={label}
              aria-pressed={picked === i}
              onClick={() => trigger(i)}
            >
              {label}
            </button>
          ))}
          <button aria-pressed={!failure} onClick={() => trigger(null)}>
            Nothing goes wrong
          </button>
        </div>
        <div className="run">
          <div aria-live="polite">
            <ol key={picked}>
              {run.done.map((step) => (
                <li key={step}>
                  <span>Done</span>
                  {step}
                </li>
              ))}
              <li className="halt">
                <span>{failure ? "Stopped" : "Waiting"}</span>
                {failure ? failure.stop : "Your approval, before it goes out"}
              </li>
              {failure?.held.map((step) => (
                <li className="held" key={step}>
                  <span>Not done</span>
                  {step}
                </li>
              ))}
            </ol>
            {failure && <p>{failure.why}</p>}
          </div>
          {failure && (
            <div className="question">
              <h3>{failure.ask}</h3>
              <div>
                {failure.answers.map(([label], i) => (
                  <button
                    key={label}
                    aria-pressed={answer === i}
                    onClick={() => setAnswer(i)}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <p aria-live="polite">
                {answer === null
                  ? "Nothing moves until someone answers."
                  : failure.answers[answer][1]}
              </p>
            </div>
          )}
        </div>
      </div>
      <p className="limits">
        The steps on this page are scripted to show the stops we design in. An
        agent can also miss a problem without noticing, so we test for misses
        and keep a person on approvals.
      </p>
    </section>
  );
}
