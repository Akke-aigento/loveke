# AGENTS.md

- Size charts render only through `src/components/StandardSizeChart.tsx` (used by the product dialog and /maatgids), which converts `product.size_guide` from SellQo via the pure `toStandardSizeChart` in `src/lib/standardSizeChart.ts`; never hardcode measurements — so every product shows the same format and new products appear without code changes.
- `src/lib/standardSizeChart.test.ts` runs against real Printful payloads in `standardSizeChart.fixtures.json`; refresh the fixture when SellQo's size_guide shape changes — so label matching is tested on real data.
- De tekst in de HTML voor crawlers zonder JavaScript is de echte pagina: `seo-pages-plugin.ts` rendert bij de build elke route via `src/seo/render.tsx` (`AppShell`), met de SellQo-gegevens uit `loadData`. Haalt een pagina nieuwe gegevens op, voeg die query daar toe. Gebruik `window` en `document` niet tijdens het renderen. Controle: het buildlog zegt "volledige tekst op X van X pagina's".
- Productfoto's toon je met `SizedImage` (verkleind via de SellQo-opslag, met terugval op het origineel).
