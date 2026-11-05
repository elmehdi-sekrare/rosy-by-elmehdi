// Shopify product CSV:  node scripts/shopify-csv.mjs   (SITE_URL=https://… to point the images at the live site)
//
// Writes shopify-products.csv (Shopify's product import format) for the 8 things the shop sells: the 5 bars and
// the 3 sets, each with a "How often" option: Once / Every month (the template's one-off and monthly prices).
// Prices come from the site's own catalog (assets/js/catalog.js) × RATE, so Shopify and the site show the same
// MAD prices. Descriptions come from each product page; images are the live site's own files.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { SITE_URL, RATE, ME, personalize } from "./content.mjs";
import { PRODUCTS, OPTION, CHOICES, skuOf } from "./shopify.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SITE = path.join(ROOT, "site");
const VENDOR = ME.brand;
// the bag's catalog (built by the template from its products.json)
const catalog = fs.readFileSync(path.join(SITE, "assets", "js", "catalog.js"), "utf8");
const SKU = JSON.parse(/export const SKU=(\{.*?\});/.exec(catalog)[1]);
const price = (key) => (SKU[key].p * RATE).toFixed(2);

const decode = (s) => s.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;|&#x27;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&nbsp;/g, " ");
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const usd = (s) => s.replace(/\$(\d+(?:\.\d{2})?)/g, (m, n) => `${Math.round(n * RATE)} MAD`);
// weights: 60 g a bar (the product pages)
const words = (html) => html.slice(html.indexOf("<main"), html.indexOf("</main>"))
  .replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<svg[\s\S]*?<\/svg>/g, "").replace(/<[^>]+>/g, "\n")
  .split("\n").map((s) => decode(s.trim())).filter(Boolean);
const NF_BACK = "180"; // turntable frame at 180° = the back of the wrapper

const HEAD = ["Handle", "Title", "Body (HTML)", "Vendor", "Product Category", "Type", "Tags", "Published",
  "Option1 Name", "Option1 Value", "Option2 Name", "Option2 Value", "Option3 Name", "Option3 Value",
  "Variant SKU", "Variant Grams", "Variant Inventory Tracker", "Variant Inventory Qty", "Variant Inventory Policy",
  "Variant Fulfillment Service", "Variant Price", "Variant Compare At Price", "Variant Requires Shipping", "Variant Taxable",
  "Variant Barcode", "Image Src", "Image Position", "Image Alt Text", "Gift Card", "SEO Title", "SEO Description",
  "Variant Image", "Variant Weight Unit", "Cost per item", "Status"];
const rows = [], report = [];

for (const [handle, keys] of Object.entries(PRODUCTS)) {
  // the page as the live site shows it (his brand, prices in MAD), then its text lines
  const html = personalize(fs.readFileSync(path.join(SITE, handle, "index.html"), "utf8"), "html", `${handle}/index.html`);
  const t = words(html);
  const once = SKU[keys.once];
  const title = once.n;
  const isSet = !!once.flat;
  const meta = usd(decode(/<meta name="description" content="([^"]*)"/.exec(html)?.[1] || ""));
  // lead paragraph: the line after the product name (under "Drag to turn it/them" on pages with a turntable)
  const ti = t.indexOf(title);
  const lead = ti >= 0 && t[ti + 1] && t[ti + 1] !== "How often" ? t[ti + 1] : once.d;
  // the three facts under "Add to bag"
  const ai = t.indexOf("Add to bag");
  const facts = ai >= 0 ? t.slice(ai + 2, ai + 5) : [];
  const ii = t.indexOf("Ingredients:");
  const ingredients = ii >= 0 ? t.slice(ii + 1, ii + 3) : [];
  let body = `<p>${esc(usd(lead))}</p>`;
  if (facts.length) body += `<ul>${facts.map((f) => `<li>${esc(usd(f))}</li>`).join("")}</ul>`;
  if (ingredients.length) body += `<h3>Ingredients</h3>${ingredients.map((x) => `<p>${esc(x)}</p>`).join("")}`;
  body += `<p>${esc(CHOICES.monthly)}: ${esc(price(keys.monthly).replace(/\.00$/, ""))} MAD a ${isSet ? "set" : "bar"}, skip or stop any time.</p>`;
  if (/\$\d|dollar/i.test(body + meta)) throw new Error(`${handle}: a dollar price is left in the description`);

  // images: wrapper front, back, unwrapped (bars) · the set's photo + the bars in it (sets)
  const seqs = [...html.matchAll(/seq&quot;:&quot;([a-z0-9-]+)&quot;/g)].map((m) => m[1]);
  const imgs = [{ src: once.th, alt: `${title} by ${VENDOR}` }];
  if (!isSet) {
    const pack = seqs.find((s) => s.startsWith("pack-")), choc = seqs.find((s) => s.startsWith("choc-"));
    if (pack) imgs.push({ src: `assets/seq/${pack}-${NF_BACK}.webp`, alt: `${title}, the back of the wrapper` });
    if (choc) imgs.push({ src: `assets/seq/${choc}-005.webp`, alt: `${title}, unwrapped` });
  } else {
    // the bars in the set: named under "What's in the box / drawer" (or shown on its turntables)
    const wi = t.findIndex((s) => /^What.s in/.test(s));
    const inside = Object.keys(PRODUCTS).filter((h) => !SKU[PRODUCTS[h].once].flat)
      .filter((h) => (wi >= 0 && t.slice(wi).includes(SKU[h].n)) || seqs.includes(`pack-${h}`));
    for (const h of inside) imgs.push({ src: SKU[h].th, alt: `${title}: ${SKU[h].n}` });
  }
  for (const i of imgs) if (!fs.existsSync(path.join(SITE, i.src))) throw new Error(`${handle}: image missing in site/: ${i.src}`);

  const variants = [["once", keys.once], ["monthly", keys.monthly]];
  const bars = isSet ? imgs.length - 1 : 1;
  const n = Math.max(variants.length, imgs.length);
  for (let i = 0; i < n; i++) {
    const r = Object.fromEntries(HEAD.map((h) => [h, ""]));
    r.Handle = handle;
    if (i === 0) Object.assign(r, {
      Title: title, "Body (HTML)": body, Vendor: VENDOR, Type: isSet ? "Chocolate set" : "Chocolate bar",
      Tags: [isSet ? "set" : "bar", once.m ? "monthly" : "", ...once.d.split(/,\s*/).slice(0, 3).map((x) => x.toLowerCase())].filter(Boolean).join(", "),
      Published: "TRUE", "Option1 Name": OPTION, "Gift Card": "FALSE", "SEO Title": `${title} | ${VENDOR}`, "SEO Description": meta, Status: "active",
    });
    const v = variants[i];
    if (v) Object.assign(r, {
      "Option1 Value": CHOICES[v[0]], "Variant SKU": skuOf(v[1]), "Variant Grams": String(60 * bars), "Variant Inventory Tracker": "shopify",
      "Variant Inventory Qty": "100", "Variant Inventory Policy": "deny", "Variant Fulfillment Service": "manual", "Variant Price": price(v[1]),
      "Variant Requires Shipping": "TRUE", "Variant Taxable": "TRUE", "Variant Image": `${SITE_URL}/${imgs[0].src}`, "Variant Weight Unit": "g",
    });
    const img = imgs[i];
    if (img) Object.assign(r, { "Image Src": `${SITE_URL}/${img.src}`, "Image Position": String(i + 1), "Image Alt Text": img.alt });
    rows.push(r);
  }
  report.push(`${handle.padEnd(14)} ${title.padEnd(16)} ${price(keys.once).padStart(7)} / ${price(keys.monthly).padStart(7)} MAD  ${imgs.length} photos`);
}

const cell = (s) => (/[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s);
fs.writeFileSync(path.join(ROOT, "shopify-products.csv"), [HEAD, ...rows.map((r) => HEAD.map((h) => r[h]))].map((r) => r.map(cell).join(",")).join("\n") + "\n");
console.log(report.join("\n"));
console.log(`\nshopify-products.csv: ${report.length} products, ${rows.length} rows · images on ${SITE_URL}`);
