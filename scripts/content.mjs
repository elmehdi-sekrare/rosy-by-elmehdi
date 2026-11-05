// Site content: brand name, contact details, links and prices. Applied by scripts/build.mjs to every HTML,
// JS, CSS and manifest file of site/ (the template, left as is) on the way to dist/.
// Edit ME below, then rebuild (npm run build).

export const ME = {
  brand: "Rosy by El Mehdi",
  email: "elmehdisekrare@gmail.com",
  phone: "07 00 21 42 82",
  tel: "tel:+212700214282",
  linkedin: "https://www.linkedin.com/in/el-mehdi-sekrare-77000629b",
  portfolio: "https://portfolio.elmehdii.workers.dev/",
  fullName: "El Mehdi Sekrare",
  city: "Mohammedia, Morocco",
  map: "https://maps.google.com/?q=Mohammedia,+Morocco",
};
/** The live site (Cloudflare). Set SITE_URL once the real URL is known; used for canonical/og URLs and the CSV images. */
export const SITE_URL = (process.env.SITE_URL || "https://rosy-by-elmehdi.elmehdii.workers.dev").replace(/\/$/, "");
/** Prices are shown in Moroccan dirhams: the template's dollar prices × RATE (the Shopify store sells in MAD too). */
export const RATE = 10;
export const CURRENCY = "MAD";
const mad = (usd) => `${Math.round(Number(usd) * RATE)} ${CURRENCY}`;

// "Built by El Mehdi" badge (spec: D:\elmehdi-30-days\BRAND.md), replaces the template's "Built by Visuvate" badge
const M_LOGO = `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M2 21V6.4L5.4 3h1.4L12 9.9 17.2 3H22v18h-4.6v-9.8L12 18.3l-5.4-7.1V21z"/></svg>`;
const BADGE = `<a class="ebm-badge" href="${ME.linkedin}" target="_blank" rel="noopener" aria-label="Built by El Mehdi (opens in a new tab)">${M_LOGO}<span>Built by El Mehdi</span></a>`;
// Credit line at the very bottom, after the site's footer
const CREDIT = `<div class="ebm-credit">Designed &amp; developed by <a href="${ME.portfolio}" target="_blank" rel="noopener" aria-label="El Mehdi Sekrare, portfolio (opens in a new tab)">${ME.fullName}</a></div>`;
const CSS = `<style data-ebm>
.ebm-badge{position:fixed;left:20px;bottom:calc(20px + env(safe-area-inset-bottom,0px));z-index:2147483000;display:inline-flex;align-items:center;gap:7px;height:36px;padding:0 12px 0 10px;box-sizing:border-box;border-radius:12px;background:#fff;color:#0b0b0c;text-decoration:none;font:500 13px/1 "Instrument Sans","Inter",system-ui,sans-serif;letter-spacing:.01em;white-space:nowrap;box-shadow:0 0 0 1px rgba(0,0,0,.06),0 1px 1px rgba(0,0,0,.18),0 2px 8px rgba(0,0,0,.08);transition:transform .2s ease,box-shadow .2s ease;-webkit-font-smoothing:antialiased}
.ebm-badge svg{width:14px;height:14px;flex:none;display:block}
.ebm-badge:hover{transform:translateY(-1px);box-shadow:0 0 0 1px rgba(0,0,0,.08),0 2px 4px rgba(0,0,0,.16),0 6px 16px rgba(0,0,0,.10)}
.ebm-badge:focus-visible{outline:2px solid #0b0b0c;outline-offset:2px}
@media (max-width:809.98px){.ebm-badge{width:38px;height:38px;padding:8px;justify-content:center}.ebm-badge span{display:none}.ebm-badge svg{width:18px;height:18px}}
.ebm-credit{position:relative;z-index:25;box-sizing:border-box;width:100%;padding:18px 24px calc(18px + env(safe-area-inset-bottom,0px));text-align:center;background:var(--cocoa,#2a1015);color:rgba(255,246,236,.6);font:400 13px/1.5 "Instrument Sans","Inter",system-ui,sans-serif;letter-spacing:.01em;border-top:1px solid rgba(255,246,236,.1);-webkit-font-smoothing:antialiased}
.ebm-credit a{color:#fff6ec;font-weight:500;text-decoration:underline;text-underline-offset:3px;text-decoration-color:rgba(255,246,236,.4);transition:text-decoration-color .2s ease}
.ebm-credit a:hover{text-decoration-color:currentColor}
.ebm-credit a:focus-visible{outline:2px solid #fff6ec;outline-offset:3px;border-radius:2px}
@media (max-width:809.98px){.ebm-credit{padding-bottom:calc(66px + env(safe-area-inset-bottom,0px))}}
/* his email is longer than the template's: own row in "Say hello" on phones */
@media (max-width:820px){footer.ftr nav.c3 a[href^="mailto:"]{grid-column:1/-1}}
@media print{.ebm-badge{display:none}}
</style>`;

const VV = `href="https://visuvate.com/" target="_blank" rel="noopener"`;
// exact replacements: [from, to, kinds] (kinds: html, js, css, manifest)
const EXACT = [
  // footer "Say hello" (every page)
  [`<a ${VV}>hello@eatrosy.com</a>`, `<a href="mailto:${ME.email}">${ME.email}</a>`, "html"],
  [`<a ${VV}>(215) 555-0142</a>`, `<a href="${ME.tel}">${ME.phone}</a>`, "html"],
  [`<a ${VV}>Fishtown, Philadelphia</a>`, `<a href="${ME.map}" target="_blank" rel="noopener">${ME.city}</a>`, "html"],
  [`<a ${VV}>Instagram</a>`, `<a href="${ME.linkedin}" target="_blank" rel="noopener">LinkedIn</a>`, "html"],
  // "Find a shop" directions link
  [`<a class="lnk" ${VV}>`, `<a class="lnk" href="${ME.map}" target="_blank" rel="noopener">`, "html"],
  // "Write to hello@…" in Fair questions / legal pages, and the "Write to us" button
  [`<a ${VV}>hello@eatrosy.com</a>`, `<a href="mailto:${ME.email}">${ME.email}</a>`, "html"],
  [`<a class="btn" ${VV}>Write to us</a>`, `<a class="btn" href="mailto:${ME.email}">Write to us</a>`, "html"],
  ["hello@eatrosy.com", ME.email, "html"],
  ["(215) 555-0142", ME.phone, "html"],
  ["Rosy Chocolate Co.", ME.brand, "html"],
  // titles and share cards: "Rosy · …" → "Rosy by El Mehdi · …"
  [`<meta property="og:site_name" content="Rosy">`, `<meta property="og:site_name" content="${ME.brand}">`, "html"],
  ["https://rosy.visuvate.com", SITE_URL, "html"],
  // prices in words
  ["Seven dollars off", `${7 * RATE} ${CURRENCY} off`, "html"], ["seven dollars off", `${7 * RATE} ${CURRENCY} off`, "html"],
  ["Three dollars off", `${3 * RATE} ${CURRENCY} off`, "html"], ["three dollars off", `${3 * RATE} ${CURRENCY} off`, "html"],
  ["Two dollars off", `${2 * RATE} ${CURRENCY} off`, "html"], ["two dollars off", `${2 * RATE} ${CURRENCY} off`, "html"],
  ["a dollar less", `${RATE} ${CURRENCY} less`, "html"],
  ["US dollars", "Moroccan dirhams (MAD)", "html"],
  // bag code (prices × RATE in catalog.js, then the formatting)
  ["FREE=40,SHIP=5,", `FREE=${40 * RATE},SHIP=${5 * RATE},`, "js"],
  [`const money=n=>'$'+(Number.isInteger(n)?n:n.toFixed(2));`, `const money=n=>(Number.isInteger(n)?n:n.toFixed(2))+' ${CURRENCY}';`, "js"],
  ["Free shipping starts at $${FREE}.", "Free shipping starts at ${FREE} " + CURRENCY + ".", "js"],
  [`textContent='$'+sub;`, `textContent=sub+' ${CURRENCY}';`, "js"],
  ["sub>=40?", `sub>=${40 * RATE}?`, "js"], ["$${40-sub} away", "${" + 40 * RATE + "-sub} " + CURRENCY + " away", "js"], ["clamp(sub/40)", `clamp(sub/${40 * RATE})`, "js"],
  [`<b class="pr">$\${bag[k]*s.p}</b>`, `<b class="pr">\${bag[k]*s.p} ${CURRENCY}</b>`, "js"],
  ['"name": "Rosy · Chocolate with a rosy outlook"', `"name": "${ME.brand} · Chocolate with a rosy outlook"`, "manifest"],
];

export function personalize(text, kind, file = "") {
  for (const [from, to, kinds] of EXACT) if (kinds.split(",").includes(kind)) text = text.split(from).join(to);
  if (kind === "js" && file.endsWith("catalog.js")) text = text.replace(/"p":(\d+(?:\.\d+)?)/g, (m, p) => `"p":${Math.round(p * RATE)}`);
  // remaining "$11", "$48" … in text and strings (never "${" template code: a digit must follow the $)
  if (kind === "html" || kind === "js") text = text.replace(/\$(\d+(?:\.\d{2})?)(?![\d.]\d)/g, (m, n) => mad(n));
  if (kind === "html") {
    // "Rosy · Chocolate…" (home) and "Perky · Rosy" (inner pages) → "Rosy by El Mehdi"
    text = text.replace(/(<title>\s*)Rosy\b/g, `$1${ME.brand}`).replace(/((?:og:title|twitter:title)" content=")Rosy\b/g, `$1${ME.brand}`)
      .replace(/(<title>[^<]*· )Rosy(\s*<\/title>)/g, `$1${ME.brand}$2`).replace(/((?:og:title|twitter:title)" content="[^"]*· )Rosy"/g, `$1${ME.brand}"`);
    // the template badge → his badge (bottom-left); badge.js finds no .vv-badge and does nothing
    text = text.replace(/<a class="vv-badge"[\s\S]*?<\/a>/, BADGE);
    text = text.replace(/<link rel="stylesheet" href="(?:\.\.\/|\/)*assets\/css\/badge\.css">/, "").replace(/<script src="(?:\.\.\/|\/)*assets\/js\/badge\.js"><\/script>/, "");
    text = text.replace("</head>", CSS + "</head>");
    // after the site footer (<footer class="ftr">), not the bag drawer's own <footer>
    text = text.replace(/(<footer class="ftr"[\s\S]*?<\/footer>)/, "$1" + CREDIT);
  }
  return text;
}
