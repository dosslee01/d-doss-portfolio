// Static checks for the portfolio. No dependencies: node tests/static-check.js
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");

const root = path.join(__dirname, "..");
const read = (p) => fs.readFileSync(path.join(root, p), "utf8");
let failures = 0;
const fail = (msg) => { failures++; console.error("FAIL:", msg); };
const ok = (msg) => console.log("ok:  ", msg);

const VOID = new Set(["area","base","br","col","embed","hr","img","input","link","meta","source","track","wbr"]);

function checkHtml(file) {
  const html = read(file);
  const stack = [];
  const ids = new Set();
  const re = /<\/?([a-zA-Z][\w-]*)([^>]*)>/g;
  let m;
  // Remove comments and script/style bodies from consideration
  const clean = html.replace(/<!--[\s\S]*?-->/g, "").replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, (s) => s.replace(/</g, "&lt;"));
  while ((m = re.exec(clean))) {
    const [, tag, attrs] = m;
    const t = tag.toLowerCase();
    const closing = m[0].startsWith("</");
    if (!closing) {
      if (/\sstyle\s*=/.test(attrs)) fail(`${file}: inline style attribute on <${t}> (blocked by CSP)`);
      const idm = attrs.match(/\sid\s*=\s*"([^"]+)"/);
      if (idm) { if (ids.has(idm[1])) fail(`${file}: duplicate id "${idm[1]}"`); ids.add(idm[1]); }
      if (!VOID.has(t) && !/\/\s*$/.test(attrs)) stack.push(t);
    } else {
      const top = stack.pop();
      if (top !== t) fail(`${file}: mismatched </${t}>, expected </${top}>`);
    }
  }
  if (stack.length) fail(`${file}: unclosed tags: ${stack.join(", ")}`);

  // Anchor links must point to existing ids
  for (const h of [...html.matchAll(/href="#([^"]*)"/g)].map((x) => x[1])) {
    if (h && !ids.has(h)) fail(`${file}: href="#${h}" has no matching id`);
  }
  // aria-labelledby / aria-controls targets
  for (const a of [...html.matchAll(/aria-(?:labelledby|controls)="([^"]+)"/g)].map((x) => x[1])) {
    if (!ids.has(a)) fail(`${file}: aria reference "${a}" has no matching id`);
  }
  // Local asset references must exist on disk
  for (const u of [...html.matchAll(/(?:href|src)="(\/[^"#?]*)"/g)].map((x) => x[1])) {
    if (!fs.existsSync(path.join(root, u))) fail(`${file}: missing local asset ${u}`);
  }
  ok(`${file}: tags balanced, ${ids.size} ids, anchors and assets resolve`);
}

function checkJs(file) {
  try { execFileSync("node", ["--check", path.join(root, file)], { stdio: "pipe" }); ok(`${file}: syntax valid`); }
  catch (e) { fail(`${file}: ${e.stderr}`); }
}

function checkCss(file) {
  const css = read(file).replace(/\/\*[\s\S]*?\*\//g, "");
  const open = (css.match(/{/g) || []).length, close = (css.match(/}/g) || []).length;
  if (open !== close) fail(`${file}: unbalanced braces (${open} open, ${close} close)`);
  else ok(`${file}: ${open} rule blocks balanced`);
}

function checkJson(file) {
  try { JSON.parse(read(file)); ok(`${file}: valid JSON`); } catch (e) { fail(`${file}: ${e.message}`); }
}

checkHtml("index.html");
checkHtml("404.html");
checkJs("assets/js/main.js");
checkCss("assets/css/styles.css");
checkJson("site.webmanifest");

for (const f of ["favicon.ico", "robots.txt", "sitemap.xml", "_headers", "assets/img/og-image.png", "assets/img/icon-512.png", "assets/img/apple-touch-icon.png"]) {
  if (fs.existsSync(path.join(root, f))) ok(`${f} present`); else fail(`${f} missing`);
}

const html = read("index.html");
for (const section of ["home", "about", "education", "skills", "projects", "internship", "contact"]) {
  if (!html.includes(`id="${section}"`)) fail(`section #${section} missing`);
}
if (failures === 0) ok("all 7 required sections present");

console.log(failures ? `\n${failures} check(s) failed` : "\nAll static checks passed");
process.exit(failures ? 1 : 0);
