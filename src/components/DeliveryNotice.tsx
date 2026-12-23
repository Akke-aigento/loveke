import { Link } from 'react-router-dom';
import { Truck } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { GIFT_CARD_SLUG, useGiftCardAvailable } from '@/integrations/sellqo/hooks';
import { hasShippedItems, isChristmasNoticeActive } from '@/lib/christmasNotice';

interface DeliveryNoticeProps {
  items: ReadonlyArray<{ gift_card?: unknown }>;
  /** Wordt aangeroepen als de klant op de cadeaukaartlink klikt (bv. mandje sluiten). */
  onNavigate?: () => void;
}

/** XMAS-DELIVERY-1: levertijd (en tot 24 december de Kerstmelding) vóór de klant afrekent of betaalt. */
export default function DeliveryNotice({ items, onNavigate }: DeliveryNoticeProps) {
  const { t } = useLanguage();
  const giftCardAvailable = useGiftCardAvailable();

  if (!hasShippedItems(items)) return null;
  const showChristmas = isChristmasNoticeActive();

  return (
    <div className="rounded-lg border border-border bg-muted/40 p-3 text-xs text-muted-foreground space-y-1.5" role="note">
      <p className="flex items-start gap-1.5">
        <Truck size={14} className="mt-px flex-shrink-0" aria-hidden="true" />
        <span>{t('product.delivery')}</span>
      </p>
      {showChristmas && (
        <p className="text-foreground">
          🎄 {t('cart.christmasNotice')}
          {giftCardAvailable && (
            <>
              {' '}{t('cart.christmasSure')}{' '}
              <Link to={`/shop/${GIFT_CARD_SLUG}`} onClick={onNavigate} className="font-semibold text-primary underline underline-offset-2">
                {t('cart.christmasGiftCard')}
              </Link>
            </>
          )}
        </p>
      )}
    </div>
  );
}
