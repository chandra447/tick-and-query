import React from "react";
import { createTheme, ThemeProvider } from "@mui/material/styles";
import Button from "@mui/material/Button";
import "@fontsource/noto-sans-telugu/latin-600.css";
import ring from "../../../brand/assets/ring-mark.svg?no-inline";
import ringOnDark from "../../../brand/previews/ring-mark-dark-approximate.svg?no-inline";
import { MotionRoot, ScrollImage } from "./motion.jsx";
import { PillNav } from "./pill-nav.jsx";
import "./base.css";

const companyName = "Tick and Query";
export const contact = "hello@tickandquery.com";
export const demo = "/demos/invoice-checker";
export function Digits({ value }) {
  return (
    <strong className="digits">
      {value.slice(0, 4)}
      <mark>{value[4]}</mark>
      {value.slice(5)}
    </strong>
  );
}

const theme = createTheme({
  palette: {
    primary: { main: "#3a0ca3" },
    secondary: { main: "#fff275", contrastText: "#191822" },
    text: { primary: "#191822" },
    background: { default: "#faf9f3" },
  },
  typography: {
    fontFamily: '"DM Sans Variable", sans-serif',
    button: { textTransform: "none", fontWeight: 680 },
  },
  shape: { borderRadius: 7 },
  components: {
    MuiButtonBase: { defaultProps: { disableRipple: true } },
    MuiButton: {
      defaultProps: { variant: "contained", disableElevation: true },
      styleOverrides: {
        root: { minHeight: 40, minWidth: 48, paddingInline: 12 },
      },
    },
    MuiTab: { styleOverrides: { root: { minWidth: 0, paddingInline: 10 } } },
    MuiTableCell: {
      styleOverrides: { root: { padding: "10px 6px", fontSize: 14 } },
    },
  },
});
const footerLinks = [
  [
    "Agents",
    ["How they work", "/#agents"],
    ["Ways to start", "/#start"],
    ["Connected systems", "/#system"],
  ],
  [
    "Projects",
    ["Oratio", "/#project-oratio"],
    ["WFM Automation Studio", "/#project-wfm"],
    ["One order, two quantities", "/demos/changed-order"],
    ["Invoice checker", demo],
    ["Pi Hermes Memory", "/#project-memory"],
  ],
  ["About", ["Our founder", "/#about"], ["How we work", "/#work"]],
];
function Footer({ children }) {
  const wordmark = React.useRef(null);
  return (
    <footer>
      {children}
      <div className="footerLinks">
        <div>
          <strong>
            <img src={ringOnDark} alt="" width="36" height="36" />
            {companyName}
          </strong>
          <p>Routine work gets a tick. Anything flagged waits for you.</p>
        </div>
        {footerLinks.map(([title, ...links]) => (
          <div key={title}>
            <h2>{title}</h2>
            <ul>
              {links.map(([label, href]) => (
                <li key={href}>
                  <a href={href}>{label}</a>
                </li>
              ))}
            </ul>
          </div>
        ))}
        <div>
          <h2>Contact</h2>
          <ul>
            <li>
              <a href={`mailto:${contact}`}>{contact}</a>
            </li>
            <li>Melbourne, Australia</li>
          </ul>
        </div>
      </div>
      <p className="footerEnd">
        © 2026 {companyName}. The projects here are our own demos and
        open-source work.
      </p>
      <div className="wordmark" aria-hidden="true" ref={wordmark}>
        <ScrollImage
          src={ringOnDark}
          alt=""
          target={wordmark}
          offset={["start end", "end end"]}
          x="-73.6vw"
          rotate={-1080}
        />
        <span>{companyName}</span>
      </div>
    </footer>
  );
}
export function Site({ name, link, count, closing, children, className }) {
  // Fragment targets are mounted by React after the browser parses the page.
  React.useEffect(() => {
    const target = document.getElementById(location.hash.slice(1));
    if (!target) return;
    document.fonts.ready.then(() => {
      target.focus({ preventScroll: true });
      target.scrollIntoView();
    });
  }, []);
  return (
    <ThemeProvider theme={theme}>
      <MotionRoot>
        <main
          className={className}
          style={{
            "--butter": theme.palette.secondary.main,
            "--iris": theme.palette.primary.main,
            "--ink": theme.palette.text.primary,
            "--paper": theme.palette.background.default,
          }}
        >
          <header>
            <div className="identity">
              <a href="/" aria-label="Tick and Query home">
                <strong>
                  <img src={ring} alt="" width="36" height="36" />
                  {companyName}
                </strong>
              </a>
              {name && <span>{name}</span>}
            </div>
            {link ? (
              <a href={link.href}>{link.text}</a>
            ) : (
              <PillNav count={count} />
            )}
          </header>
          {children}
          <Footer>{closing}</Footer>
        </main>
      </MotionRoot>
    </ThemeProvider>
  );
}
export function Actions({ label, onClick }) {
  return (
    <div className="actions">
      <Button color="secondary" size="large" onClick={onClick}>
        {label} <span aria-hidden="true">　↘</span>
      </Button>
      <a href={`mailto:${contact}`}>Email us ↗</a>
    </div>
  );
}
export function Mark({ query }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 32 32"
      fill="none"
      stroke="currentColor"
      strokeWidth="4"
    >
      <path
        d={
          query
            ? "M7 10C7 -1 26 -1 25 10C25 17 16 15 16 23M16 26V30"
            : "M3 16L12 25L29 6"
        }
      />
    </svg>
  );
}
