import React, { createContext, useContext, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { checkoutFlowAPI } from '@/integrations/sellqo/checkoutApi';
import type {
  CheckoutState,
  CheckoutCustomer,
  CheckoutAddress,
} from '@/integrations/sellqo/checkoutTypes';
import { readDiscountLines, type DiscountLine } from '@/integrations/sellqo/types';
import { readGiftCard } from '@/integrations/sellqo/giftCard';

interface CheckoutContextType extends CheckoutState {
  startCheckout: (cartId: string) => Promise<boolean>;
  saveCustomerAndAddress: (customer: CheckoutCustomer, shipping: CheckoutAddress, billingSame: boolean, billing?: CheckoutAddress | null) => Promise<boolean>;
  saveCustomer: (customer: CheckoutCustomer) => Promise<boolean>;
  saveAddress: (shipping: CheckoutAddress, billingSame: boolean, billing?: CheckoutAddress | null) => Promise<boolean>;
  selectShipping: (methodId: string) => Promise<boolean>;
  completeCheckout: (paymentMethodId: string) => Promise<void>;
  applyDiscount: (code: string) => Promise<boolean>;
  removeDiscount: () => Promise<void>;
  applyGiftCard: (code: string) => Promise<string | null>;
  removeGiftCard: () => Promise<void>;
  /** Wat er na de cadeaukaart nog te betalen is. */
  amountDue: number;
  goToStep: (step: number) => void;
  goBack: () => void;
  getSteps: () => { id: number; label: string }[];
}

const CheckoutContext = createContext<CheckoutContextType | null>(null);

const initialState: CheckoutState = {
  cartId: null,
  items: [],
  availablePaymentMethods: [],
  availableShippingMethods: [],
  customer: null,
  shippingAddress: null,
  billingAddress: null,
  billingSameAsShipping: true,
  selectedShippingMethod: null,
  selectedPaymentMethod: null,
  subtotal: 0,
  shippingCost: 0,
  discount: null,
  discountLines: [],
  giftCard: null,
  total: 0,
  currency: 'EUR',
  currentStep: 1,
  isLoading: false,
  errors: {},
  fieldErrors: {},
  reverseCharge: false,
  vatText: null,
  vatRegime: null,
};

function readVatFields(data: any) {
  if (!data || typeof data !== 'object') return null;
  const hasAny = data.subtotal != null || data.total != null
    || data.reverse_charge != null || data.vat_text != null || data.vat_regime != null;
  if (!hasAny) return null;
  return data;
}

function extractData<T>(response: unknown): T {
  if (!response || typeof response !== 'object') return response as T;
  const r = response as Record<string, unknown>;
  if (r.data && typeof r.data === 'object') return r.data as T;
  return response as T;
}

// Kortingsregels uit een respons; zonder applied_discounts blijven de vorige staan.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function linesFrom(data: any, prev: DiscountLine[]): DiscountLine[] {
  return data && Array.isArray(data.applied_discounts) ? readDiscountLines(data) : prev;
}

function readCartTotals(data: any) {
  if (!data || typeof data !== 'object') return null;
  const has = ['subtotal', 'total', 'shipping_cost', 'items', 'reverse_charge', 'vat_text', 'vat_regime']
    .some(k => data[k] != null);
  if (!has) return null;
  return data;
}

export function CheckoutProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<CheckoutState>(initialState);
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const setLoading = (isLoading: boolean) => setState(s => ({ ...s, isLoading }));
  const setFieldErrors = (fieldErrors: Record<string, string>) => setState(s => ({ ...s, fieldErrors }));
  const redirectingRef = useRef(false);

  // PAY-BACK-1: when the shopper returns from an external payment page (browser back /
  // bfcache restore), the page is restored with isLoading still true — which keeps every
  // submit button disabled ("Even geduld..."). Reset the loading flag on restore.
  useEffect(() => {
    const unlock = () => setState(s => (s.isLoading ? { ...s, isLoading: false } : s));
    const onPageShow = (e: PageTransitionEvent) => { if (e.persisted) unlock(); };
    const onVisibility = () => {
      // only after we sent the shopper to an external payment page
      if (document.visibilityState === 'visible' && redirectingRef.current) {
        redirectingRef.current = false;
        unlock();
      }
    };
    window.addEventListener('pageshow', onPageShow);
    window.addEventListener('popstate', unlock);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.removeEventListener('pageshow', onPageShow);
      window.removeEventListener('popstate', unlock);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  const handleApiError = useCallback((result: any): boolean => {
    if (result?.success === false || result?.error) {
      const err = result.error || {};
      if (err.code === 'VALIDATION_ERROR' && err.fields) {
        setFieldErrors(err.fields);
      } else {
        toast.error(err.message || 'Er ging iets mis. Probeer opnieuw.');
      }
      return true;
    }
    return false;
  }, []);

  const startCheckout = useCallback(async (cartId: string): Promise<boolean> => {
    setLoading(true);
    setFieldErrors({});
    try {
      const result = await checkoutFlowAPI.start(cartId);
      if (handleApiError(result)) { setLoading(false); return false; }
      const data = extractData<any>(result);
      setState(s => ({
        ...s,
        cartId,
        items: data.items || [],
        availablePaymentMethods: data.available_payment_methods || [],
        availableShippingMethods: data.available_shipping_methods || [],
        subtotal: Number(data.subtotal) || 0,
        // Verzending is hier nog niet gekozen: totaal = subtotaal min korting.
        total: Math.max(0, (Number(data.subtotal) || 0) - (Number(data.discount_total) || 0)),
        discountLines: linesFrom(data, []),
        giftCard: readGiftCard(data, null),
        currency: data.currency || 'EUR',
        customer: (data.customer as CheckoutCustomer) ?? null,
        reverseCharge: !!data.reverse_charge,
        vatText: data.vat_text ?? null,
        vatRegime: data.vat_regime ?? null,
        currentStep: 1,
        isLoading: false,
        errors: {},
        fieldErrors: {},
      }));
      return true;
    } catch (e) {
      toast.error('Er ging iets mis. Controleer je internetverbinding en probeer opnieuw.');
      setLoading(false);
      return false;
    }
  }, [handleApiError]);

  const saveCustomer = useCallback(async (customer: CheckoutCustomer): Promise<boolean> => {
    if (!state.cartId) return false;
    setLoading(true);
    setFieldErrors({});
    try {
      const result = await checkoutFlowAPI.saveCustomer(state.cartId, customer);
      if (handleApiError(result)) { setLoading(false); return false; }
      setState(s => ({ ...s, customer, isLoading: false, fieldErrors: {} }));
      return true;
    } catch {
      toast.error('Verbinding onderbroken. Probeer opnieuw.');
      setLoading(false);
      return false;
    }
  }, [state.cartId, handleApiError]);

  const saveAddress = useCallback(async (shipping: CheckoutAddress, billingSame: boolean, billing?: CheckoutAddress | null): Promise<boolean> => {
    if (!state.cartId) return false;
    setLoading(true);
    setFieldErrors({});
    try {
      const result = await checkoutFlowAPI.saveAddress(state.cartId, shipping, billingSame, billing);
      if (handleApiError(result)) { setLoading(false); return false; }
      setState(s => ({
        ...s,
        shippingAddress: shipping,
        billingAddress: billingSame ? null : (billing || null),
        billingSameAsShipping: billingSame,
        isLoading: false,
        fieldErrors: {},
      }));
      return true;
    } catch {
      toast.error('Verbinding onderbroken. Probeer opnieuw.');
      setLoading(false);
      return false;
    }
  }, [state.cartId, handleApiError]);

  // Combined: save customer + address + auto-select shipping → go to payment
  const saveCustomerAndAddress = useCallback(async (
    customer: CheckoutCustomer,
    shipping: CheckoutAddress,
    billingSame: boolean,
    billing?: CheckoutAddress | null,
  ): Promise<boolean> => {
    if (!state.cartId) return false;
    setLoading(true);
    setFieldErrors({});

    try {
      // 1. Save customer
      const custResult = await checkoutFlowAPI.saveCustomer(state.cartId, customer);
      if (handleApiError(custResult)) { setLoading(false); return false; }

      // 1b. B2B / reverse charge: the customer response may already return net totals
      const custData = readVatFields(extractData<any>(custResult));
      if (custData) {
        setState(s => ({
          ...s,
          subtotal: custData.subtotal != null ? Number(custData.subtotal) : s.subtotal,
          total: custData.total != null ? Number(custData.total) : s.total,
          discountLines: linesFrom(custData, s.discountLines),
          giftCard: readGiftCard(custData, s.giftCard),
          reverseCharge: !!custData.reverse_charge,
          vatText: custData.vat_text ?? null,
          vatRegime: custData.vat_regime ?? null,
        }));
      }

      // 2. Save address
      const addrResult = await checkoutFlowAPI.saveAddress(state.cartId, shipping, billingSame, billing);
      if (handleApiError(addrResult)) { setLoading(false); return false; }

      // 3. Auto-select shipping if only 1 method
      let shippingCost = 0;
      let selectedShippingMethod: string | null = null;
      let shippingData: any = null;

      if (state.availableShippingMethods.length === 1) {
        const method = state.availableShippingMethods[0];
        const shippingResult = await checkoutFlowAPI.selectShipping(state.cartId, method.id);
        shippingData = extractData<any>(shippingResult);
        const st = readCartTotals(shippingData);
        shippingCost = st?.shipping_cost != null
          ? Number(st.shipping_cost)
          : (Number(shippingData?.shipping_cost) || Number(method.price) || 0);
        selectedShippingMethod = method.id;
      } else if (state.availableShippingMethods.length > 1) {
        // Multiple shipping methods — show shipping step (step 3) before payment
        setState(s => {
          const src: any = custData || {};
          return {
            ...s,
            customer,
            shippingAddress: shipping,
            billingAddress: billingSame ? null : (billing || null),
            billingSameAsShipping: billingSame,
            subtotal: src.subtotal != null ? Number(src.subtotal) : s.subtotal,
            total: src.total != null ? Number(src.total) : s.total,
            discountLines: linesFrom(src, s.discountLines),
            giftCard: readGiftCard(src, s.giftCard),
            items: Array.isArray(src.items) && src.items.length ? src.items : s.items,
            reverseCharge: src.reverse_charge != null ? !!src.reverse_charge : s.reverseCharge,
            vatText: src.vat_text !== undefined ? (src.vat_text ?? null) : s.vatText,
            vatRegime: src.vat_regime !== undefined ? (src.vat_regime ?? null) : s.vatRegime,
            currentStep: 3,
            isLoading: false,
            fieldErrors: {},
          };
        });
        return true;
      }

      setState(s => {
        const src: any = readCartTotals(shippingData) || {};
        const nextSubtotal = src.subtotal != null ? Number(src.subtotal) : s.subtotal;
        const nextShipping = src.shipping_cost != null ? Number(src.shipping_cost) : shippingCost;
        const nextTotal = src.total != null ? Number(src.total) : (nextSubtotal + nextShipping);
        return {
          ...s,
          customer,
          shippingAddress: shipping,
          billingAddress: billingSame ? null : (billing || null),
          billingSameAsShipping: billingSame,
          selectedShippingMethod,
          subtotal: nextSubtotal,
          shippingCost: nextShipping,
          total: nextTotal,
          discountLines: linesFrom(src, s.discountLines),
          giftCard: readGiftCard(src, s.giftCard),
          items: Array.isArray(src.items) && src.items.length ? src.items : s.items,
          reverseCharge: src.reverse_charge != null ? !!src.reverse_charge : s.reverseCharge,
          vatText: src.vat_text !== undefined ? (src.vat_text ?? null) : s.vatText,
          vatRegime: src.vat_regime !== undefined ? (src.vat_regime ?? null) : s.vatRegime,
          currentStep: 2, // Go to payment
          isLoading: false,
          fieldErrors: {},
        };
      });
      return true;
    } catch {
      toast.error('Verbinding onderbroken. Probeer opnieuw.');
      setLoading(false);
      return false;
    }
  }, [state.cartId, state.availableShippingMethods, state.subtotal, handleApiError]);

  const selectShipping = useCallback(async (methodId: string): Promise<boolean> => {
    if (!state.cartId) return false;
    setLoading(true);
    try {
      const result = await checkoutFlowAPI.selectShipping(state.cartId, methodId);
      if (handleApiError(result)) { setLoading(false); return false; }
      const data = extractData<any>(result);
      setState(s => {
        const src: any = readCartTotals(data) || {};
        const nextSubtotal = src.subtotal != null ? Number(src.subtotal) : s.subtotal;
        const nextShipping = src.shipping_cost != null ? Number(src.shipping_cost) : 0;
        const nextTotal = src.total != null ? Number(src.total) : (nextSubtotal + nextShipping);
        return {
          ...s,
          selectedShippingMethod: methodId,
          subtotal: nextSubtotal,
          shippingCost: nextShipping,
          total: nextTotal,
          discountLines: linesFrom(src, s.discountLines),
          giftCard: readGiftCard(src, s.giftCard),
          items: Array.isArray(src.items) && src.items.length ? src.items : s.items,
          reverseCharge: src.reverse_charge != null ? !!src.reverse_charge : s.reverseCharge,
          vatText: src.vat_text !== undefined ? (src.vat_text ?? null) : s.vatText,
          vatRegime: src.vat_regime !== undefined ? (src.vat_regime ?? null) : s.vatRegime,
          currentStep: 2, // Go to payment
          isLoading: false,
        };
      });
      return true;
    } catch {
      toast.error('Verbinding onderbroken. Probeer opnieuw.');
      setLoading(false);
      return false;
    }
  }, [state.cartId, handleApiError]);

  const completeCheckout = useCallback(async (paymentMethodId: string) => {
    if (!state.cartId) return;
    setLoading(true);
    try {
      const result = await checkoutFlowAPI.complete(state.cartId, paymentMethodId, state.giftCard ? state.giftCard.amount_due : undefined);
      const data = extractData<any>(result);
      // Het saldo veranderde of de kaart is bezet: eerst het nieuwe bedrag tonen, anders blijft elke poging falen.
      if (data?.success === false && String(data?.error?.code ?? '').startsWith('GIFT_CARD_')) {
        const fresh = extractData<any>(await checkoutFlowAPI.getCart(state.cartId).catch(() => null));
        if (fresh?.id) setState(s => ({ ...s, giftCard: readGiftCard({ ...fresh, cart_id: fresh.id }, s.giftCard) }));
      }
      if (handleApiError(data?.success === false ? data : result)) { setLoading(false); return; }
      console.log('[Checkout] complete response data:', JSON.stringify(data));

      switch (data.payment_type) {
        case 'none':
          // Alles betaald met de cadeaukaart (of korting): geen betaalpagina.
          try { localStorage.removeItem('sellqo_cart_id'); } catch { /* noop */ }
          queryClient.removeQueries({ queryKey: ['sellqo-cart'] });
          navigate('/bedankt', { state: { orderNumber: data.order_number, total: data.total, currency: data.currency } });
          break;
        case 'redirect':
          redirectingRef.current = true;
          window.location.href = data.checkout_url;
          break;
        case 'manual':
          try { localStorage.removeItem('sellqo_cart_id'); } catch { /* noop */ }
          queryClient.removeQueries({ queryKey: ['sellqo-cart'] });
          navigate('/bedankt', {
            state: {
              orderNumber: data.order_number,
              total: data.total,
              currency: data.currency,
              bankDetails: data.bank_details,
              paymentType: 'manual',
            },
          });
          break;
        case 'qr':
          try { localStorage.removeItem('sellqo_cart_id'); } catch { /* noop */ }
          queryClient.removeQueries({ queryKey: ['sellqo-cart'] });
          navigate('/checkout/qr-betaling', {
            state: {
              orderNumber: data.order_number,
              total: data.total,
              currency: data.currency,
              qrData: data.qr_data,
              bankDetails: data.bank_details,
            },
          });
          break;
        default:
          if (data.checkout_url) {
            redirectingRef.current = true;
            window.location.href = data.checkout_url;
          } else {
            toast.error('Onbekende betaalmethode. Neem contact op.');
            setLoading(false);
          }
      }
    } catch {
      toast.error('Er ging iets mis bij het afronden. Probeer opnieuw.');
      setLoading(false);
    }
  }, [state.cartId, state.giftCard, navigate, handleApiError]);

  const applyDiscountFn = useCallback(async (code: string): Promise<boolean> => {
    if (!state.cartId) return false;
    try {
      const typed = code.trim();
      const attempts = [typed, typed.toUpperCase(), typed.toLowerCase()]
        .filter((v, i, arr) => v && arr.indexOf(v) === i);
      let result: any = null;
      let ok = false;
      for (const attempt of attempts) {
        try {
          result = await checkoutFlowAPI.applyDiscount(state.cartId, attempt);
          if (result && (result as any).success !== false && !(result as any).error) { ok = true; break; }
        } catch { /* volgende variant proberen */ }
      }
      if (!ok) { if (result) handleApiError(result); return false; }
      const data = extractData<any>(result);
      const firstDiscount = Array.isArray(data?.applied_discounts) && data.applied_discounts.length > 0
        ? data.applied_discounts[0]
        : null;
      setState(s => ({
        ...s,
        discount: firstDiscount
          ? { code: firstDiscount.code, amount: Number(firstDiscount.amount) || 0 }
          : (Number(data?.discount_total) > 0
              ? { code, amount: Number(data.discount_total) }
              : null),
        discountLines: linesFrom(data, s.discountLines),
        giftCard: readGiftCard(data, s.giftCard),
        subtotal: data?.subtotal != null ? Number(data.subtotal) : s.subtotal,
        shippingCost: data?.shipping_cost != null ? Number(data.shipping_cost) : s.shippingCost,
        total: data?.total != null ? Number(data.total) : s.total,
      }));
      return true;
    } catch {
      toast.error('Kortingscode kon niet worden toegepast.');
      return false;
    }
  }, [state.cartId, handleApiError]);

  const removeDiscountFn = useCallback(async () => {
    if (!state.cartId) return;
    try {
      const result = await checkoutFlowAPI.removeDiscount(state.cartId);
      const data = extractData<any>(result);
      setState(s => ({
        ...s,
        discount: null,
        discountLines: linesFrom(data, s.discountLines.filter((d) => !d.code)),
        giftCard: readGiftCard(data, s.giftCard),
        subtotal: data?.subtotal != null ? Number(data.subtotal) : s.subtotal,
        shippingCost: data?.shipping_cost != null ? Number(data.shipping_cost) : s.shippingCost,
        total: data?.total != null
          ? Number(data.total)
          : (Number(s.subtotal) || 0) + (Number(s.shippingCost) || 0),
      }));
    } catch { /* noop */ }
  }, [state.cartId]);

  // Geeft een foutmelding terug, of null als het lukte.
  const applyGiftCard = useCallback(async (code: string): Promise<string | null> => {
    if (!state.cartId) return 'Er ging iets mis. Probeer opnieuw.';
    try {
      const data = extractData<any>(await checkoutFlowAPI.applyGiftCard(state.cartId, code.trim()));
      if (data?.success === false || !data?.gift_card) return data?.error?.message || 'Deze cadeaukaart kon niet toegepast worden.';
      setState(s => ({ ...s, giftCard: readGiftCard(data, s.giftCard), availablePaymentMethods: data.available_payment_methods || s.availablePaymentMethods }));
      return null;
    } catch {
      return 'Je cadeaukaart kon niet gecontroleerd worden. Probeer het zo opnieuw.';
    }
  }, [state.cartId]);

  const removeGiftCard = useCallback(async () => {
    if (!state.cartId) return;
    try {
      const data = extractData<any>(await checkoutFlowAPI.removeGiftCard(state.cartId));
      setState(s => ({ ...s, giftCard: readGiftCard(data, s.giftCard), availablePaymentMethods: data?.available_payment_methods || s.availablePaymentMethods }));
    } catch {
      toast.error('Verbinding onderbroken. Probeer opnieuw.');
    }
  }, [state.cartId]);

  const goToStep = useCallback((step: number) => {
    setState(s => ({ ...s, currentStep: step, fieldErrors: {} }));
  }, []);

  const goBack = useCallback(() => {
    setState(s => {
      if (s.currentStep === 2) return { ...s, currentStep: 1, fieldErrors: {} };
      if (s.currentStep === 3) return { ...s, currentStep: 1, fieldErrors: {} };
      return { ...s, currentStep: Math.max(1, s.currentStep - 1), fieldErrors: {} };
    });
  }, []);

  const getSteps = useCallback(() => {
    return [
      { id: 1, label: 'Gegevens & Adres' },
      { id: 2, label: 'Betaling' },
    ];
  }, []);

  // Computed total with fallbacks
  const computedTotal = useMemo(() => {
    const apiTotal = Number(state.total) || 0;
    if (apiTotal > 0) return apiTotal;
    const sub = Number(state.subtotal) || 0;
    const ship = Number(state.shippingCost) || 0;
    const disc = state.discountLines.length > 0
      ? state.discountLines.reduce((sum, d) => sum + d.amount, 0)
      : Number(state.discount?.amount) || 0;
    return Math.max(0, sub + ship - disc);
  }, [state.total, state.subtotal, state.shippingCost, state.discount, state.discountLines]);

  const value = useMemo<CheckoutContextType>(() => ({
    ...state,
    total: computedTotal,
    amountDue: state.giftCard ? Math.max(0, Math.round((computedTotal - state.giftCard.amount) * 100) / 100) : computedTotal,
    applyGiftCard,
    removeGiftCard,
    startCheckout,
    saveCustomer,
    saveAddress,
    saveCustomerAndAddress,
    selectShipping,
    completeCheckout,
    applyDiscount: applyDiscountFn,
    removeDiscount: removeDiscountFn,
    goToStep,
    goBack,
    getSteps,
  }), [state, computedTotal, startCheckout, saveCustomer, saveAddress, saveCustomerAndAddress, selectShipping, completeCheckout, applyDiscountFn, removeDiscountFn, applyGiftCard, removeGiftCard, goToStep, goBack, getSteps]);

  return <CheckoutContext.Provider value={value}>{children}</CheckoutContext.Provider>;
}

export function useCheckout() {
  const ctx = useContext(CheckoutContext);
  if (!ctx) throw new Error('useCheckout must be used within CheckoutProvider');
  return ctx;
}
