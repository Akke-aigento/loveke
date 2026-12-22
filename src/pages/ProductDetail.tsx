import SizedImage from '@/components/SizedImage';
import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useLanguage } from '@/contexts/LanguageContext';
import { useSellQoCart } from '@/integrations/sellqo/CartContext';
import { GIFT_CARD_SLUG, useProduct, useRelatedProducts, useProductReviews, useProducts } from '@/integrations/sellqo/hooks';
import { extractSingle, extractArray } from '@/integrations/sellqo/client';
import { normalizeProduct, normalizeProducts } from '@/integrations/sellqo/normalizer';
import type { Product, Review, ReviewsSummary } from '@/integrations/sellqo/types';
import ProductCard from '@/components/ProductCard';
import GiftCardDetail from '@/components/GiftCardDetail';
import ProductSizeGuideDialog, { hasUsableSizeGuide } from '@/components/ProductSizeGuideDialog';
import { motion } from 'framer-motion';
import { Minus, Plus, Star } from 'lucide-react';

export default function ProductDetail() {
  const { slug } = useParams<{ slug: string }>();
  const { t } = useLanguage();
  const { addItem } = useSellQoCart();
  const [selectedVariant, setSelectedVariant] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState(0);

  useEffect(() => {
    setSelectedImage(0);
    setSelectedVariant(0);
  }, [slug]);

  const { data: apiProductData, isLoading, isError } = useProduct(slug || '');
  const { data: apiRelatedData } = useRelatedProducts(slug || '');
  const { data: reviewsData } = useProductReviews(slug || '');
  const { data: allProductsData } = useProducts({});

  // Extract reviews
  const reviewsRaw = (reviewsData as any)?.data ?? reviewsData ?? {};
  const reviews: Review[] = reviewsRaw?.reviews ?? [];
  const reviewsSummary: ReviewsSummary | null = reviewsRaw?.summary ?? null;
  const hasReviews = reviewsSummary && reviewsSummary.total_count > 0;

  // Extract and normalize single product from { success, data: {...} }
  const rawProduct = extractSingle(apiProductData);
  const apiProduct = rawProduct ? normalizeProduct(rawProduct) : null;

  // LOVEKE-LAUNCH-1: geen nep-fallback meer; enkel echte producten uit SellQo.
  const product: Product | undefined = apiProduct ?? undefined;

  // Related products — the backend's /related endpoint currently echoes the product
  // itself, so fall back to real catalogue products (same collection first).
  const rawRelated = extractArray(apiRelatedData);
  const apiRelated = normalizeProducts(rawRelated).filter(p => p.slug && p.slug !== slug);
  const catalogue = normalizeProducts(extractArray(allProductsData)).filter(p => p.slug !== slug);
  const sameCollection = product?.collection
    ? catalogue.filter(p => p.collection === product.collection)
    : [];
  const relatedProducts: Product[] = (
    apiRelated.length > 0
      ? apiRelated
      : [...sameCollection, ...catalogue.filter(p => !sameCollection.some(s => s.slug === p.slug))]
  ).slice(0, 3);

  if (isLoading) {
    return (
      <main className="pt-24 pb-16 px-4 min-h-screen overflow-x-hidden">
        <div className="container mx-auto max-w-6xl">
          <div className="grid md:grid-cols-2 gap-10 md:gap-16">
            <div className="aspect-square bg-muted rounded-2xl animate-pulse" />
            <div className="space-y-4">
              <div className="h-8 bg-muted rounded w-3/4 animate-pulse" />
              <div className="h-6 bg-muted rounded w-1/4 animate-pulse" />
              <div className="h-20 bg-muted rounded animate-pulse" />
            </div>
          </div>
        </div>
      </main>
    );
  }

  if (!product) {
    return (
      <main className="pt-24 pb-16 px-4 min-h-screen overflow-x-hidden flex items-center justify-center">
        <div className="text-center">
          <p className="font-handwritten text-2xl text-muted-foreground mb-4">{slug === GIFT_CARD_SLUG ? t('giftCardTeaser.paused') : isError ? t('shop.unavailable') : 'Product niet gevonden 😢'}</p>
          <Link to="/shop" className="font-body text-primary hover:underline">← Terug naar shop</Link>
        </div>
      </main>
    );
  }

  // Gift card detection: render special gift card detail page
  const isGiftCardProduct = product.price === 0 || /cadeaukaart|gift.?card/i.test(product.title);
  if (isGiftCardProduct) {
    return <GiftCardDetail product={product} />;
  }

  const hasRealVariants = product.variants && product.variants.length > 0;
  const variant = hasRealVariants ? (product.variants![selectedVariant] || product.variants![0]) : undefined;
  const variantPrice = variant?.price ?? product.price ?? 0;
  const variantStockStatus = variant?.stock_status ?? product.stock_status ?? 'in_stock';

  const handleAddToCart = () => {
    addItem({
      product_id: product.id,
      variant_id: hasRealVariants ? variant!.id : undefined,
      title: product.title,
      variant_title: variant?.title || '',
      price: variantPrice,
      quantity,
      image: product.images?.[0]?.url || '',
    });
  };

  const stockLabel = {
    in_stock: { text: t('product.inStock'), color: 'text-green-600' },
    low_stock: { text: t('product.lowStock'), color: 'text-secondary-foreground' },
    out_of_stock: { text: t('product.outOfStock'), color: 'text-destructive' },
  }[variantStockStatus] || { text: '', color: '' };

  const images = product.images ?? [];
  const activeImage = images[selectedImage] || images[0];
  const mainImage = activeImage?.url;
  const showSizeGuideDialog = hasUsableSizeGuide(product.size_guide);

  // Strip HTML from description for plain text display
  const plainDescription = product.description?.replace(/<[^>]*>/g, '') || '';

  return (
    <main className="pt-24 pb-16 px-4 min-h-screen overflow-x-hidden">
      <div className="container mx-auto max-w-6xl">
        {/* Breadcrumb */}
        <nav className="font-body text-sm text-muted-foreground mb-8">
          <Link to="/" className="hover:text-primary">Home</Link>
          <span className="mx-2">/</span>
          <Link to="/shop" className="hover:text-primary">{t('nav.shop')}</Link>
          <span className="mx-2">/</span>
          <span className="text-foreground">{product.title}</span>
        </nav>

        <div className="grid md:grid-cols-2 gap-10 md:gap-16">
          {/* Gallery */}
          <div className="min-w-0">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="aspect-square bg-card border-3 border-foreground rounded-2xl shadow-card flex items-center justify-center overflow-hidden"
            >
              {mainImage ? (
                <SizedImage
                  key={mainImage}
                  src={mainImage}
                  fetchWidth={1200}
                  fetchPriority="high"
                  alt={activeImage?.alt || product.title}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-8xl">🧡</span>
              )}
            </motion.div>

            {images.length > 1 && (
              <div className="mt-4 flex gap-3 overflow-x-auto pb-2 snap-x">
                {images.map((img, i) => (
                  <button
                    key={img.id || img.url || i}
                    type="button"
                    onClick={() => setSelectedImage(i)}
                    aria-label={`${product.title} — ${i + 1}`}
                    className={`shrink-0 w-20 h-20 rounded-xl overflow-hidden bg-card snap-start transition-all ${
                      i === selectedImage
                        ? 'border-3 border-foreground shadow-card'
                        : 'border-2 border-border hover:border-foreground opacity-80 hover:opacity-100'
                    }`}
                  >
                    <SizedImage fetchWidth={200} src={img.url} alt={img.alt || product.title} className="w-full h-full object-cover" loading="lazy" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Info */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex flex-col"
          >
            <h1 className="font-display text-3xl md:text-4xl mb-2 break-words">{product.title}</h1>
            
            <div className="flex items-center gap-3 mb-4">
              <span className="font-display text-2xl text-primary">
                {variantPrice === 0 && /cadeaukaart|gift.?card/i.test(product.title)
                  ? 'Vanaf €5.00'
                  : `€${variantPrice.toFixed(2)}`}
              </span>
              {(variant?.compare_at_price || product.compare_at_price) && (
                <span className="font-body text-muted-foreground line-through">€{(variant?.compare_at_price || product.compare_at_price)?.toFixed(2)}</span>
              )}
            </div>

            {stockLabel.text && (
              <p className={`text-sm font-body mb-4 ${stockLabel.color}`}>● {stockLabel.text}</p>
            )}

            <p className="font-body text-muted-foreground mb-6 leading-relaxed">{product.short_description || plainDescription}</p>

            {/* Size guide only (no variant selector) */}
            {showSizeGuideDialog && !(product.variants && product.variants.length > 1) && (
              <div className="mb-4 flex items-center justify-between">
                <span className="font-body font-semibold text-sm">{t('product.size')}</span>
                <ProductSizeGuideDialog guide={product.size_guide!} />
              </div>
            )}

            {/* Size selector - only show if more than 1 variant */}
            {product.variants && product.variants.length > 1 && (
              <div className="mb-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-body font-semibold text-sm">{t('product.size')}</span>
                  {showSizeGuideDialog ? (
                    <ProductSizeGuideDialog guide={product.size_guide!} />
                  ) : (
                    <Link to="/maatgids" className="font-body text-xs text-primary hover:underline">{t('product.sizeGuide')}</Link>
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  {product.variants.map((v, i) => (
                    <button
                      key={v.id}
                      onClick={() => setSelectedVariant(i)}
                      className={`px-4 py-2 rounded-lg border-2 font-body text-sm transition-all ${
                        selectedVariant === i
                          ? 'border-foreground bg-foreground text-background'
                          : 'border-border hover:border-foreground'
                      } ${v.stock_status === 'out_of_stock' ? 'opacity-40 cursor-not-allowed' : ''}`}
                      disabled={v.stock_status === 'out_of_stock'}
                    >
                      {v.options?.size || Object.values(v.options || {})[0] || v.title}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Quantity */}
            <div className="flex items-center gap-4 mb-6">
              <span className="font-body font-semibold text-sm">{t('product.quantity')}</span>
              <div className="flex items-center border-2 border-border rounded-lg">
                <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="p-2 hover:bg-muted transition-colors">
                  <Minus size={16} />
                </button>
                <span className="w-10 text-center font-body font-medium">{quantity}</span>
                <button onClick={() => setQuantity(quantity + 1)} className="p-2 hover:bg-muted transition-colors">
                  <Plus size={16} />
                </button>
              </div>
            </div>

            {product.variants && product.variants.length > 1 && !/kids|bodysuit/i.test(product.title) && (
              <p className="font-body text-xs text-muted-foreground -mt-2 mb-4">{t('product.sizeTip')}</p>
            )}

            {/* Add to cart */}
            <button
              onClick={handleAddToCart}
              disabled={variantStockStatus === 'out_of_stock'}
              className="w-full py-4 rounded-xl font-display text-lg gradient-warm text-primary-foreground shadow-sticker hover:scale-105 transition-transform disabled:opacity-50 disabled:hover:scale-100"
            >
              {t('product.addToCart')} 🛒
            </button>
            <p className="font-body text-sm text-muted-foreground mt-3 text-center">{t('product.delivery')}</p>

            {/* USP badges */}
            <div className="flex flex-wrap gap-2 mt-6">
              {[t('product.belgiumMade'), t('product.organicCotton')].map(usp => (
                <span key={usp} className="px-3 py-1 rounded-full bg-card border border-border font-body text-xs">
                  {usp}
                </span>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Reviews */}
        {hasReviews && (
          <div className="mt-20">
            <h2 className="font-display text-2xl mb-2">{t('product.reviews') || 'Reviews'}</h2>
            <div className="flex items-center gap-2 mb-6">
              <div className="flex">
                {[1, 2, 3, 4, 5].map(star => (
                  <Star
                    key={star}
                    size={18}
                    className={star <= Math.round(reviewsSummary!.average_rating) ? 'text-primary fill-primary' : 'text-muted-foreground'}
                  />
                ))}
              </div>
              <span className="font-body text-sm text-muted-foreground">
                {reviewsSummary!.average_rating.toFixed(1)} ({reviewsSummary!.total_count})
              </span>
            </div>
            <div className="space-y-4">
              {reviews.map(review => (
                <div key={review.id} className="bg-card border border-border rounded-xl p-4">
                  <div className="flex items-center gap-2 mb-1">
                    <div className="flex">
                      {[1, 2, 3, 4, 5].map(star => (
                        <Star
                          key={star}
                          size={14}
                          className={star <= review.rating ? 'text-primary fill-primary' : 'text-muted-foreground'}
                        />
                      ))}
                    </div>
                    <span className="font-body text-sm font-semibold">{review.author}</span>
                    {review.is_verified && (
                      <span className="text-xs font-body text-primary">✓ Geverifieerd</span>
                    )}
                  </div>
                  {review.title && <p className="font-body font-semibold text-sm">{review.title}</p>}
                  <p className="font-body text-sm text-muted-foreground">{review.content}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Related */}
        {relatedProducts.length > 0 && (
          <div className="mt-20">
            <h2 className="font-display text-2xl mb-8">{t('product.related')}</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
              {relatedProducts.map((p, i) => (
                <ProductCard key={p.id} product={p} index={i} />
              ))}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
