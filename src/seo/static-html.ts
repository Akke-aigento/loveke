// Maakt van gerenderde React-HTML kale, leesbare tekst: koppen, alinea's, lijsten en links.
const KEEP = new Set(["h1", "h2", "h3", "h4", "p", "ul", "ol", "li", "a", "strong", "nav"]);

export function toStaticHtml(rendered: string): string {
  let out = rendered
    .replace(/<!--[\s\S]*?-->/g, "")
    // Doorgestreepte prijzen horen niet in de tekst voor zoekmachines.
    .replace(/<span class="[^"]*line-through[^"]*">[\s\S]*?<\/span>/g, " ")
    .replace(/<(script|style|svg|canvas|form|select|noscript)\b[\s\S]*?<\/\1>/gi, " ")
    // De strip bestaat uit beelden: de beschrijving per pagina staat in de alt-tekst.
    .replace(/<img\b[^>]*\balt="([^"]{40,})"[^>]*>/gi, "<p>$1</p>")
    .replace(/<(\/?)([a-z][a-z0-9]*)\b([^>]*)>/gi, (_m, slash: string, tag: string, attrs: string) => {
      const t = tag.toLowerCase();
      if (!KEEP.has(t)) return " ";
      if (slash || t !== "a") return `<${slash}${t}>`;
      const href = /\bhref="([^"]*)"/.exec(attrs)?.[1];
      return href ? `<a href="${href}">` : "<a>";
    })
    .replace(/\s+/g, " ");
  // Mobiele en desktopversie van hetzelfde blok staan allebei in de DOM: elke kop en alinea één keer.
  const seen = new Set<string>();
  out = out.replace(/<(h1|h2|h3|h4|p)>([\s\S]*?)<\/\1>/g, (m, tag: string, inner: string) => {
    const key = `${tag}:${inner.replace(/<[^>]+>/g, "").trim()}`;
    if (tag === "h1" && [...seen].some((k) => k.startsWith("h1:"))) return "";
    if (seen.has(key)) return "";
    seen.add(key);
    return m;
  });
  return out.replace(/<(p|h[1-4]|li|ul|ol|strong|a)(?: href="[^"]*")?>\s*<\/\1>/g, "").replace(/\s+/g, " ").trim();
}
