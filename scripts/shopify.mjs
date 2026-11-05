// Shared Shopify settings for the scripts and the build.
// SHOPIFY_STORE_DOMAIN + SHOPIFY_STOREFRONT_TOKEN come from the environment (Cloudflare build variables) or from .env (local).
// The Storefront token is a public token (it is meant to be used in the browser), .env just keeps it out of git.
import fs from "node:fs";
import path from "node:path";

/** Latest stable Storefront API version (Shopify ships one per quarter; the next one answers early as a release candidate). */
export const API_VERSION = "2026-10";
/** The store's market: carts are created for this country (another country can make items "sold out"). */
export const COUNTRY = "MA";

/** Shop products: Shopify handle (= the page) → the bag's keys (assets/js/catalog.js) for each "How often" choice. */
export const PRODUCTS = {
  perky: { once: "perky", monthly: "perky-m" },
  steady: { once: "steady", monthly: "steady-m" },
  bright: { once: "bright", monthly: "bright-m" },
  easy: { once: "easy", monthly: "easy-m" },
  mellow: { once: "mellow", monthly: "mellow-m" },
  "day-and-night": { once: "pair", monthly: "pair-m" },
  "working-day": { once: "trio", monthly: "trio-m" },
  "whole-day": { once: "five", monthly: "five-m" },
};
export const OPTION = "How often";
export const CHOICES = { once: "Once", monthly: "Every month" };
export const skuOf = (key) => "ROSY-" + key.toUpperCase();

export function shopifyEnv(root) {
  const file = path.join(root, ".env");
  const vars = { ...process.env };
  if (fs.existsSync(file)) {
    for (const line of fs.readFileSync(file, "utf8").split(/\r?\n/)) {
      const m = /^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/.exec(line);
      if (m && !vars[m[1]]) vars[m[1]] = m[2].replace(/^(['"])(.*)\1$/, "$2");
    }
  }
  const domain = (vars.SHOPIFY_STORE_DOMAIN || "").replace(/^https?:\/\//, "").replace(/\/.*$/, "");
  const token = vars.SHOPIFY_STOREFRONT_TOKEN || "";
  return domain && token ? { domain, token } : null;
}

export async function storefront({ domain, token }, query, variables = {}) {
  const res = await fetch(`https://${domain}/api/${API_VERSION}/graphql.json`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Shopify-Storefront-Access-Token": token },
    body: JSON.stringify({ query, variables }),
  });
  const json = await res.json().catch(() => null);
  if (!res.ok || !json || json.errors) throw new Error(`Storefront API ${res.status}: ${JSON.stringify(json?.errors || json)}`);
  return json.data;
}
