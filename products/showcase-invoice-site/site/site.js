// Movement for design A. The page is complete without this file: it only hides things to bring them back in order.
const { animate } = window.Motion, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia("(prefers-reduced-motion: reduce)"), narrow = matchMedia("(max-width:860px)");
const seen = e => e.offsetParent !== null || e.getClientRects().length > 0;
const draw = (path, at, duration, ease = "easeInOut") => [path, { strokeDashoffset: [1, 0], opacity: [0, 1, 1] },
  { at, duration, ease, opacity: { duration, times: [0, .02, 1] } }];

// ---- 1. the reveal: ring, highlighter, ticks, then the note
const opening = $("#opening");
let playing;
function pick(n) {
  if (n === BAD_LINE) return reveal();
  if (PASSED[n]) $$(`.tick[data-n="${n}"]`, opening).forEach(t => { t.classList.add("on"); t.closest("svg").classList.add("some"); });
  $$(".said", opening).forEach(s => s.textContent = `"${LINES[n]}": ` + (PASSED[n] || "Nothing here is checked.") + " Keep looking.");
}
function byLine(h) {                       // one span per printed line, so the note is written in line by line
  const words = h.textContent.split(" "), lines = [];
  h.innerHTML = words.map(w => `<i style="font-style:inherit">${w}</i>`).join(" ");
  let top;
  for (const w of h.children) { if (w.offsetTop !== top) { top = w.offsetTop; lines.push([]); } lines.at(-1).push(w.textContent); }
  h.innerHTML = lines.map(l => `<span>${l.join(" ")}</span>`).join(" ");
  return [...h.children];
}
function leadLine() {                      // one stroke from the ring to the note beside it
  $(".lead-line")?.remove();
  if (narrow.matches || !opening.classList.contains("shown")) return null;
  const box = $(".spread", opening), o = box.getBoundingClientRect(), r = $(".desk .pens .ring", opening).getBoundingClientRect(), n = $(".desk .note h2", opening).getBoundingClientRect();
  const x1 = r.right - o.left + 4, y1 = r.top - o.top + r.height * .45, x2 = n.left - o.left - 12, y2 = n.top - o.top + 26;
  box.insertAdjacentHTML("beforeend", `<svg class="lead-line" aria-hidden="true"><path pathLength="1" d="M${x1} ${y1} C${x1 + 190} ${y1 - 4} ${x2 - 230} ${y2 + 14} ${x2} ${y2}"/></svg>`);
  return $(".lead-line path");
}
function reveal() {
  if (opening.classList.contains("shown")) return;
  opening.classList.add("shown");
  const root = $(narrow.matches ? ".phone" : ".desk", opening), note = $(".note", root), title = $("h2", note), text = title.textContent;
  if (narrow.matches) $(".stack", root).scrollIntoView({ behavior: calm.matches ? "auto" : "smooth" });
  note.focus({ preventScroll: true });
  const line = leadLine();
  if (calm.matches) return;
  const start = narrow.matches ? .45 : .1, steps = [];
  const rings = $$(".pens .ring", root).filter(seen), ticks = $$(".pens .tick", root), lights = $$(".hl", root);
  rings.forEach(p => steps.push(draw(p, start, .62)));
  lights.forEach(p => steps.push([p, { scaleX: [0, 1] }, { at: start + .6, duration: .24, ease: "easeOut" }]));
  let t = start + .9;
  for (const n of Object.keys(PASSED)) { ticks.filter(p => p.dataset.n === n).forEach(p => steps.push(draw(p, t, .15, "easeOut"))); t += .075; }
  steps.push(draw($(".key path", root), t + .05, .4));
  t += .3;
  if (line) { steps.push(draw(line, t, .38)); t += .32; }
  const spans = byLine(title);
  spans.forEach(s => { steps.push([s, { clipPath: ["inset(-10% 100% -20% 0%)", "inset(-10% -3% -20% 0%)"] }, { at: t, duration: .3, ease: "linear" }]); t += .26; });
  $$("p", note).forEach(p => steps.push([p, { clipPath: ["inset(0% 100% 0% 0%)", "inset(0% 0% 0% 0%)"] }, { at: t, duration: .3, ease: "linear" }]));
  playing = animate(steps);
  const finish = () => { playing.complete(); };
  addEventListener("pointerdown", finish, { once: true });
  addEventListener("keydown", finish, { once: true });
  playing.finished.then(() => { title.textContent = text; removeEventListener("pointerdown", finish); removeEventListener("keydown", finish); });
}
opening.addEventListener("click", e => {
  const hit = e.target.closest(".hit");
  if (hit) pick(+hit.dataset.n); else if (e.target.closest(".show")) reveal();
});
addEventListener("resize", leadLine);
document.fonts.ready.then(leadLine);

// ---- 2. reading: each value lifts off its line and lands in the list
function fly(row, from, wait) {
  row.classList.add("landed");
  const v = $(".v", row), a = from.getBoundingClientRect(), b = v.getBoundingClientRect();
  if (calm.matches || a.bottom < 0 || a.top > innerHeight || b.bottom < 0 || b.top > innerHeight) return;
  const img = $("img", from.closest(".page")), i = img.getBoundingClientRect(), g = document.createElement("div"), pic = img.cloneNode();
  const left = Math.max(a.left, 0), width = Math.min(a.right, innerWidth) - left;
  g.className = "ghost";                   // placed on the page, not the window, so it scrolls away with its section
  g.style.cssText = `left:${left + scrollX}px;top:${a.top + scrollY}px;width:${width}px;height:${a.height}px`;
  pic.alt = "";
  pic.loading = "eager";
  pic.style.cssText = `width:${i.width}px;height:${i.height}px;left:${i.left - left}px;top:${i.top - a.top}px`;
  g.append(pic);
  document.body.append(g);
  const small = Math.min(1, b.width / width, 1.15 * b.height / a.height);
  animate(v, { opacity: [0, 0, 1] }, { duration: .5, times: [0, .72, 1], delay: wait });
  animate(g, { x: [0, b.left - left], y: [0, b.top - a.top], scale: [1, small], opacity: [1, 1, 0] },
    { duration: .5, delay: wait, ease: [.3, .1, .2, 1], opacity: { duration: .5, times: [0, .75, 1], delay: wait } }).finished.then(() => g.remove());
}
function read() {
  const hard = $(".hard.on");
  if (!hard) return;
  const box = hard.getBoundingClientRect();
  if (box.top > innerHeight || box.bottom < 0 && !$("tr:not(.landed)", hard)) return;
  let k = 0;
  for (const row of $$("tr:not(.landed)", hard)) {
    if (!seen(row)) continue;
    const from = lineFor(row), a = from.getBoundingClientRect(), b = row.getBoundingClientRect();
    if (a.top < innerHeight * .74 && (!narrow.matches || b.top < innerHeight * .96)) fly(row, from, Math.min(k++ * .05, .6));
  }
}
const lineFor = row => {                   // the same line may sit in two phone crops; take the first one on show
  const scope = narrow.matches ? before(row.closest(".read")) : $(".sheet", row.closest(".hard"));
  return $(`.line[data-n="${row.dataset.n}"]`, scope);
};
const before = e => { while (e && !e.matches(".crop")) e = e.previousElementSibling; return e; };
let waiting = false;
const soon = () => { if (!waiting) { waiting = true; requestAnimationFrame(() => { waiting = false; read(); }); } };
function open(id) {
  $$(".hard").forEach(h => h.classList.toggle("on", h.id === "hard-" + id));
  $$(".picker button").forEach(b => b.setAttribute("aria-pressed", b.dataset.id === id));
  $$("#hard-" + id + " tr").forEach(r => r.classList.toggle("landed", calm.matches));
  soon();
}
$$(".picker button").forEach(b => b.onclick = () => open(b.dataset.id));
open($(".picker button").dataset.id);
addEventListener("scroll", soon, { passive: true });
addEventListener("resize", soon);
const light = row => e => { const l = lineFor(row), on = e.type !== "pointerleave" && e.type !== "blur"; $$(".line.lit").forEach(x => x.classList.remove("lit")); l?.classList.toggle("lit", on); };
$$(".hard .read tr[data-n]").forEach(row => { const f = light(row), v = $(".v", row); row.onpointerenter = f; row.onpointerleave = f; v.onfocus = f; v.onblur = f; v.onclick = f; });

// ---- 3. the decision
const done = new Set();
function show(id) {
  $$(".case").forEach(c => c.classList.toggle("on", c.id === "case-" + id));
  $$(".inbox tr[data-id]").forEach(r => r.classList.toggle("on", r.dataset.id === id));
}
$$(".inbox tr[data-id]").forEach(r => r.onclick = () => { show(r.dataset.id); if (narrow.matches) $(".stage").scrollIntoView({ behavior: calm.matches ? "auto" : "smooth" }); });
show($(".inbox tr[data-id]").dataset.id);
$$(".case").forEach(c => {
  const text = $("textarea", c), row = $(`.inbox tr[data-id="${c.id.slice(5)}"]`), stamp = $(".stamp", c);
  const decide = yes => {
    const own = text.value.trim() && text.value !== c.dataset.yes;
    $(yes ? ".draft q" : ".back q", c).textContent = own ? text.value.trim() : yes ? c.dataset.yes : c.dataset.no;
    c.classList.add(yes ? "approved" : "rejected");
    row.classList.add("done");
    stamp.textContent = yes ? "APPROVED" : "REJECTED";
    const slip = $(yes ? ".draft" : ".back", c);
    slip.tabIndex = -1;
    slip.focus({ preventScroll: true });
    if (calm.matches) return;
    animate(stamp, { scale: [1.55, 1], opacity: [0, 1] }, { duration: .17, ease: "easeIn" });
    if (yes) animate(slip, narrow.matches ? { y: ["-70%", "0%"] } : { x: ["-104%", "0%"] }, { delay: .24, duration: .55, ease: [.2, .8, .2, 1] });
    else {
      animate($(".paperwork", c), { x: [0, -46, 0] }, { delay: .24, duration: .6, ease: "easeInOut" });
      animate(slip, { x: [46, 0] }, { delay: .24, duration: .4, ease: "easeOut" });
    }
  };
  $(".approve", c).onclick = () => decide(true);
  $(".reject", c).onclick = () => decide(false);
  $(".undo", c).onclick = () => { c.classList.remove("approved", "rejected"); row.classList.remove("done"); text.focus({ preventScroll: true }); };
});

// ---- 4. each test's forty invoices sort themselves, once, when their pile comes into view
function sort(pile) {
  const sheets = $$(".s", pile);
  const o = pile.getBoundingClientRect(), cols = narrow.matches ? 8 : 20, w = o.width / cols, y0 = $(".sheets", pile).getBoundingClientRect().top;
  const order = sheets.sort((a, b) => a.dataset.id.slice(1) - b.dataset.id.slice(1)), steps = [];
  const from = order.map((s, i) => { const r = s.getBoundingClientRect(); return [o.left + (i % cols) * w - r.left, y0 + Math.floor(i / cols) * w * 1.5 - r.top, .82 * w / r.width]; });
  order.forEach((s, i) => {
    s.style.transformOrigin = "0 0";
    steps.push([s, { x: [from[i][0], 0], y: [from[i][1], 0], scale: [from[i][2], 1] }, { at: .5 + i * .022, duration: .55, ease: [.3, .1, .2, 1] }]);
    steps.push(draw($("path", s), 1.05 + i * .022, .22));
  });
  const run = animate(steps);
  addEventListener("pointerdown", () => run.complete(), { once: true });
}
// Each test's details fold away behind a button. They sort the first time they are opened and seen.
$$(".more").forEach(b => {
  const fold = $("#" + b.getAttribute("aria-controls"));
  b.onclick = () => b.setAttribute("aria-expanded", fold.classList.toggle("open"));
  $(".less", fold).onclick = () => { b.click(); b.focus({ preventScroll: true }); b.closest(".test").scrollIntoView(); };
});
if (!calm.matches) $$(".sorted").forEach(pile => new IntersectionObserver((e, me) => { if (e[0].isIntersecting) { me.disconnect(); sort(pile); } }, { rootMargin: "0px 0px -45% 0px" }).observe(pile));

const viewer = $("#viewer"), STATE = { caught: "Caught. It had a planted problem.", passed: "Passed. Nothing wrong, nothing flagged.", mistake: "Flagged by mistake. Nothing was wrong with it." };
$("main").addEventListener("click", e => {
  const a = e.target.closest(".s");
  if (!a || e.metaKey || e.ctrlKey) return;
  e.preventDefault();
  const d = SHEETS[a.dataset.id], img = $("img", viewer);
  img.src = a.href;
  img.alt = `${a.dataset.id}, sample invoice from ${d.who}`;
  $("#viewer-title").textContent = `${d.who}, ${d.no}`;
  $(".v-state", viewer).textContent = `${a.dataset.id}. ${STATE[d.g]}`;
  $$(".v-page i", viewer).forEach(i => i.remove());
  $(".v-flags", viewer).replaceChildren(...d.flags.map(f => {
    const p = document.createElement("p"), b = document.createElement("b");
    b.textContent = f.wrong ? "Wrong flag" : "Right flag";
    p.append(b, f.m);
    if (f.box) { const i = document.createElement("i"), [x, y, w, h] = f.box; i.style.cssText = `left:${x * 100 - .8}%;top:${y * 100 - .4}%;width:${w * 100 + 1.6}%;height:${h * 100 + .8}%`; $(".v-page", viewer).append(i); }
    return p;
  }));
  if (d.why) { const p = document.createElement("p"); p.textContent = d.why; $(".v-flags", viewer).append(p); }
  viewer.showModal();
  viewer.scrollTop = 0;
});
$(".close", viewer).onclick = () => viewer.close();
window.siteReady = true;                   // without this the page drops back to its plain version
