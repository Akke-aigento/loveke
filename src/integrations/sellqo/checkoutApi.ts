// Checkout flow API endpoints — separate from main api.ts
import { sellqoFetch } from './client';
import type {
  CheckoutStartResponse,
  CheckoutCompleteResponse,
  CheckoutCustomer,
  CheckoutAddress,
} from './checkoutTypes';

const SUCCESS_URL = `${window.location.origin}/bedankt?session_id={CHECKOUT_SESSION_ID}`;
const CANCEL_URL = `${window.location.origin}/shop`;

export const checkoutFlowAPI = {
  start: (cartId: string) =>
    sellqoFetch<{ success: boolean; data: CheckoutStartResponse }>('/checkout/start', {
      method: 'POST',
      body: JSON.stringify({ cart_id: cartId }),
    }),

  saveCustomer: (cartId: string, customer: CheckoutCustomer) =>
    sellqoFetch<{ success: boolean; data: unknown; error?: { code: string; message: string; fields?: Record<string, string> } }>('/checkout/customer', {
      method: 'POST',
      body: JSON.stringify({ cart_id: cartId, customer }),
    }),

  saveAddress: (cartId: string, shippingAddress: CheckoutAddress, billingSameAsShipping: boolean, billingAddress?: CheckoutAddress | null) =>
    sellqoFetch<{ success: boolean; data: unknown; error?: { code: string; message: string; fields?: Record<string, string> } }>('/checkout/address', {
      method: 'POST',
      body: JSON.stringify({
        cart_id: cartId,
        shipping_address: shippingAddress,
        billing_same_as_shipping: billingSameAsShipping,
        billing_address: billingSameAsShipping ? null : billingAddress,
      }),
    }),

  selectShipping: (cartId: string, shippingMethodId: string) =>
    sellqoFetch<{ success: boolean; data: { shipping_cost: number; total: number } }>('/checkout/shipping', {
      method: 'POST',
      body: JSON.stringify({ cart_id: cartId, shipping_method_id: shippingMethodId }),
    }),

  getCart: (cartId: string) => sellqoFetch<unknown>(`/cart/${cartId}`),

  applyGiftCard: (cartId: string, code: string) =>
    sellqoFetch<unknown>('/cart_apply_gift_card', { method: 'POST', body: JSON.stringify({ cart_id: cartId, code }) }),

  removeGiftCard: (cartId: string) =>
    sellqoFetch<unknown>('/cart_remove_gift_card', { method: 'POST', body: JSON.stringify({ cart_id: cartId }) }),

  complete: (cartId: string, paymentMethodId: string, expectedDue?: number) =>
    sellqoFetch<{ success: boolean; data: CheckoutCompleteResponse }>('/checkout/complete', {
      method: 'POST',
      body: JSON.stringify({
        cart_id: cartId,
        payment_method_id: paymentMethodId,
        success_url: SUCCESS_URL,
        cancel_url: CANCEL_URL,
        ...(expectedDue != null ? { expected_due: expectedDue } : {}),
      }),
    }),

  applyDiscount: (cartId: string, code: string) =>
    sellqoFetch<{
      cart_id?: string;
      currency?: string;
      subtotal?: number;
      shipping_cost?: number;
      applied_discounts?: Array<{ code: string; description?: string; amount: number }>;
      discount_total?: number;
      total?: number;
    }>('/checkout/discount', {
      method: 'POST',
      body: JSON.stringify({ cart_id: cartId, discount_code: code }),
    }),

  removeDiscount: (cartId: string) =>
    sellqoFetch<{ success: boolean }>('/checkout/discount', {
      method: 'DELETE',
      body: JSON.stringify({ cart_id: cartId }),
    }),

  getOrderBySession: (stripeSessionId: string) =>
    sellqoFetch<{ success: boolean; data: any }>(`/checkout/order?stripe_session_id=${encodeURIComponent(stripeSessionId)}`),

  // NOTE: underscore path — the proxy fallback maps '/get_shipping_countries' → action 'get_shipping_countries'
  getShippingCountries: () =>
    sellqoFetch<{
      success?: boolean;
      data?: { countries?: string[]; unrestricted?: boolean; default_country?: string | null };
      countries?: string[];
      unrestricted?: boolean;
      default_country?: string | null;
    }>('/get_shipping_countries', {
      method: 'POST',
      body: JSON.stringify({}),
    }),

  // NOTE: underscore path — the proxy fallback maps '/checkout/validate_vat' → action 'checkout_validate_vat'
  validateVat: (vatNumber: string) =>
    sellqoFetch<{
      valid?: boolean;
      company_name?: string | null;
      address?: string | null;
      country_code?: string;
      cached?: boolean;
      success?: boolean;
      error?: { code: string; message: string };
    }>('/checkout/validate_vat', {
      method: 'POST',
      body: JSON.stringify({ vat_number: vatNumber }),
    }),
};
