// Variant IDs from the Rosy Shopify store:  node scripts/shopify-variants.mjs   (after importing shopify-products.csv)
//
// Needs SHOPIFY_STORE_DOMAIN and SHOPIFY_STOREFRONT_TOKEN (.env or environment). For each product (scripts/shopify.mjs
// PRODUCTS), fetches it by handle through the Storefront API and matches its two variants to the bag's keys by SKU
// (ROSY-PERKY, ROSY-PERKY-M …; fallback: the "How often" option). Writes site/shopify/variants.json:
//   { store, apiVersion, variants: { "<bag key>": "<variant gid>" }, products: { <handle>: {...} } }
// The build then turns the bag's demo checkout into a real Shopify checkout (scripts/build.mjs).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { shopifyEnv, storefront, API_VERSION, COUNTRY, PRODUCTS, OPTION, CHOICES, skuOf } from "./shopify.mjs";
import { RATE } from "./content.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SITE = path.join(ROOT, "site");
const env = shopifyEnv(ROOT);
if (!env) throw new Error("Set SHOPIFY_STORE_DOMAIN and SHOPIFY_STOREFRONT_TOKEN (in .env)");
const catalog = fs.readFileSync(path.join(SITE, "assets", "js", "catalog.js"), "utf8");
const SKU = JSON.parse(/export const SKU=(\{.*?\});/.exec(catalog)[1]);

const QUERY = `query ProductByHandle($handle: String!, $country: CountryCode) @inContext(country: $country) {
  product(handle: $handle) {
    id handle title
    variants(first: 10) { nodes { id sku title availableForSale selectedOptions { name value } price { amount currencyCode } } }
  }
}`;

const out = { store: env.domain, apiVersion: API_VERSION, variants: {}, products: {} };
const problems = [], notes = [];
for (const [handle, keys] of Object.entries(PRODUCTS)) {
  const { product } = await storefront(env, QUERY, { handle, country: COUNTRY });
  if (!product) { problems.push(`${handle}: not found (imported? product active and on the Online Store / Headless channel?)`); continue; }
  const variants = [];
  for (const [choice, key] of Object.entries(keys)) {
    const v = product.variants.nodes.find((n) => n.sku === skuOf(key))
      || product.variants.nodes.find((n) => n.selectedOptions.some((o) => o.name === OPTION && o.value === CHOICES[choice]));
    if (!v) { problems.push(`${handle}: no "${CHOICES[choice]}" variant (SKU ${skuOf(key)})`); continue; }
    out.variants[key] = v.id;
    variants.push({ key, id: v.id, sku: v.sku, title: v.title, price: v.price.amount, currency: v.price.currencyCode, available: v.availableForSale });
    const site = SKU[key].p * RATE;
    if (Number(v.price.amount) !== site) notes.push(`${handle} ${CHOICES[choice]}: Shopify ${v.price.amount} ${v.price.currencyCode}, site ${site} MAD`);
    if (!v.availableForSale) notes.push(`${handle} ${CHOICES[choice]}: not available for sale in ${COUNTRY} (stock? market?)`);
  }
  out.products[handle] = { id: product.id, title: product.title, variants };
  console.log(`${handle.padEnd(14)} ${variants.map((v) => `${v.key}=${v.price} ${v.currency}`).join("  ")}`);
}

fs.mkdirSync(path.join(SITE, "shopify"), { recursive: true });
fs.writeFileSync(path.join(SITE, "shopify", "variants.json"), JSON.stringify(out, null, 1) + "\n");
console.log(`\nsite/shopify/variants.json: ${Object.keys(out.products).length} products, ${Object.keys(out.variants).length} variants (Storefront API ${API_VERSION})`);
if (notes.length) console.warn("\nCheck:\n" + notes.join("\n"));
if (problems.length) { console.error("\nProblems:\n" + problems.join("\n")); process.exitCode = 1; }
