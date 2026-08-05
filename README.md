# Purelane — Troopod AI Product Engineer assignment

A stock Shopify Dawn theme, customized to turn a static HTML homepage prototype (`purelane-homepage.html`, a plant-based homecare brand) into production, merchant-editable sections.

## What's built

**The 5 required sections**, all block/setting-driven with real Shopify product data — no hardcoded copy, prices, or images:

| Section | Where |
|---|---|
| Hero | `sections/hero.liquid` — live product carousel, price/savings computed from real variant data via the `money` filter |
| Shop / product grid | `sections/shop.liquid` |
| Best-selling combos | `sections/combos.liquid` |
| Bundles | `sections/bundles.liquid` |
| Reviews rail | `sections/reviews.liquid` |

**Plus 8 bonus sections** cloning the rest of the prototype: Ingredients, Pillars, Proof, Range, Why Bundles, Categories, Trust bar, Signup — and a site-wide floating-pill header, footer, and marquee ticker, all reskinning Dawn's own real functional components (search, cart, account, menus, newsletter form) via CSS rather than rebuilding them from scratch.

## Running it locally

```
shopify theme dev --store=<your-store>.myshopify.com
```

Run from this directory (not its parent) — the Shopify CLI needs to be pointed directly at the theme root.

## Key architecture decisions

- **Reuse Dawn's real functional code, reskin visually via CSS.** Header, footer, and buy-buttons all keep Dawn's actual working Liquid/JS (cart state, search, account, menus) — only the visual layer changed. The one structural exception is the header's layout, which needed overriding from Dawn's CSS Grid to flexbox to get the prototype's true-centered nav; no amount of CSS-only tweaking fixed that within the grid.
- **Section blocks, not custom metaobjects, for Combos/Bundles/Reviews.** That content is homepage-scoped marketing copy — which products go in a combo, what caption sits under each — not a platform-wide reusable entity. Real metafields are used where they already exist instead: Shop grid ratings read `product.metafields.reviews.rating`, the standard namespace review apps populate.
- **Self-hosted fonts.** The two brand fonts (Outfit, Inter) are self-hosted as theme assets with a real `@font-face`, after finding that an external Google Fonts `<link>` was being silently dropped from the rendered page regardless of loading strategy.
- **Single-locale.** Dropped Dawn's 49 non-English locale files — this is a single-market, English/India store, and every custom translation key this build introduces was otherwise flagged as missing across all of them.
- **Static background, not the prototype's scroll-driven scene darkening.** The original's four-scene background (darkens as you scroll) hardcodes its transition points to specific scroll positions, which doesn't compose with a theme editor where sections can be reordered or removed. Replaced with a single consistent gradient.

## Verified, not assumed

- **Accessibility:** Lighthouse 100/100 (was 92/100) — fixed a broken aria-label, 5 heading-hierarchy skips, a systemic text-contrast failure across 18+ elements, and touch-target sizing on 20 interactive elements.
- **Breakpoints:** checked at 375/768/900/1200px via automated screenshots against every section. Found and fixed a real crash: `product.featured_image | image_url` throws a hard Liquid error (not a graceful blank) when a product has no image — exactly the "one product, no image" test case this assignment requires. Affected Range, Proof, Categories, and Hero.
- **Performance:** eliminated 15 duplicate stylesheet loads and deferred below-the-fold CSS from render-blocking — real server-response-time improvement measured (1280ms → 660ms). Composite Lighthouse performance score is noisy on a local dev server and shouldn't be read as gospel; the specific fix is verified independent of that noise.

## Known gaps

- Theme editor add/remove/reorder hasn't been exercised end-to-end in the live editor UI.
- Unused CSS/JS trimming and image compression were diagnosed (via Lighthouse) but not acted on.
- Reviews content is merchant-authored testimonial copy, not live review-app data — no review app is installed on the dev store.

Full build reasoning and AI-workflow retrospective included in the assignment submission email.
