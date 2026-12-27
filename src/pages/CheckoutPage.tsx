
import React, { useState } from 'react';
import { Minus, Plus, ShieldCheck, ShoppingBag, Trash2 } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { OrderRecord } from '../types/fuelbite';
import { SmartImage } from '../components/SmartImage';

type PaymentChoice = 'upi' | 'card' | 'netbanking' | 'cod';

interface RazorpayOrderResponse {
  razorpayOrderId: string;
  amount: number;
  currency: string;
  keyId: string;
}

interface RazorpayPaymentResponse {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

interface RazorpayFailureResponse {
  error?: {
    description?: string;
    reason?: string;
  };
}

interface RazorpayOptions {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  prefill: {
    name: string;
    email: string;
    contact: string;
  };
  theme: {
    color: string;
  };
  handler: (response: RazorpayPaymentResponse) => void;
  modal: {
    ondismiss: () => void;
  };
}

interface RazorpayInstance {
  open: () => void;
  on: (
    event: 'payment.failed',
    callback: (response: RazorpayFailureResponse) => void
  ) => void;
}

interface RazorpayConstructor {
  new (options: RazorpayOptions): RazorpayInstance;
}

declare global {
  interface Window {
    Razorpay?: RazorpayConstructor;
  }
}

const loadRazorpayScript = (): Promise<boolean> => {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }

    const existingScript = document.querySelector(
      'script[src="https://checkout.razorpay.com/v1/checkout.js"]'
    );

    if (existingScript) {
      existingScript.addEventListener('load', () => resolve(true), {
        once: true,
      });
      existingScript.addEventListener('error', () => resolve(false), {
        once: true,
      });
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;

    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);

    document.body.appendChild(script);
  });
};

const PAYMENT_OPTIONS: Array<{
  value: PaymentChoice;
  title: string;
  sub: string;
  labelForOrder: string;
  highlightSub?: boolean;
}> = [
  {
    value: 'upi',
    title: 'UPI (GPay / PhonePe)',
    sub: 'Instant • Zero extra fee',
    labelForOrder: 'Paid via UPI',
    highlightSub: true,
  },
  {
    value: 'card',
    title: 'Credit / Debit Card',
    sub: 'Visa, Mastercard, RuPay',
    labelForOrder: 'Paid via Card',
  },
  {
    value: 'netbanking',
    title: 'Net Banking',
    sub: 'HDFC, ICICI, SBI, Axis',
    labelForOrder: 'Paid via Net Banking',
  },
  {
    value: 'cod',
    title: 'Cash on Delivery',
    sub: 'Pay at doorstep',
    labelForOrder: 'Cash on Delivery',
  },
];

// Keep demo mode enabled until Razorpay support resolves the issue.
const DEMO_PAYMENT_MODE = true;

export const CheckoutPage: React.FC = () => {
  const {
    cart,
    cartCount,
    cartSubtotal,
    updateCartQty,
    removeFromCart,
    navigate,
    placeOrder,
    createDemoPayment,
    createPaymentOrder,
    verifyPayment,
    profile,
    addresses,
  } = useStore();

  const defaultAddr = addresses.find((a) => a.isDefault) || addresses[0];

  const [fullName, setFullName] = useState(defaultAddr?.name || profile.name);
  const [phone, setPhone] = useState(
    profile.phone.replace(/\D/g, '').slice(-10) || '9876543210'
  );
  const [email, setEmail] = useState(profile.email);
  const [street, setStreet] = useState(defaultAddr?.street || '');
  const [city, setCity] = useState(defaultAddr?.city || 'Bengaluru');
  const [stateCode, setStateCode] = useState(defaultAddr?.state || 'KA');
  const [pinCode, setPinCode] = useState(defaultAddr?.pinCode || '560038');
  const [payment, setPayment] = useState<PaymentChoice>('upi');

  const [couponInput, setCouponInput] = useState('');
  const [discountPct, setDiscountPct] = useState(0);
  const [couponMsg, setCouponMsg] = useState<{
    text: string;
    valid: boolean;
  } | null>(null);

  const [confirmedOrder, setConfirmedOrder] =
    useState<OrderRecord | null>(null);
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  const [checkoutError, setCheckoutError] = useState('');

  const delivery =
    cartSubtotal === 0 || cartSubtotal >= 999 ? 0 : 79;

  const discount = Math.round(cartSubtotal * discountPct);
  const finalTotal = cartSubtotal + delivery - discount;

  const applyCoupon = () => {
    const code = couponInput.trim().toUpperCase();

    if (code !== 'FUEL15') {
      setDiscountPct(0);
      setCouponMsg({
        text: 'Invalid code. Try FUEL15.',
        valid: false,
      });
      return;
    }

    if (cartSubtotal < 4000) {
      setDiscountPct(0);
      setCouponMsg({
        text: 'FUEL15 requires a minimum subtotal of ₹4,000.',
        valid: false,
      });
      return;
    }

    setDiscountPct(0.15);
    setCouponMsg({
      text: 'FUEL15 applied — 15% off!',
      valid: true,
    });
  };

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();

    if (cart.length === 0 || isPlacingOrder) return;

    setCheckoutError('');

    if (discountPct > 0 && cartSubtotal < 4000) {
      setDiscountPct(0);
      setCouponMsg({
        text: 'FUEL15 requires a minimum subtotal of ₹4,000.',
        valid: false,
      });
      return;
    }

    const chosen = PAYMENT_OPTIONS.find((o) => o.value === payment);

    const orderPayload = {
      customerName: fullName.trim(),
      phone: phone.trim(),
      email: email.trim(),
      street: street.trim(),
      city: city.trim(),
      state: stateCode,
      pinCode: pinCode.trim(),
      paymentMethod: chosen?.labelForOrder || 'Paid via UPI',
      couponCode:
        discountPct > 0 ? couponInput.trim().toUpperCase() : '',
    };

    try {
      setIsPlacingOrder(true);

      // CASH ON DELIVERY: Use the existing order flow.
      if (payment === 'cod') {
        const created = await placeOrder(orderPayload);
        setConfirmedOrder(created);
        setIsPlacingOrder(false);
        return;
      }
      // DEMO PAYMENT: No real money is collected.
      if (DEMO_PAYMENT_MODE) {
        const demoOrder = await createDemoPayment(orderPayload);

        setConfirmedOrder(demoOrder);
        setCheckoutError('');
        setIsPlacingOrder(false);
        return;
      }

      // ONLINE PAYMENT: Load Razorpay Checkout.
      const scriptLoaded = await loadRazorpayScript();

      if (!scriptLoaded || !window.Razorpay) {
        throw new Error(
          'Unable to load the payment gateway. Please check your internet connection and try again.'
        );
      }

      // Ask backend to create a Razorpay order.
      const paymentOrder: RazorpayOrderResponse =
        await createPaymentOrder(orderPayload);

      if (
        !paymentOrder.razorpayOrderId ||
        !paymentOrder.keyId ||
        !paymentOrder.amount
      ) {
        throw new Error('Invalid payment order received from the server.');
      }

      const options: RazorpayOptions = {
        key: paymentOrder.keyId,
        amount: paymentOrder.amount,
        currency: paymentOrder.currency,
        name: 'FUELBITE',
        description: 'Fuel your cravings. Power your grind.',
        order_id: paymentOrder.razorpayOrderId,

        prefill: {
          name: fullName.trim(),
          email: email.trim(),
          contact: phone.trim(),
        },

        theme: {
          color: '#C7F36B',
        },

        // Only confirm the order after server-side verification.
        handler: async (response) => {
          try {
            const verifiedOrder = await verifyPayment({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });

            setConfirmedOrder(verifiedOrder);
            setCheckoutError('');
          } catch (error) {
            setCheckoutError(
              error instanceof Error
                ? error.message
                : 'Payment verification failed. Please contact support before trying again.'
            );
          } finally {
            setIsPlacingOrder(false);
          }
        },

        modal: {
          ondismiss: () => {
            setIsPlacingOrder(false);
            setCheckoutError(
              'Payment was cancelled. Your order has not been confirmed.'
            );
          },
        },
      };

      const razorpay = new window.Razorpay(options);

      razorpay.on('payment.failed', (response) => {
        setIsPlacingOrder(false);
        setCheckoutError(
          response.error?.description ||
            'Payment failed. Please try again.'
        );
      });

      razorpay.open();
    } catch (error) {
      setCheckoutError(
        error instanceof Error
          ? error.message
          : 'Unable to place your order. Please try again.'
      );
      setIsPlacingOrder(false);
    }
  };

  return (
    <main className="min-h-screen py-8 md:py-12 pb-28 lg:pb-12">
      <div className="max-w-[1360px] mx-auto px-4 md:px-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

        {/* LEFT: Shopping Bag + Delivery Form + Payment */}
        <div className="lg:col-span-7 flex flex-col gap-8">

          {/* Order Confirmation */}
          {confirmedOrder && (
            <section className="bg-surface-container-low border border-primary rounded-md p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex flex-col gap-1.5">
                <span className="font-mono text-[11px] font-semibold text-primary uppercase">
                  ORDER #{confirmedOrder.id} CONFIRMED
                </span>
                <h2 className="font-headline text-[24px] uppercase text-on-surface">
                  Dispatching within 24 hours to {confirmedOrder.city}.
                </h2>
                <p className="font-body text-[13px] text-on-surface-variant">
                  Total: ₹{confirmedOrder.total.toLocaleString('en-IN')} •{' '}
                  {confirmedOrder.paymentMethod}
                </p>
              </div>

              <button
                type="button"
                onClick={() => navigate('account', { accountTab: 'orders' })}
                className="bg-primary text-on-primary font-label text-[12px] font-bold uppercase tracking-wider px-5 py-3 rounded hover:bg-warm-white hover:text-midnight transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Track Order
              </button>
            </section>
          )}

          {/* Checkout Error */}
          {checkoutError && (
            <div
              role="alert"
              className="bg-surface border border-error text-error rounded-md p-4 text-sm"
            >
              {checkoutError}
            </div>
          )}

          {/* 1. Shopping Bag */}
          <section className="bg-surface-container-low border border-outline-variant rounded-md p-5 sm:p-6 flex flex-col gap-5">
            <div className="flex items-center justify-between border-b border-outline-variant pb-3">
              <h1 className="font-headline text-[24px] sm:text-[28px] font-extrabold uppercase text-on-surface">
                1. Your Fuel Bag
              </h1>
              <span className="font-mono text-[11px] font-semibold text-primary uppercase tabular-nums">
                {cartCount} {cartCount === 1 ? 'ITEM' : 'ITEMS'}
              </span>
            </div>

            {cart.length === 0 ? (
              <div className="py-8 text-center flex flex-col items-center gap-3">
                <ShoppingBag className="w-9 h-9 text-outline" aria-hidden="true" />
                <p className="font-body text-[14px] text-on-surface-variant">
                  Your Fuel Bag is empty.
                </p>
                <button
                  type="button"
                  onClick={() => navigate('shop', { category: 'all' })}
                  className="bg-primary text-on-primary font-label text-[12px] font-bold uppercase px-5 py-2.5 rounded hover:bg-warm-white hover:text-midnight transition-colors cursor-pointer"
                >
                  Browse Products
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                {cart.map((item) => (
                  <div
                    key={`${item.id}-${item.variant}`}
                    className="bg-surface border border-outline-variant rounded p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <SmartImage
                        src={item.img}
                        alt={item.name}
                        className="w-16 h-16 rounded object-cover border border-outline-variant shrink-0"
                      />
                      <div className="min-w-0">
                        <h3 className="font-title text-[16px] font-semibold text-on-surface truncate">
                          {item.name}
                        </h3>
                        <p className="font-body text-[12px] text-on-surface-variant truncate">
                          {item.variant}
                        </p>
                        <p className="font-mono text-[11px] text-primary tabular-nums mt-1">
                          ₹{item.price.toLocaleString('en-IN')} each
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0">
                      <div className="inline-flex items-center border border-outline-variant rounded bg-surface-container-low">
                        <button
                          type="button"
                          aria-label={`Decrease quantity of ${item.name}`}
                          onClick={() =>
                            updateCartQty(item.id, item.variant, -1)
                          }
                          className="w-8 h-8 flex items-center justify-center text-on-surface hover:text-primary cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                        <span className="w-8 text-center font-mono text-[12px] tabular-nums">
                          {item.qty}
                        </span>
                        <button
                          type="button"
                          aria-label={`Increase quantity of ${item.name}`}
                          onClick={() =>
                            updateCartQty(item.id, item.variant, 1)
                          }
                          className="w-8 h-8 flex items-center justify-center text-on-surface hover:text-primary cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>

                      <span className="font-mono text-[14px] text-on-surface tabular-nums min-w-[72px] text-right">
                        ₹{(item.price * item.qty).toLocaleString('en-IN')}
                      </span>

                      <button
                        type="button"
                        aria-label={`Remove ${item.name}`}
                        onClick={() =>
                          removeFromCart(item.id, item.variant)
                        }
                        className="text-outline hover:text-error p-1 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* 2. Delivery Details + 3. Payment */}
          <section className="bg-surface-container-low border border-outline-variant rounded-md p-5 sm:p-6 flex flex-col gap-5">
            <h2 className="font-headline text-[24px] sm:text-[28px] font-extrabold uppercase text-on-surface border-b border-outline-variant pb-3">
              2. Delivery Details (India)
            </h2>

            <form
              id="checkout-form"
              onSubmit={handleCheckout}
              className="grid grid-cols-1 sm:grid-cols-2 gap-4"
            >
              <label className="flex flex-col gap-1.5 sm:col-span-2">
                <span className="font-label text-[12px] font-bold uppercase tracking-wider text-on-surface">
                  Full Name
                </span>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Rohan Kulkarni"
                  className="w-full bg-surface border border-outline-variant rounded px-4 py-3 text-[14px] text-on-surface placeholder:text-outline focus:border-primary focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-[12px] font-bold uppercase tracking-wider text-on-surface">
                  Mobile Number
                </span>
                <input
                  type="tel"
                  required
                  pattern="[0-9]{10}"
                  maxLength={10}
                  inputMode="numeric"
                  value={phone}
                  onChange={(e) =>
                    setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))
                  }
                  placeholder="9876543210"
                  className="w-full bg-surface border border-outline-variant rounded px-4 py-3 text-[14px] text-on-surface placeholder:text-outline focus:border-primary focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-[12px] font-bold uppercase tracking-wider text-on-surface">
                  Email Address
                </span>
                <input
                  type="email"
                  required
                  inputMode="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="rohan@fuelbite.in"
                  className="w-full bg-surface border border-outline-variant rounded px-4 py-3 text-[14px] text-on-surface placeholder:text-outline focus:border-primary focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1.5 sm:col-span-2">
                <span className="font-label text-[12px] font-bold uppercase tracking-wider text-on-surface">
                  House / Flat &amp; Street Address
                </span>
                <input
                  type="text"
                  required
                  value={street}
                  onChange={(e) => setStreet(e.target.value)}
                  placeholder="402, Indiranagar 12th Main, HAL 2nd Stage"
                  className="w-full bg-surface border border-outline-variant rounded px-4 py-3 text-[14px] text-on-surface placeholder:text-outline focus:border-primary focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-[12px] font-bold uppercase tracking-wider text-on-surface">
                  City
                </span>
                <input
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Bengaluru"
                  className="w-full bg-surface border border-outline-variant rounded px-4 py-3 text-[14px] text-on-surface placeholder:text-outline focus:border-primary focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-[12px] font-bold uppercase tracking-wider text-on-surface">
                  State
                </span>
                <select
                  required
                  value={stateCode}
                  onChange={(e) => setStateCode(e.target.value)}
                  className="w-full bg-surface border border-outline-variant rounded px-4 py-3 text-[14px] text-on-surface focus:border-primary focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"
                >
                  <option value="KA">Karnataka</option>
                  <option value="MH">Maharashtra</option>
                  <option value="DL">Delhi NCR</option>
                  <option value="TN">Tamil Nadu</option>
                  <option value="TS">Telangana</option>
                  <option value="KL">Kerala</option>
                </select>
              </label>

              <label className="flex flex-col gap-1.5 sm:col-span-2">
                <span className="font-label text-[12px] font-bold uppercase tracking-wider text-on-surface">
                  PIN Code
                </span>
                <input
                  type="text"
                  required
                  pattern="[0-9]{6}"
                  maxLength={6}
                  inputMode="numeric"
                  value={pinCode}
                  onChange={(e) =>
                    setPinCode(e.target.value.replace(/\D/g, '').slice(0, 6))
                  }
                  placeholder="560038"
                  className="w-full bg-surface border border-outline-variant rounded px-4 py-3 text-[14px] text-on-surface placeholder:text-outline focus:border-primary focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"
                />
              </label>

              {/* 3. Payment Method */}
              <div className="sm:col-span-2 pt-4 border-t border-outline-variant flex flex-col gap-3">
                <h2 className="font-headline text-[24px] sm:text-[28px] font-extrabold uppercase text-on-surface">
                  3. Payment Method
                </h2>
                                <div className="rounded-md border border-yellow-500/40 bg-yellow-500/10 p-4">
                  <p className="text-sm font-bold text-yellow-400">
                    DEMO PAYMENT MODE
                  </p>
                  <p className="text-xs text-on-surface-variant mt-1">
                    UPI, Card and Net Banking orders are currently simulated.
                    No real money will be charged or collected. This is for
                    demonstration purposes only.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {PAYMENT_OPTIONS.map((opt) => {
                    const active = payment === opt.value;

                    return (
                      <label
                        key={opt.value}
                        className={`flex items-center gap-3 p-3.5 rounded bg-surface border cursor-pointer transition-colors ${
                          active
                            ? 'border-primary'
                            : 'border-outline-variant hover:border-primary'
                        }`}
                      >
                        <input
                          type="radio"
                          name="payment"
                          value={opt.value}
                          checked={active}
                          onChange={() => setPayment(opt.value)}
                          className="text-primary focus:ring-primary accent-[#C7F36B]"
                        />
                        <div>
                          <p className="font-title text-[15px] font-semibold text-on-surface">
                            {opt.title}
                          </p>
                          <p
                            className={`font-body text-[12px] ${
                              opt.highlightSub
                                ? 'text-primary'
                                : 'text-on-surface-variant'
                            }`}
                          >
                            {opt.sub}
                          </p>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Desktop Submit Button */}
              <div className="hidden lg:block sm:col-span-2 pt-2">
                <button
                  type="submit"
                  disabled={cart.length === 0 || isPlacingOrder}
                  className="w-full bg-primary text-on-primary font-label text-[14px] font-bold uppercase tracking-wider py-4 rounded hover:bg-warm-white hover:text-midnight transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                >
                  {isPlacingOrder
                    ? 'Processing Payment...'
                    : `Place Order • ₹${finalTotal.toLocaleString('en-IN')}`}
                </button>
              </div>
            </form>
          </section>
        </div>

        {/* RIGHT: Order Summary */}
        <aside className="lg:col-span-5 lg:sticky lg:top-24 bg-surface-container-low border border-outline-variant rounded-md p-6 flex flex-col gap-6">
          <h2 className="font-headline text-[28px] font-extrabold uppercase text-on-surface border-b border-outline-variant pb-3">
            Order Summary
          </h2>

          {/* Coupon Entry */}
          <div className="flex flex-col gap-2">
            <label
              htmlFor="coupon-input"
              className="font-label text-[12px] font-bold uppercase tracking-wider text-on-surface-variant"
            >
              Discount Code
            </label>

            <div className="flex gap-2">
              <input
                id="coupon-input"
                type="text"
                value={couponInput}
                onChange={(e) => {
                  setCouponInput(e.target.value);
                  setDiscountPct(0);
                  setCouponMsg(null);
                }}
                placeholder="Enter FUEL15"
                className="flex-1 bg-surface border border-outline-variant rounded px-3.5 py-2.5 text-[14px] text-on-surface placeholder:text-outline uppercase focus:border-primary focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"
              />

              <button
                type="button"
                onClick={applyCoupon}
                className="bg-surface border border-outline-variant text-on-surface hover:border-primary hover:text-primary font-label text-[12px] font-bold uppercase px-4 py-2.5 rounded transition-colors cursor-pointer"
              >
                Apply
              </button>
            </div>

            {couponMsg && (
              <p
                className={`font-mono text-[11px] font-semibold uppercase ${
                  couponMsg.valid ? 'text-primary' : 'text-error'
                }`}
              >
                {couponMsg.text}
              </p>
            )}
          </div>

          {/* Price Breakdown */}
          <div className="flex flex-col gap-3 border-t border-outline-variant pt-4">
            <div className="flex justify-between font-body text-[14px] text-on-surface-variant">
              <span>Subtotal</span>
              <span className="font-mono tabular-nums text-on-surface">
                ₹{cartSubtotal.toLocaleString('en-IN')}
              </span>
            </div>

            <div className="flex justify-between font-body text-[14px] text-on-surface-variant">
              <span>Delivery Charges</span>
              <span className="font-mono tabular-nums text-primary">
                {delivery === 0 ? 'FREE' : `₹${delivery}`}
              </span>
            </div>

            <div className="flex justify-between font-body text-[14px] text-secondary">
              <span>Discount</span>
              <span className="font-mono tabular-nums">
                {discount > 0
                  ? `-₹${discount.toLocaleString('en-IN')}`
                  : '₹0'}
              </span>
            </div>

            <div className="flex justify-between items-center pt-3 border-t border-outline-variant">
              <span className="font-label text-[14px] font-bold uppercase text-on-surface">
                Final Total
              </span>
              <span className="font-display text-[38px] leading-none font-extrabold text-primary tabular-nums">
                ₹{finalTotal.toLocaleString('en-IN')}
              </span>
            </div>
          </div>

          <div className="bg-surface border border-outline-variant rounded p-4 flex items-center gap-3">
            <ShieldCheck
              className="w-[22px] h-[22px] text-primary shrink-0"
              aria-hidden="true"
            />
            <p className="font-body text-[12px] text-on-surface-variant">
              100% Authentic Batch-Tested Nutrition • Easy 7-Day Returns across India.
            </p>
          </div>
        </aside>
      </div>

      {/* Mobile Sticky Checkout Bar */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-surface border-t border-outline-variant p-3.5 z-40">
        <button
          type="submit"
          form="checkout-form"
          disabled={cart.length === 0 || isPlacingOrder}
          className="w-full bg-primary text-on-primary font-label text-[14px] font-bold uppercase tracking-wider py-3.5 rounded hover:bg-warm-white hover:text-midnight transition-colors disabled:opacity-40 cursor-pointer"
        >
          {isPlacingOrder
            ? 'Processing Payment...'
            : `Place Order • ₹${finalTotal.toLocaleString('en-IN')}`}
        </button>
      </div>
    </main>
  );
};
