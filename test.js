const fs = require("fs"),
  assert = require("node:assert/strict"),
  { JSDOM } = require("jsdom");
assert.equal(
  fs.readFileSync("dist/assets/logo.svg", "utf8").match(/fill="#251f19"/g)
    .length,
  4,
);
const typography = require("./src/typography");
assert.equal(typography("На площадке и в зале"), "На\u00a0площадке и\u00a0в\u00a0зале");
assert.equal(typography("Сад под стеклом"), "Сад под\u00a0стеклом");
assert.equal(typography("Проекты, команда"), "Проекты, команда");
const pages = fs.readdirSync("dist").filter((x) => x.endsWith(".html"));
assert.equal(pages.length, 21);
let counts = { images: 0, forms: 0, links: 0 };
for (const page of pages) {
  const { window: w } = new JSDOM(fs.readFileSync("dist/" + page, "utf8"), {
    runScripts: "outside-only",
    url: "https://example.org/" + page,
  });
  const doc = w.document;
  assert.equal(doc.querySelectorAll("h1").length, 1, page);
  if (page === "index.html") {
    assert.equal(doc.querySelectorAll(".reviews figure blockquote").length, 3);
    assert.equal(doc.querySelectorAll(".stages details").length, 4);
  }
  if (page === "catalog.html") {
    const rows = doc.querySelectorAll(".catalog-row");
    assert.equal(rows.length, 4);
    for (const row of rows) assert.equal(row.querySelectorAll("a").length, 3);
  }
  if (page.startsWith("project-")) {
    const count = selector => doc.querySelectorAll(selector).length;
    assert.equal(count(".photos img"), page === "project-8.html" ? 1 : 4, page);
    assert.equal(count(".solution img"), 2, page);
    assert.equal(count(".triptych img"), 3, page);
    assert.equal(count(".tiles img"), ({"project-7.html": 6, "project-9.html": 5})[page] ?? 7, page);
  }
  for (const br of doc.querySelectorAll("main br")) {
    const before = br.previousSibling?.textContent.trim() ?? "";
    assert(!/(^|\s)(в|на|от|под|к|по|для|из|у|с|о|до|за|над|об|через)$/iu.test(before), page + ": " + before);
  }
  assert(!doc.body.innerHTML.includes("undefined"));
  for (const el of doc.querySelectorAll("a,img,script,link")) {
    const href = el.getAttribute("src") || el.getAttribute("href");
    if (el.tagName === "IMG") {
      counts.images++;
      assert(el.hasAttribute("alt"));
    } else counts.links++;
    if (href.startsWith("#")) assert(doc.querySelector(href));
    else if (!href.includes(":")) assert(fs.existsSync("dist/" + href.split("?")[0]), href);
  }
  if (doc.querySelector(".request-form")) counts.forms++;
  w.close();
}
console.log(pages.length, counts);
const { window: w } = new JSDOM(fs.readFileSync("dist/index.html", "utf8"), {
  runScripts: "outside-only",
  url: "https://example.org/index.html",
});
const doc = w.document;
w.eval(
  fs
    .readFileSync("dist/main.js", "utf8")
    .replace(
      /location.assign\("thanks.html"\)/,
      'window.destination="thanks.html"',
    ),
);
const wait = () => new Promise((resolve) => setTimeout(resolve, 350));
async function test() {
  await wait();
  doc.querySelector("#menu").click();
  assert.equal(
    doc.querySelector("#menu").getAttribute("aria-expanded"),
    "true",
  );
  doc.dispatchEvent(new w.KeyboardEvent("keydown", { key: "Escape" }));
  assert.equal(
    doc.querySelector("#menu").getAttribute("aria-expanded"),
    "false",
  );
  doc.querySelector("#slide").click();
  assert.equal(doc.querySelector("#slide img").getAttribute("src"), "assets/1.webp");
  assert.equal(doc.querySelector("#slide").tagName, "DIV");
  doc.querySelectorAll("summary")[1].click();
  await wait();
  assert.equal(doc.querySelectorAll("details[open]").length, 1);
  const f = doc.querySelector("form");
  f.querySelector("button").click();
  await wait();
  assert.equal(doc.querySelectorAll("[aria-invalid=true]").length, 2);
  assert(doc.querySelector("#consentError").textContent.length);
  f.elements.name.value = "Тест";
  f.elements.phone.value = "0000000000";
  f.elements.consent.click();
  f.querySelector("button").click();
  await wait();
  assert.equal(w.destination, "thanks.html");
  console.log("Menu, static hero, accordion, form OK");
  w.close();
}
test();
