// Productfoto's staan als zware PNG's in de opslag van SellQo (tot 4 MB). Diezelfde opslag kan
// ze verkleinen en als WebP leveren via /render/image/. Andere adressen blijven ongemoeid.
const STORAGE = /^(https:\/\/[a-z0-9]+\.supabase\.co\/storage\/v1)\/object\/public\/((?:product-images|ai-images)\/[^?]+)/;

export function sizedImage(url: string, width: number): string {
  const m = STORAGE.exec(url);
  if (!m || /\.(svg|gif)$/i.test(m[2])) return url;
  return `${m[1]}/render/image/public/${m[2]}?width=${width}&quality=75&resize=contain`;
}
