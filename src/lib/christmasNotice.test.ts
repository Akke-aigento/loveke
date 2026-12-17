import { describe, expect, it } from 'vitest';
import { hasShippedItems, isChristmasNoticeActive } from './christmasNotice';

const at = (y: number, m: number, d: number, h = 12) => new Date(y, m - 1, d, h);

describe('isChristmasNoticeActive', () => {
  it('staat aan van 20 november tot en met 24 december', () => {
    expect(isChristmasNoticeActive(at(2026, 11, 20, 0))).toBe(true);
    expect(isChristmasNoticeActive(at(2026, 12, 17))).toBe(true);
    expect(isChristmasNoticeActive(at(2026, 12, 24, 23))).toBe(true);
  });

  it('verdwijnt na 24 december en staat de rest van het jaar uit', () => {
    expect(isChristmasNoticeActive(at(2026, 12, 25, 0))).toBe(false);
    expect(isChristmasNoticeActive(at(2026, 12, 31))).toBe(false);
    expect(isChristmasNoticeActive(at(2027, 1, 2))).toBe(false);
    expect(isChristmasNoticeActive(at(2027, 7, 1))).toBe(false);
    expect(isChristmasNoticeActive(at(2026, 11, 19, 23))).toBe(false);
  });
});

describe('hasShippedItems', () => {
  it('ziet een cadeaukaart niet als verzonden product', () => {
    expect(hasShippedItems([])).toBe(false);
    expect(hasShippedItems([{ gift_card: { recipient_name: 'x' } }])).toBe(false);
    expect(hasShippedItems([{ gift_card: null }])).toBe(true);
    expect(hasShippedItems([{ gift_card: { recipient_name: 'x' } }, {}])).toBe(true);
  });
});
