// Browser side of the Shopify checkout. The build writes this to dist/_shopify.js with the config filled in
// (store domain, public Storefront token, API version, country, and the bag key → Shopify variant ID map from
// site/shopify/variants.json). The bag's checkout buttons call window.rosyCheckout(noteElement):
// cartCreate with the bag's items (+ the discount code typed in the bag) → userErrors / blocking warnings are
// written in the note under the button → otherwise the shopper goes to Shopify's checkout (checkoutUrl).
(() => {
  const C = __ROSY_SHOPIFY__;
  const endpoint = `https://${C.domain}/api/${C.version}/graphql.json`;
  const CART_CREATE = `mutation RosyCheckout($input: CartInput!, $country: CountryCode) @inContext(country: $country) {
  cartCreate(input: $input) {
    cart { id checkoutUrl totalQuantity }
    userErrors { field message code }
    warnings { code message }
  }
}`;

  let busy = false;
  window.rosyCheckout = async (note) => {
    const say = (t) => { if (note) note.textContent = t; };
    if (busy) return;
    busy = true;
    try {
      let bag = {};
      try { bag = JSON.parse(localStorage.getItem("rosy-bag")) || {}; } catch (e) {}
      const lines = [], unknown = [];
      for (const [key, qty] of Object.entries(bag)) {
        if (!(qty > 0)) continue;
        if (C.variants[key]) lines.push({ merchandiseId: C.variants[key], quantity: qty });
        else unknown.push(key);
      }
      if (unknown.length) return say("Some items in your bag are no longer sold. Remove them and try again.");
      if (!lines.length) return say("Your bag is empty.");
      say("Taking you to secure checkout…");

      let code = "";
      try { code = (sessionStorage.getItem("rosy-code") || "").trim(); } catch (e) {}
      const input = { lines, buyerIdentity: { countryCode: C.country } };
      if (code) input.discountCodes = [code];

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Shopify-Storefront-Access-Token": C.token },
        body: JSON.stringify({ query: CART_CREATE, variables: { input, country: C.country } }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json || json.errors) throw new Error(json?.errors?.[0]?.message || `Shopify answered ${res.status}`);
      const { cart, userErrors, warnings } = json.data.cartCreate;
      if (userErrors.length) return say(userErrors.map((e) => e.message).join(" "));
      if (!cart?.checkoutUrl) return say("Checkout isn't available right now. Please try again.");
      // warnings = some items couldn't be added (sold out, not enough stock): stop if the cart came back short
      const wanted = lines.reduce((n, l) => n + l.quantity, 0);
      if (warnings.length && cart.totalQuantity < wanted) return say(warnings.map((w) => w.message).join(" "));
      window.location.assign(cart.checkoutUrl);
    } catch (e) {
      console.error("Checkout failed:", e);
      say("Checkout failed. Please check your connection and try again.");
    } finally {
      busy = false;
    }
  };
})();
