// GIFTCARD-WEB-1 — cadeaukaartcodes van SellQo: GC-XXXX-XXXX-XXXX.
import type { AppliedGiftCard } from './types';

export const isGiftCardCode = (v: string): boolean => /^\s*GC-/i.test(v);

/** Cadeaukaart uit een checkout-antwoord. Enkel een volledig antwoord (met cart_id) zegt iets over de kaart. */
export function readGiftCard(data: unknown, prev: AppliedGiftCard | null): AppliedGiftCard | null {
  if (!data || typeof data !== 'object' || !('cart_id' in data)) return prev;
  const g = (data as { gift_card?: Partial<AppliedGiftCard> | null }).gift_card;
  if (!g) return null;
  return { hint: g.hint ?? '', amount: Number(g.amount) || 0, amount_due: Number(g.amount_due) || 0, valid: g.valid !== false };
}

/** SellQo geeft een weigering soms als JSON-tekst terug: { code, message }. */
export function sellqoErrorMessage(e: unknown): { code: string | null; message: string } {
  const raw = e instanceof Error ? e.message : '';
  try {
    const p = JSON.parse(raw);
    if (p && typeof p.code === 'string') return { code: p.code, message: String(p.message || '') };
  } catch { /* gewone tekst */ }
  return { code: null, message: raw };
}
