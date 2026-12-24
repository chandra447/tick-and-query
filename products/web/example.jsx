import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import Button from "@mui/material/Button";
import { Site, contact } from "./design/index.jsx";
import { Failures } from "./failures.jsx";
import "./home.css";
import "./example.css";

function Order() {
  const [confirmed, setConfirmed] = useState(false);
  return (
    <section className="workflow" aria-label="Order 1042">
      <div className="switcher">
        <strong>Order 1042</strong>
        <div>
          {[false, true].map((value) => (
            <button
              key={String(value)}
              aria-pressed={confirmed === value}
              onClick={() => setConfirmed(value)}
            >
              {value ? "After someone answers" : "When the emails arrive"}
            </button>
          ))}
        </div>
      </div>
      <ol>
        <li>
          <small>09:12 · First email</small>
          <h2>“Send 6 bins.”</h2>
          <p>The customer and delivery address match the order.</p>
        </li>
        <li>
          <small>09:19 · Second email</small>
          <h2>“Make that 4.”</h2>
          <p>
            Same order number. It could be a correction or another delivery.
          </p>
        </li>
        <li aria-live="polite">
          <small>{confirmed ? "09:31 · Answered" : "09:19 · On hold"}</small>
          <h2>{confirmed ? "One draft for 4" : "Ask the sales desk"}</h2>
          <p>
            {confirmed
              ? "The sales desk phoned the customer and confirmed 4. The draft waits for the sales manager to approve it, and the record keeps both names."
              : "Both emails go to the person who checks changes. No second order, invoice or delivery is created."}
          </p>
        </li>
      </ol>
    </section>
  );
}
function System({ name, value, access }) {
  return (
    <li>
      <strong>{name}</strong>
      <span>{value}</span>
      <em>{access}</em>
    </li>
  );
}
function Example() {
  return (
    <Site className="home example" name="Reliability demo">
      <div className="exampleIntro">
        <h1>One order came in twice. Which quantity is right?</h1>
        <p>
          A reliable agent doesn’t guess. When details conflict, it stops, asks
          the right person and keeps a record. Follow order 1042 to see how we
          design for that.
        </p>
      </div>
      <Order />
      <section className="access">
        <h2>We design it to get only the access it needs.</h2>
        <div className="wiring">
          <ul aria-label="Where the agent reads">
            <System
              name="Email"
              value="New orders and changes"
              access="Can read"
            />
            <System
              name="Database"
              value="Customers, orders and stock"
              access="Can read"
            />
          </ul>
          <div className="agent">
            <strong>The agent</strong>
            <p>Reads each email, finds the order and compares the details.</p>
            <p>
              <b>A person decides</b> when the details disagree, and approves
              what goes out.
            </p>
          </div>
          <ul aria-label="Where the agent writes">
            <System
              name="Xero or QuickBooks"
              value="Draft invoices"
              access="Designed to create drafts only"
            />
            <System
              name="Delivery API"
              value="Bookings"
              access="Designed to wait for approval"
            />
          </ul>
        </div>
      </section>
      <Failures />
      <section className="enquiry">
        <h2>Which of your jobs goes wrong like this?</h2>
        <div>
          <p>
            A few sentences are enough. Please leave out real documents and
            personal details.
          </p>
          <Button href={`mailto:${contact}`}>Email us ↗</Button>
        </div>
      </section>
    </Site>
  );
}
createRoot(document.getElementById("root")).render(<Example />);
