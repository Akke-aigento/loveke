// Rendert een route bij de build naar HTML (seo-pages-plugin.ts). Zo is de tekst voor crawlers
// zonder JavaScript letterlijk dezelfde als op het scherm, zonder tweede kopie om bij te houden.
// De SellQo-gegevens worden vooraf opgehaald met dezelfde functies en sleutels als in de browser.
import { Writable } from "node:stream";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderToPipeableStream } from "react-dom/server";
import { StaticRouter } from "react-router-dom/server";
import { AppShell } from "@/App";
import { TooltipProvider } from "@/components/ui/tooltip";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { collectionsAPI, pagesAPI, productsAPI, settingsAPI } from "@/integrations/sellqo/api";
import { SellQoCartProvider } from "@/integrations/sellqo/CartContext";
import { sellqoKeys } from "@/integrations/sellqo/hooks";

const client = new QueryClient({ defaultOptions: { queries: { staleTime: Infinity, retry: 2 } } });

/** Haalt alles op wat de pagina's tonen. */
export async function loadData(productSlugs: string[]): Promise<void> {
  await Promise.all([
    client.prefetchQuery({ queryKey: sellqoKeys.products.list({}), queryFn: () => productsAPI.getAll({}) }),
    client.prefetchQuery({ queryKey: sellqoKeys.products.list(undefined), queryFn: () => productsAPI.getAll() }),
    // Zelfde parameters als Shop.tsx (standaardsortering) en FeaturedProducts.tsx.
    ...([{ sort: "newest" }, { collection: "fresh-drops" }] as const).map((params) =>
      client.prefetchQuery({ queryKey: sellqoKeys.products.list(params), queryFn: () => productsAPI.getAll(params) }),
    ),
    client.prefetchQuery({ queryKey: sellqoKeys.collections.all, queryFn: () => collectionsAPI.getAll() }),
    client.prefetchQuery({ queryKey: sellqoKeys.settings.all, queryFn: () => settingsAPI.getAll() }),
    client.prefetchQuery({ queryKey: sellqoKeys.pages.legal, queryFn: () => pagesAPI.getLegal() }),
    ...productSlugs.map((slug) =>
      client.prefetchQuery({ queryKey: sellqoKeys.products.detail(slug), queryFn: () => productsAPI.getBySlug(slug) }),
    ),
  ]);
}

export function renderRoute(path: string): Promise<string> {
  return new Promise((resolve, reject) => {
    let html = "";
    const sink = new Writable({
      write(chunk, _enc, done) {
        html += String(chunk);
        done();
      },
      final(done) {
        resolve(html);
        done();
      },
    });
    const stream = renderToPipeableStream(
      <QueryClientProvider client={client}>
        <LanguageProvider>
          <SellQoCartProvider>
            <TooltipProvider>
              <StaticRouter location={path}>
                <AppShell />
              </StaticRouter>
            </TooltipProvider>
          </SellQoCartProvider>
        </LanguageProvider>
      </QueryClientProvider>,
      // Pas als alles klaar is: de pagina's zijn lazy geladen.
      { onAllReady: () => stream.pipe(sink), onError: reject },
    );
  });
}
