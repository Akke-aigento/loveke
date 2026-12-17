/**
 * XMAS-DELIVERY-1: de Kerstmelding staat enkel van 20 november tot en met 24 december
 * (lokale datum van de bezoeker). Levering duurt 5 tot 20 werkdagen, dus vanaf eind november
 * is levering vóór Kerst niet meer zeker. Na 24 december verdwijnt ze vanzelf, elk jaar opnieuw.
 */
export function isChristmasNoticeActive(now: Date = new Date()): boolean {
  const month = now.getMonth(); // 0 = januari
  const day = now.getDate();
  if (month === 10) return day >= 20; // november
  if (month === 11) return day <= 24; // december
  return false;
}

/** Wordt er iets verzonden? Een cadeaukaart gaat per e-mail en heeft geen levertijd. */
export function hasShippedItems(items: ReadonlyArray<{ gift_card?: unknown }>): boolean {
  return items.some(item => !item.gift_card);
}
