import { readFileSync, copyFileSync, mkdirSync } from "node:fs";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
import { defineConfig } from "vite";
import { parseHTML } from "linkedom";

// Read the reviewed copy as data. Nothing from the old site's scripts executes.
const source = "../showcase-invoice-site/site";
const html = readFileSync(`${source}/index.html`, "utf8");
const { document } = parseHTML(html);
const all = (selector, parent = document) =>
  Array.from(parent.querySelectorAll(selector));
const texts = (selector, parent) =>
  all(selector, parent).map((node) => node.textContent.trim());
const text = (selector, parent = document) =>
  parent.querySelector(selector).textContent.trim();
const sheets = JSON.parse(html.split("SHEETS=")[1].split(";</script>")[0]);
const desk = "../showcase-invoice-desk";
const runs = "../../operations/tests/T-0031";
const data = (dir, file) =>
  JSON.parse(readFileSync(`${dir}/${file}.json`, "utf8"));
function bills(dir, hash) {
  const raw = readFileSync(dir + "/results.json");
  assert.equal(createHash("sha256").update(raw).digest("hex"), hash);
  assert.equal(readFileSync(dir + "/SEAL.txt", "utf8").trim(), hash);
  return JSON.parse(raw).bills;
}
mkdirSync("public/pages/lines", { recursive: true });
function scan(dir, id) {
  copyFileSync(`${dir}/pages/${id}/page-1.jpg`, `public/pages/${id}.jpg`);
}
function sample(id, b) {
  return {
    id,
    fields: Object.fromEntries(
      Object.entries(b.reading.fields).map(([k, f]) => [k, f.value]),
    ),
    findings: b.findings,
  };
}
const practice = {};
for (const [dir, hash, ids] of [
  [
    desk + "/runs/practice-qwen-1",
    "702a6e15092871f57c54b0349ce867a07e0f38f8ba05530e7e89eaf61fb2efdb",
    ["P03", "P06", "P08"],
  ],
  [
    desk + "/runs/practice2-qwen-1",
    "63e28e735d0f35cc11740b167aedeab6d4b7cfafa8b60a8b1188549bd930fa86",
    ["Q05", "Q04", "Q06"],
  ],
]) {
  const set = bills(dir, hash);
  for (const id of ids) {
    scan(dir, id);
    const b = set[id],
      item = sample(id, b),
      panel = document.querySelector(`#hard-${id} .desk`);
    if (panel) {
      item.title = text(`.picker [data-id=${id}]`);
      item.caption = text("h3", panel);
      item.explanation = texts(".finding h4,.finding p", panel);
      item.readings = all(".read tr", panel).map((tr) => texts("th,td", tr));
    }
    const row = document.querySelector(`.inbox tr[data-id=${id}]`);
    if (row) {
      item.need = row.lastElementChild.textContent;
      item.lines = b.reading.lines.map((line) =>
        Object.fromEntries(Object.entries(line).map(([k, f]) => [k, f.value])),
      );
      const example = document.querySelector(`#case-${id}`);
      item.reasons = [example.dataset.yes, example.dataset.no];
    }
    practice[id] = item;
  }
}
const invoice = practice.Q05;
const bsb = readFileSync(desk + "/data/lists/suppliers.csv", "utf8")
  .split("\n")
  .find((row) => row.includes(invoice.fields.supplier_name))
  .split(",")[3];
assert.equal(bsb, "000-122");
assert.equal(invoice.fields.bsb, "000-822");
const pile = [];
const tests = [
  [
    desk + "/runs/blind-qwen-1",
    "238468d7ab5019fc570bc685f5908aa4b80a8278785189e8e11ab5c7f79d9103",
    "7ad4e3f6c70bb2ef9bf730277604965df066bfd22a3782237d6381c2a9b15636",
  ],
  [
    runs + "/blind-run-2/runs/blind-qwen-2",
    "9dcf7f06e96adc7d77f40b96497da79947ebf3eae0e701d141108ba6a2ab3f46",
    "8eaa3964cc5eacf0dc4b763277f4c42fe9f3a8c2bb7d59ce6e7a3ec32107a43b",
  ],
  [
    runs + "/blind-run-3/runs/blind-qwen-3",
    "83024c3650318785cee50f45db2e8fddba2366ac1a32fa5db2b754adc5e78d16",
    "ba7d9a1a50a7b6e17de6e442a7891cc9ae50619eedf78e68633607a098e3a21a",
  ],
].map(([dir, hash, key], index) => {
  const set = bills(dir, hash),
    score = data(dir, "score"),
    root = document.querySelector(`#test-${index + 1}`);
  assert.equal(score.key_sha256, key);
  const ids = Object.keys(set).sort(
    (a, b) => Number(a.slice(1)) - Number(b.slice(1)),
  );
  const alarms = score.false_alarms
    .map((f) => f.invoice_id)
    .sort((a, b) => Number(a.slice(1)) - Number(b.slice(1)));
  const extra = ids.filter(
    (id) => sheets[id].g === "caught" && sheets[id].flags.some((f) => f.wrong),
  );
  assert.deepEqual(
    ids.filter((id) => sheets[id].g === "mistake"),
    alarms,
  );
  const errors = score.field_errors;
  const correct = score.fields.right,
    total = correct + errors.length;
  assert.deepEqual(
    [
      ids.length,
      score.planted,
      score.caught,
      score.clean,
      score.misses.length,
      alarms.length,
      extra.length,
      correct,
      total,
    ],
    [
      40,
      24,
      24,
      16,
      0,
      [8, 8, 5][index],
      [10, 6, 3][index],
      [695, 685, 686][index],
      [711, 711, 687][index],
    ],
  );
  const strips = {};
  for (const li of all(".wrongs li", root)) {
    const id = text(".who b", li);
    strips[id] = all("img", li).map((img) => {
      const file = img.getAttribute("src").slice(4);
      copyFileSync(`${source}/img/${file}`, `public/pages/${file}`);
      return {
        file,
        alt: img.alt,
        width: img.getAttribute("width"),
        height: img.getAttribute("height"),
      };
    });
  }
  const values = all(".values tr", root).map((tr) => ({
    label: tr.children[0].textContent,
    reason: tr.children[1].textContent,
    entries: texts("span", tr),
  }));
  for (const error of errors)
    assert(
      values.some((v) =>
        v.entries.some(
          (s) =>
            s.startsWith(error.invoice_id + ":") && s.includes(error.printed),
        ),
      ),
    );
  for (const id of ids) {
    scan(dir, id);
    assert.deepEqual(
      sheets[id].flags.map((f) => f.m),
      set[id].findings.map((f) => f.message),
    );
    if (index === 2) {
      copyFileSync(
        `${source}/img/small/${id}.jpg`,
        `public/pages/${id}-thumb.jpg`,
      );
      pile.push({ ...sample(id, set[id]), falseAlarm: alarms.includes(id) });
    }
  }
  const cells = all(".results tr")
    .slice(1)
    .map((row) => row.children[index + 1]);
  const counts = [
    `${score.caught} of ${score.planted}`,
    `${alarms.length} of ${score.clean}`,
    `${correct} of ${total}`,
  ];
  assert.deepEqual(
    cells.map((c) => text("b", c)),
    counts,
  );
  const summary = {
    title: text(".told h3", root),
    counts,
    ranges: cells.map((c) => c.lastChild.textContent.trim()),
    extra: extra.length,
    description: text(".told p", root),
  };
  return {
    summary,
    ids,
    alarms,
    extra,
    values,
    strips,
    notes: texts(".told-more p", root),
    groups: all(".group", root).map((el) => ({
      title: text("h4", el),
      detail: text("p", el),
      ids: all(".s", el).map((a) => a.dataset.id),
    })),
  };
});
const copy = {
  supplierRecord: all("tr", document.querySelector("#opening .file")).map(
    (row) => texts("th,td", row),
  ),
  privacy: texts("#privacy p"),
  offer: texts("#documents p:not(.contact)"),
  who: texts("#who p:not(.small)"),
  testing: texts("#testing h2,#testing p,#testing h3"),
  accuracy: texts("#accuracy .head p,#accuracy .real,#accuracy .ranges"),
  training: text(".train"),
  miss: text(".nomiss"),
};
// The reviewed source says "I". The company site says "we".
const voice = [
  [
    "I'm Chandra, a developer in Melbourne with 5+ years' experience. I built this, and tested it",
    "Our founder Chandra, a developer in Melbourne with 5+ years' experience, built this and tested it",
  ],
  ["Before you send me one", "Before you send us one"],
  ["which I haven't tested", "which we haven't tested"],
  ["I'd set the AI service", "We'd set the AI service"],
  ["I'd test that model", "We'd test that model"],
  ["so I'd test it", "so we'd test it"],
  ["I haven't set up", "We haven't set up"],
  ["I could do the same", "We could do the same"],
  ["I haven't built any", "We haven't built any"],
  ["documents I have tested", "documents we have tested"],
  ["Tell me what you handle", "Tell us what you handle"],
  ["I'll tell you not to", "we'll tell you not to"],
  ["This is how I test it", "This is how we test it"],
  ["You and I agree what matters", "Together we agree what matters"],
  [
    "If I kept testing until I liked the number",
    "If we kept testing until we liked the number",
  ],
  ["I ran three tests", "We ran three tests"],
  ["120 made-up invoices", "120 purpose-built test invoices"],
  ["40 made-up invoices", "40 purpose-built test invoices"],
  ["This demo used made-up invoices", "This demo used test invoices"],
  ["saved output from made-up invoices", "saved output from our test invoices"],
  ["I train the people", "We train the people"],
];
let spoken = JSON.stringify(copy);
for (const [from, to] of voice) {
  assert(spoken.includes(from), from);
  spoken = spoken.replaceAll(from, to);
}
assert.doesNotMatch(spoken, /\b(I|me|my|mine|myself|made-up)\b/i);
// Preview cards need full addresses that already work. SITE_URL is a GitHub
// Actions variable; local builds use the address below.
const origin = new URL(
  process.env.SITE_URL || "https://tick-and-query.tickandquery.workers.dev",
).origin;
// Apps cache the image by address, so a new image gets a new one.
const cardVersion = createHash("sha256")
  .update(readFileSync("public/share.jpg"))
  .digest("hex")
  .slice(0, 8);
const shareCard = {
  name: "share-card",
  transformIndexHtml(page, { path }) {
    const head = parseHTML(page).document;
    const description = head.querySelector("meta[name=description]")?.content;
    if (!description) return;
    const property = (key, content) => ({
      tag: "meta",
      attrs: { property: key, content },
      injectTo: "head",
    });
    const url = origin + path.replace(/index\.html$/, "");
    return [
      { tag: "link", attrs: { rel: "canonical", href: url }, injectTo: "head" },
      property("og:type", "website"),
      property("og:site_name", "Tick and Query"),
      property("og:locale", "en_AU"),
      property("og:url", url),
      property("og:title", head.querySelector("title").textContent),
      property("og:description", description),
      property("og:image", `${origin}/share.jpg?v=${cardVersion}`),
      property("og:image:type", "image/jpeg"),
      property("og:image:width", "1200"),
      property("og:image:height", "630"),
      property(
        "og:image:alt",
        "Tick and Query. Keep the decisions. Hand over the rest.",
      ),
      {
        tag: "meta",
        attrs: { name: "twitter:card", content: "summary_large_image" },
        injectTo: "head",
      },
    ];
  },
};
export default defineConfig({
  plugins: [shareCard],
  build: {
    rolldownOptions: {
      input: [
        "index.html",
        "mistakes.html",
        "demos/changed-order/index.html",
        "demos/invoice-checker/index.html",
        "demos/invoice-checker/mistakes.html",
      ],
    },
  },
  define: {
    __THIRD_TEST__: JSON.stringify(tests[2].summary.counts),
    __SAMPLES__: JSON.stringify({
      pile,
      practice,
      bsb,
      copy: JSON.parse(spoken),
      summaries: tests.map((t) => t.summary),
    }),
    __AUDIT__: JSON.stringify({ tests, sheets, miss: copy.miss }),
  },
});
