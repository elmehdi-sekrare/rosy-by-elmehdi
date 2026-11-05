<div align="center">

# Rosy by El Mehdi<sup>●</sup>

### A playful craft-chocolate shop: five bars, three sets, a bag and a Shopify checkout

Drag-to-turn product views, a bag that remembers what you picked, prices in Moroccan dirhams, and a checkout
that hands the bag to Shopify. Responsive, static, deployed on Cloudflare.

[![Live demo](https://img.shields.io/badge/Live_demo-rosy--by--elmehdi.elmehdii.workers.dev-111111?style=for-the-badge&logo=cloudflare&logoColor=white)](https://rosy-by-elmehdi.elmehdii.workers.dev)

![HTML5](https://img.shields.io/badge/HTML5-static-E34F26?style=flat-square&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-custom-1572B6?style=flat-square&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-ES_modules-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
![Shopify](https://img.shields.io/badge/Shopify-Storefront_API_2026--10-7AB55C?style=flat-square&logo=shopify&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-build_scripts-339933?style=flat-square&logo=nodedotjs&logoColor=white)
![Cloudflare](https://img.shields.io/badge/Cloudflare-Workers-F38020?style=flat-square&logo=cloudflare&logoColor=white)

<br>

<a href="https://rosy-by-elmehdi.elmehdii.workers.dev"><img src="docs/hero.gif" alt="Rosy home page: intro, hero with the Bright bar, then scrolling into the turning bar" width="100%"></a>

</div>

<br>

## ✦ Highlights

- **Drag to turn**: every bar spins on a canvas turntable (144 frames), with Wrapped / The back / Unwrapped views
- **Bag that remembers**: one-off or monthly, quantities, a discount code and a free-shipping meter (free over 400 MAD), saved in the browser
- **Shopify checkout**: the bag becomes a Storefront API `cartCreate` (lines, discount code, Morocco) and the shopper lands on Shopify's checkout; errors and sold-out items are shown under the button
- **Product import in one file**: `npm run csv` writes Shopify's product CSV (8 products, Once / Every month variants, MAD prices, descriptions, photos) straight from the site
- **One build, safe output**: `site/` stays as is; the build applies my brand, contact details and MAD prices, and stops if an old detail is left
- **Responsive**: desktop, tablet and phone, with a phone menu and a full-page bag

<br>

## ✦ Screenshots

<table>
  <tr>
    <td width="50%"><img src="docs/desktop-home.webp" alt="Home page with the Bright bar over a smiling sun"><p align="center"><b>Home</b>: "Chocolate with a rosy outlook"</p></td>
    <td width="50%"><img src="docs/desktop-shop.webp" alt="Shop page with the five bars"><p align="center"><b>Shop</b>: a bar for every hour</p></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/desktop-perky.webp" alt="Perky product page with the turntable and the price in MAD"><p align="center"><b>Product</b>: turntable, one-off or monthly</p></td>
    <td width="50%"><img src="docs/desktop-story.webp" alt="Story page"><p align="center"><b>Our story</b></p></td>
  </tr>
</table>

### On phone

<p align="center"><img src="docs/phone.webp" alt="Home, Perky and Shop pages on a phone" width="100%"></p>

<br>

## ✦ Pages

| Route | Page |
|---|---|
| `/` | Home: hero, one square a day, what's inside, the five bars, sets, 10 % off your first bar |
| `/shop/` | All bars and sets |
| `/perky/` `/steady/` `/bright/` `/easy/` `/mellow/` | Bar pages with the turntable |
| `/day-and-night/` `/working-day/` `/whole-day/` | Sets of 2, 3 and 5 bars |
| `/bag/` | Full bag, discount code, checkout |
| `/whats-inside/` `/story/` `/find-a-shop/` `/questions/` | Ingredients, story, stockists, FAQ |
| `/shipping-returns/` `/privacy/` `/terms/` | Policies |

<br>

## ✦ Stack

| | |
|---|---|
| **Frontend** | Static HTML, CSS and vanilla JavaScript (canvas turntables, bag in `localStorage`) |
| **Checkout** | Shopify Storefront API 2026-10 (`cartCreate` → `checkoutUrl`), country MA, prices in MAD |
| **Build** | Node scripts, no dependencies (`scripts/build.mjs`, `scripts/content.mjs`) |
| **Hosting** | Cloudflare Workers static assets (`wrangler.toml`) |

Based on the **Rosy** website template by [Visuvate](https://visuvate.com/), customised with my own details, branding, MAD prices, Shopify checkout and Cloudflare deploy.

<br>

## ✦ Getting started

```bash
git clone https://github.com/elmehdi-sekrare/rosy-by-elmehdi.git
cd rosy-by-elmehdi
npm start          # build + serve → http://localhost:5330
```

No packages to install (Node 18+). Other commands:

```bash
npm run build      # site/ → dist/
npm run csv        # shopify-products.csv (SITE_URL=https://… for the photo links)
npm run variants   # Shopify variant IDs → site/shopify/variants.json (needs .env)
```

<br>

## ✦ Shopify

1. Copy `.env.example` to `.env` and fill in `SHOPIFY_STORE_DOMAIN` and `SHOPIFY_STOREFRONT_TOKEN` (`.env` is never committed).
2. In Shopify: currency MAD, import `shopify-products.csv`, add the `FIRSTBAR` discount (10 % off one-off items), shipping 50 MAD and free over 400 MAD.
3. `npm run variants`, then commit `site/shopify/variants.json`. From then on the build turns the bag's checkout into the Shopify one.

"Every month" is a variant at the monthly price. Real recurring orders would need a Shopify subscriptions app.

<br>

## ✦ Deploy

1. Cloudflare → Workers & Pages → Create → Import a repository → `rosy-by-elmehdi`.
2. The build command (`node scripts/build.mjs`) and the output (`dist/`) come from `wrangler.toml`.
3. With Shopify connected: Settings → Build → Variables and secrets → add `SHOPIFY_STORE_DOMAIN` and `SHOPIFY_STOREFRONT_TOKEN` as **Text** (the Storefront token is public), then redeploy.

<br>

## ✦ Project structure

```
site/                    the template site (pages, assets, turntable frames), left as is
scripts/
  content.mjs            brand, contact details, badge, footer credit, USD → MAD
  build.mjs              site/ → dist/ (+ Shopify checkout when connected)
  shopify.mjs            API version, country, product handles → bag keys
  shopify-csv.mjs        writes shopify-products.csv
  shopify-variants.mjs   reads the variant IDs from Shopify
  shopify-browser.js     the checkout in the browser (cartCreate → checkoutUrl)
  serve.mjs              local server for dist/
docs/                    README images
shopify-products.csv     Shopify product import file
wrangler.toml            Cloudflare config
```

<br>

## ✦ Contact

**El Mehdi Sekrare**: web developer, Mohammedia, Morocco

[![LinkedIn](https://img.shields.io/badge/LinkedIn-El_Mehdi_Sekrare-0A66C2?style=flat-square&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/el-mehdi-sekrare-77000629b)
[![Email](https://img.shields.io/badge/Email-elmehdisekrare%40gmail.com-EA4335?style=flat-square&logo=gmail&logoColor=white)](mailto:elmehdisekrare@gmail.com)
[![GitHub](https://img.shields.io/badge/GitHub-elmehdi--sekrare-181717?style=flat-square&logo=github&logoColor=white)](https://github.com/elmehdi-sekrare)
[![Portfolio](https://img.shields.io/badge/Portfolio-elmehdii.workers.dev-111111?style=flat-square&logo=cloudflare&logoColor=white)](https://portfolio.elmehdii.workers.dev/)
