"use client";

import { useState, useEffect, Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ShoppingBag,
  Trash2,
  Plus,
  Minus,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  X,
  Ticket,
  Truck,
  RotateCcw,
  Loader2,
  CreditCard,
  MapPin,
  ArrowLeft,
  Heart
} from "lucide-react";
import { useCartStore } from "@/store/useCartStore";
import { useWishlistStore } from "@/store/useWishlistStore";
import {
  calculateShippingFee,
  DEFAULT_SHIPPING_CONFIG,
  type ShippingConfig,
} from "@/utils/shipping";

function CartContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { items, updateQuantity, removeItem, getTotalPrice, getTotalItems, clearCart } = useCartStore();
  const addItemToWishlist = useWishlistStore((state) => state.addItem);

  const [isHydrated, setIsHydrated] = useState(false);
  const [shippingConfig, setShippingConfig] = useState<ShippingConfig>(DEFAULT_SHIPPING_CONFIG);

  // Coupon States
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<any>(null);
  const [discountAmount, setDiscountAmount] = useState(0);
  const [couponError, setCouponError] = useState("");
  const [couponSuccess, setCouponSuccess] = useState("");
  const [isValidatingCoupon, setIsValidatingCoupon] = useState(false);
  const [availableCoupons, setAvailableCoupons] = useState<any[]>([]);

  // Checkout Modal States
  const [isCheckoutModalOpen, setIsCheckoutModalOpen] = useState(false);
  const [checkoutStep, setCheckoutStep] = useState<"address" | "summary" | "confirmed">("address");
  const [confirmedOrderId, setConfirmedOrderId] = useState<number | null>(null);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [savedAddresses, setSavedAddresses] = useState<string[]>([]);
  const [showNewAddressForm, setShowNewAddressForm] = useState(false);
  const [selectedAddressIndex, setSelectedAddressIndex] = useState<number | null>(null);
  const [fetchingAddress, setFetchingAddress] = useState(false);
  const [checkoutNotice, setCheckoutNotice] = useState<string | null>(null);
  // True when the buyer isn't signed in: they check out as a guest
  const [isGuest, setIsGuest] = useState(false);

  const [newAddress, setNewAddress] = useState({
    fullName: "",
    street: "",
    city: "",
    state: "",
    pincode: "",
    phone: "",
  });

  // Handle URL error notices from PhonePe redirect
  useEffect(() => {
    const err = searchParams.get("error");
    if (err === "payment_failed") {
      setCheckoutNotice("Payment was cancelled or failed on gateway. Please try again.");
    } else if (err === "status_verification_failed") {
      setCheckoutNotice("Could not verify payment status. If money was deducted, check your orders.");
    } else if (err) {
      setCheckoutNotice(`Payment notice: ${err}`);
    }
  }, [searchParams]);

  useEffect(() => {
    setIsHydrated(true);
    fetch("/api/settings/shipping")
      .then((res) => res.json())
      .then((data) => {
        if (data?.success && data?.data) {
          setShippingConfig(data.data);
        }
      })
      .catch(() => {
        // Keep DEFAULT_SHIPPING_CONFIG on network error
      });
  }, []);

  // Fetch available coupons
  useEffect(() => {
    async function fetchCoupons() {
      if (items.length === 0) return;
      try {
        const res = await fetch("/api/coupons", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            items: items.map((i) => ({
              productId: i.productId,
              quantity: i.quantity,
              price: i.price,
              size: i.size,
              color: i.color,
            })),
          }),
        });
        const data = await res.json();
        if (data.success) {
          setAvailableCoupons(data.data || []);
        }
      } catch (e) {
        console.error("Failed to load coupons", e);
      }
    }
    fetchCoupons();
  }, [items]);

  // Apply Coupon Handler
  const handleApplyCoupon = async () => {
    if (!couponInput.trim()) return;
    setIsValidatingCoupon(true);
    setCouponError("");
    setCouponSuccess("");

    try {
      const res = await fetch("/api/coupons/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          couponCode: couponInput.trim().toUpperCase(),
          items: items.map((i) => ({
            productId: i.productId,
            quantity: i.quantity,
            price: i.price,
            size: i.size,
            color: i.color,
          })),
        }),
      });
      const data = await res.json();
      if (data.success) {
        setAppliedCoupon(data.coupon);
        setDiscountAmount(data.discountAmount);
        setCouponSuccess(`Coupon "${data.coupon.code}" applied! Saved ₹${data.discountAmount.toLocaleString("en-IN")}`);
        setCouponInput("");
      } else {
        setCouponError(data.error || "Invalid coupon code.");
      }
    } catch {
      setCouponError("Unable to apply coupon. Please try again.");
    } finally {
      setIsValidatingCoupon(false);
    }
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setDiscountAmount(0);
    setCouponSuccess("");
    setCouponError("");
  };

  const handleSaveToWishlist = (item: any) => {
    addItemToWishlist(item.productId);
    removeItem(item.id);
  };

  // Pricing calculations
  const subtotal = getTotalPrice();
  const domesticShippingFee = calculateShippingFee(subtotal, items.length, shippingConfig);
  const freeShippingRemaining =
    shippingConfig.freeShippingThreshold && shippingConfig.freeShippingThreshold > 0
      ? Math.max(0, shippingConfig.freeShippingThreshold - subtotal)
      : null;
  const orderTotal = Math.max(0, subtotal + domesticShippingFee - discountAmount);

  // Checkout modal initiation
  const handleOpenCheckout = async () => {
    setCheckoutStep("address");
    setConfirmedOrderId(null);
    setCheckoutError(null);
    setIsCheckoutModalOpen(true);
    setFetchingAddress(true);
    try {
      const res = await fetch("/api/profile/address");
      setIsGuest(res.status === 401);
      const data = await res.json();
      if (data.success && data.addresses && data.addresses.length > 0) {
        setSavedAddresses(data.addresses);
        setSelectedAddressIndex(0);
        setShowNewAddressForm(false);
      } else {
        setSavedAddresses([]);
        setShowNewAddressForm(true);
      }
    } catch (e) {
      console.error("Failed to load saved addresses", e);
      setShowNewAddressForm(true);
    } finally {
      setFetchingAddress(false);
    }
  };

  const getResolvedShippingAddress = () => {
    if (showNewAddressForm) {
      // Commas separate the fields, so keep them out of the name
      const name = newAddress.fullName.replace(/,/g, " ").trim();
      const phone = newAddress.phone.replace(/\D/g, "");
      return `Name: ${name}, Street: ${newAddress.street.trim()}, City: ${newAddress.city.trim()}, State: ${newAddress.state.trim()}, Pincode: ${newAddress.pincode.trim()}, Contact: ${phone}`;
    }
    return savedAddresses[selectedAddressIndex || 0] || "";
  };

  const handleProceedToSummary = () => {
    setCheckoutError(null);
    if (showNewAddressForm) {
      if (
        !newAddress.fullName.trim() ||
        !newAddress.street.trim() ||
        !newAddress.city.trim() ||
        !newAddress.state.trim() ||
        !newAddress.pincode.trim() ||
        !newAddress.phone.trim()
      ) {
        alert("Please complete all delivery address fields.");
        return;
      }
      if (!/^[1-9]\d{5}$/.test(newAddress.pincode.trim())) {
        alert("Please enter a valid 6-digit PIN code.");
        return;
      }
      if (!/^[6-9]\d{9}$/.test(newAddress.phone.replace(/\D/g, ""))) {
        alert("Please enter a valid 10-digit mobile number.");
        return;
      }
    } else {
      const addr = savedAddresses[selectedAddressIndex || 0];
      if (!addr) {
        alert("Please select a destination address or add a new one.");
        return;
      }
    }
    setCheckoutStep("summary");
  };

  // Payment trigger (PhonePe Standard Checkout)
  const handleConfirmOrder = async () => {
    setIsProcessingPayment(true);
    setCheckoutError(null);

    const shippingAddress = getResolvedShippingAddress();
    if (!shippingAddress) {
      setCheckoutError("Valid delivery address is required.");
      setIsProcessingPayment(false);
      return;
    }

    try {
      const res = await fetch("/api/checkout/phonepe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items,
          totalAmount: orderTotal,
          shippingAddress,
          couponCode: appliedCoupon?.code || null,
        }),
      });

      const data = await res.json();
      if (!data.success || !data.redirectUrl) {
        setCheckoutError(data.error || "Failed to initiate payment with PhonePe.");
        setIsProcessingPayment(false);
        return;
      }

      // Redirect user directly to PhonePe Gateway
      window.location.href = data.redirectUrl;
    } catch (err: unknown) {
      console.error("Order payment initiation error:", err);
      setCheckoutError("An unexpected error occurred while initiating payment.");
      setIsProcessingPayment(false);
    }
  };

  if (!isHydrated) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    );
  }

  // ── EMPTY CART VIEW ────────────────────────────────────────────────────
  if (items.length === 0) {
    return (
      <div className="min-h-[75vh] flex flex-col items-center justify-center px-4 py-28 text-center bg-background text-on-surface">
        <div className="w-20 h-20 rounded-2xl bg-surface-container flex items-center justify-center mb-6 border border-white/10 shadow-xl">
          <ShoppingBag className="w-8 h-8 text-primary" />
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight mb-2">
          Your cart is empty
        </h1>
        <p className="text-xs sm:text-sm text-secondary max-w-md leading-relaxed mb-8">
          Add a QuadBeam Pro light to get started.
        </p>
        <Link
          href="/#models"
          className="px-8 py-3.5 rounded-xl bg-primary-container text-white font-bold text-xs uppercase tracking-wider shadow-[0_0_24px_rgba(229,26,52,0.45)] hover:bg-tertiary-container transition-all flex items-center gap-2 active:scale-98"
        >
          <span>Shop QuadBeam Pro lights</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-on-surface pt-4 sm:pt-8 pb-24 overflow-x-clip">
      <div className="relative w-full max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-12 py-8">
        
        {/* Ambient Top Glow */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-primary-container/10 rounded-full blur-[140px] pointer-events-none -z-10" />

        {/* Payment Notice Banner */}
        {checkoutNotice && (
          <div className="mb-6 p-4 rounded-xl bg-error-container/20 border border-error/30 text-error flex items-center justify-between text-xs sm:text-sm animate-fadeIn">
            <div className="flex items-center gap-3">
              <AlertTriangle className="w-5 h-5 shrink-0" />
              <span>{checkoutNotice}</span>
            </div>
            <button
              type="button"
              onClick={() => setCheckoutNotice(null)}
              className="p-1 hover:bg-white/10 rounded transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* ── BREADCRUMB & HEADER BAR ────────────────────────────────────── */}
        <div className="flex flex-col gap-4 mb-8">
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-secondary text-sm">
            <Link href="/" className="hover:text-primary transition-colors flex items-center gap-1">
              <ArrowLeft className="w-3.5 h-3.5" /> Home
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-white font-medium" aria-current="page">Cart</span>
          </nav>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
                Your Cart
              </h1>
              <p className="text-sm text-secondary mt-1">
                {getTotalItems()} {getTotalItems() === 1 ? "item" : "items"} · Ships across India
              </p>
            </div>
          </div>

          {/* Domestic Courier Fee Ribbon */}
          <div className="w-full bg-surface-container-low rounded-2xl p-4 sm:p-5 shadow-sm border border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-xl bg-surface-container-high text-primary flex items-center justify-center shrink-0 border border-white/5">
                <Truck className="w-5 h-5 text-primary-container" />
              </div>
              <div>
                <p className="font-bold text-sm text-white">
                  Insured express delivery across India
                </p>
                <p className="text-xs text-secondary">
                  {freeShippingRemaining !== null && freeShippingRemaining > 0 && shippingConfig.flatFee > 0 ? (
                    <>
                      Ships within 24 hours via BlueDart or Delhivery.{" "}
                      <span className="text-emerald-400 font-semibold">
                        Add ₹{freeShippingRemaining.toLocaleString("en-IN")} more for free express shipping.
                      </span>
                    </>
                  ) : freeShippingRemaining === 0 && shippingConfig.freeShippingThreshold ? (
                    <>
                      Ships within 24 hours via BlueDart or Delhivery.{" "}
                      <span className="text-emerald-400 font-semibold">
                        Unlocked free express shipping (orders ₹{shippingConfig.freeShippingThreshold.toLocaleString("en-IN")}+).
                      </span>
                    </>
                  ) : (
                    "Ships within 24 hours via BlueDart or Delhivery."
                  )}
                </p>
              </div>
            </div>
            {domesticShippingFee === 0 ? (
              <div className="text-xs text-emerald-400 font-bold bg-emerald-500/10 px-3 py-1.5 rounded-xl border border-emerald-500/20 self-start sm:self-auto">
                Free Shipping
              </div>
            ) : (
              <div className="text-xs text-primary font-bold bg-surface-container-high px-3 py-1.5 rounded-xl border border-white/5 self-start sm:self-auto">
                Delivery: ₹{shippingConfig.flatFee.toLocaleString("en-IN")}
              </div>
            )}
          </div>
        </div>

        {/* ── MAIN CART GRID (8 Cols Left / 4 Cols Right) ──────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          
          {/* Left Column: Line Items Matrix (8 Cols) */}
          <div className="lg:col-span-8 flex flex-col gap-6">
            <div className="bg-surface-container-low rounded-2xl p-4 sm:p-6 shadow-md border border-white/5 flex flex-col gap-5">
              <div className="flex items-center justify-between pb-3 border-b border-white/5 text-xs text-secondary uppercase tracking-wider font-semibold">
                <span>Items</span>
                <span>{items.length} {items.length === 1 ? "product" : "products"}</span>
              </div>

              {items.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col sm:flex-row gap-5 items-start sm:items-center justify-between p-4 rounded-xl bg-surface-container/60 hover:bg-surface-container transition-colors border border-white/5 group"
                >
                  <div className="flex items-start sm:items-center gap-4 min-w-0 w-full sm:w-auto">
                    <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl bg-surface-container-highest shrink-0 overflow-hidden relative border border-white/5">
                      <Image
                        src={item.image || "/images/quadbeam/quadbeam-pro-01-main.jpg"}
                        alt={item.name}
                        fill
                        sizes="(max-width: 640px) 80px, 96px"
                        className="object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                    <div className="flex flex-col min-w-0">
                      <h3 className="font-bold text-base sm:text-lg text-white line-clamp-2 sm:truncate">
                        {item.name}
                      </h3>
                      <p className="text-xs text-secondary mt-0.5">
                        {item.size || "Standard Kit"}
                        {item.color && ` • ${item.color}`}
                      </p>
                      <div className="text-sm font-bold text-white mt-2">
                        ₹{item.price.toLocaleString("en-IN")} each
                      </div>
                      <div className="flex items-center gap-4 mt-3">
                        <button
                          type="button"
                          onClick={() => handleSaveToWishlist(item)}
                          className="text-secondary hover:text-primary text-xs flex items-center gap-1 transition-colors"
                        >
                          <Heart className="w-3.5 h-3.5" /> Save to wishlist
                        </button>
                        <button
                          type="button"
                          onClick={() => removeItem(item.id)}
                          className="text-secondary hover:text-error text-xs flex items-center gap-1 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" /> Remove
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Quantity Stepper & Line Total */}
                  <div className="flex sm:flex-col items-center sm:items-end justify-between w-full sm:w-auto gap-3 pt-3 sm:pt-0 border-t sm:border-t-0 border-white/5">
                    <div className="flex items-center bg-surface-container-highest rounded-xl p-1 border border-white/10">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.id, -1)}
                        aria-label={`Decrease quantity of ${item.name}`}
                        className="w-9 h-9 flex items-center justify-center text-white hover:bg-surface-container rounded-lg transition-colors"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-8 text-center text-sm font-bold text-white" aria-live="polite" aria-label={`Quantity ${item.quantity}`}>
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.id, 1)}
                        aria-label={`Increase quantity of ${item.name}`}
                        className="w-9 h-9 flex items-center justify-center text-white hover:bg-surface-container rounded-lg transition-colors"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="text-base sm:text-lg font-bold text-primary">
                      ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Clear Cart & Return Links */}
            <div className="flex items-center justify-between text-xs">
              <Link
                href="/#models"
                className="text-secondary hover:text-white transition-colors flex items-center gap-1.5"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Continue shopping</span>
              </Link>
              <button
                type="button"
                onClick={clearCart}
                className="text-secondary hover:text-error transition-colors"
              >
                Clear cart
              </button>
            </div>
          </div>

          {/* Right Column: Order Summary & Coupon (4 Cols) */}
          <div className="lg:col-span-4 flex flex-col gap-6">
            
            {/* Coupon Code Console */}
            <div className="bg-surface-container-low rounded-2xl p-5 shadow-sm border border-white/5 flex flex-col gap-3">
              <div className="flex items-center gap-2 text-xs text-white uppercase tracking-wider font-bold">
                <Ticket className="w-4 h-4 text-primary" />
                <span>Coupon code</span>
              </div>

              {!appliedCoupon ? (
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    placeholder="Enter coupon code"
                    className="flex-1 bg-surface-container-lowest text-white text-xs px-3.5 py-3 rounded-xl border border-white/10 uppercase tracking-wider focus:outline-none focus:border-primary-container"
                  />
                  <button
                    type="button"
                    onClick={handleApplyCoupon}
                    disabled={isValidatingCoupon || !couponInput.trim()}
                    className="px-5 py-3 rounded-xl bg-surface-container-high text-white hover:bg-primary-container transition-all text-xs font-bold uppercase tracking-wider border border-white/10 disabled:opacity-40"
                  >
                    {isValidatingCoupon ? "Checking..." : "Apply"}
                  </button>
                </div>
              ) : (
                <div className="p-3 rounded-xl bg-surface-container-high border border-primary-container/40 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-400" />
                    <div>
                      <span className="text-xs font-bold text-white uppercase">
                        {appliedCoupon.code}
                      </span>
                      <span className="text-[11px] text-emerald-400 block">
                        Saved ₹{discountAmount.toLocaleString("en-IN")}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleRemoveCoupon}
                    className="text-xs text-secondary hover:text-error transition-colors"
                  >
                    Remove
                  </button>
                </div>
              )}

              {couponError && (
                <div className="text-xs text-error">{couponError}</div>
              )}
              {couponSuccess && !appliedCoupon && (
                <div className="text-xs text-emerald-400">{couponSuccess}</div>
              )}

              {/* Quick Coupon Suggestions */}
              {availableCoupons.length > 0 && !appliedCoupon && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {availableCoupons.slice(0, 3).map((c, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setCouponInput(c.code)}
                      className="px-2 py-0.5 rounded bg-surface-container-high text-[11px] text-primary hover:bg-primary-container hover:text-white transition-colors border border-white/5"
                    >
                      +{c.code}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Order Ledger Card */}
            <div className="bg-surface-container-low rounded-2xl p-6 shadow-xl border border-white/5 flex flex-col gap-5">
              <h3 className="font-bold text-base text-white">Order Summary</h3>

              <div className="flex flex-col gap-3 text-xs text-secondary border-b border-white/5 pb-4">
                <div className="flex justify-between items-center">
                  <span>Subtotal</span>
                  <span className="text-white font-bold">
                    ₹{subtotal.toLocaleString("en-IN")}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span>Delivery</span>
                  {domesticShippingFee === 0 ? (
                    <span className="text-emerald-400 font-bold">Free</span>
                  ) : (
                    <span className="text-white font-bold">
                      ₹{domesticShippingFee.toLocaleString("en-IN")}
                    </span>
                  )}
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between items-center text-emerald-400">
                    <span>Coupon discount</span>
                    <span className="font-bold">
                      -₹{discountAmount.toLocaleString("en-IN")}
                    </span>
                  </div>
                )}
                <div className="flex justify-between items-center text-secondary/80">
                  <span>GST (18%)</span>
                  <span>Included</span>
                </div>
              </div>

              {/* Total Row */}
              <div className="flex justify-between items-baseline">
                <span className="font-bold text-base text-white">Total</span>
                <span className="text-2xl font-extrabold text-white">
                  ₹{orderTotal.toLocaleString("en-IN")}
                </span>
              </div>

              {/* Checkout Button */}
              <button
                type="button"
                onClick={handleOpenCheckout}
                className="w-full py-4 px-6 rounded-xl bg-primary-container text-white font-bold text-sm uppercase tracking-wider shadow-[0_0_24px_rgba(229,26,52,0.45)] hover:shadow-[0_0_32px_rgba(229,26,52,0.65)] hover:bg-tertiary-container transition-all flex items-center justify-center gap-2 active:scale-98"
              >
                <span>Proceed to checkout</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              {/* Assurance Trust Badges */}
              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-white/5 text-center">
                <div className="flex flex-col items-center gap-1">
                  <ShieldCheck className="w-4 h-4 text-primary" />
                  <span className="text-[11px] text-secondary">1-Year Warranty</span>
                </div>
                <div className="flex flex-col items-center gap-1">
                  <CreditCard className="w-4 h-4 text-primary" />
                  <span className="text-[11px] text-secondary">256-Bit SSL</span>
                </div>
              </div>

            </div>

          </div>

        </div>

      </div>

      {/* ── CHECKOUT ADDRESS & PAYMENT MODAL ──────────────────────────────── */}
      {isCheckoutModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="relative max-w-lg w-full bg-surface-container-low rounded-2xl p-6 sm:p-8 border border-white/10 shadow-2xl animate-fadeIn max-h-[90vh] overflow-y-auto">
            <button
              type="button"
              onClick={() => setIsCheckoutModalOpen(false)}
              className="absolute top-4 right-4 p-2 text-secondary hover:text-white rounded-lg transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {/* ── STEP 1: DELIVERY COORDINATES ──────────────────────────────── */}
            {checkoutStep === "address" && (
              <>
                <div className="flex items-center gap-2 mb-6">
                  <div className="p-2 rounded-xl bg-surface-container-high text-primary border border-white/5">
                    <MapPin className="w-5 h-5 text-primary-container" />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg text-white">Delivery Address</h3>
                    <p className="text-xs text-secondary">
                      Where should we deliver your order? (India only)
                    </p>
                  </div>
                </div>

                {isGuest && !fetchingAddress && (
                  <div className="mb-4 p-3 rounded-xl bg-surface-container border border-white/10 text-xs text-secondary leading-relaxed">
                    You&apos;re checking out as a guest, no account needed. After payment you&apos;ll get a link to
                    your order page, so please save it.{" "}
                    <a href="/login?redirect=/cart" className="text-white underline hover:text-primary">
                      Sign in instead
                    </a>
                  </div>
                )}

                {fetchingAddress ? (
                  <div className="py-12 flex justify-center">
                    <Loader2 className="w-6 h-6 text-primary animate-spin" />
                  </div>
                ) : (
                  <div className="flex flex-col gap-4">
                    {savedAddresses.length > 0 && !showNewAddressForm && (
                      <div className="flex flex-col gap-3">
                        <span className="text-xs text-white uppercase tracking-wider font-semibold">
                          Saved Delivery Addresses
                        </span>
                        {savedAddresses.map((addr, idx) => (
                          <label
                            key={idx}
                            onClick={() => setSelectedAddressIndex(idx)}
                            className={`p-3.5 rounded-xl border cursor-pointer transition-all flex items-start gap-3 ${
                              selectedAddressIndex === idx
                                ? "bg-surface-container-high border-primary-container"
                                : "bg-surface-container border-white/5 hover:border-white/20"
                            }`}
                          >
                            <input
                              type="radio"
                              name="savedAddress"
                              checked={selectedAddressIndex === idx}
                              onChange={() => setSelectedAddressIndex(idx)}
                              className="accent-primary-container mt-1"
                            />
                            <span className="text-xs text-secondary leading-relaxed">
                              {addr}
                            </span>
                          </label>
                        ))}
                        <button
                          type="button"
                          onClick={() => setShowNewAddressForm(true)}
                          className="text-primary hover:underline text-xs font-semibold text-left mt-1 cursor-pointer"
                        >
                          + Add New Delivery Address
                        </button>
                      </div>
                    )}

                    {showNewAddressForm && (
                      <div className="flex flex-col gap-3">
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-white uppercase tracking-wider font-semibold">
                            Enter Delivery Address
                          </span>
                          {savedAddresses.length > 0 && (
                            <button
                              type="button"
                              onClick={() => setShowNewAddressForm(false)}
                              className="text-xs text-primary hover:underline cursor-pointer"
                            >
                              Use Saved Address
                            </button>
                          )}
                        </div>

                        <input
                          type="text"
                          placeholder="Full name"
                          value={newAddress.fullName}
                          onChange={(e) => setNewAddress({ ...newAddress, fullName: e.target.value })}
                          className="w-full bg-surface-container-lowest text-white text-xs px-3.5 py-2.5 rounded-xl border border-white/10"
                        />
                        <input
                          type="text"
                          placeholder="Street address"
                          value={newAddress.street}
                          onChange={(e) => setNewAddress({ ...newAddress, street: e.target.value })}
                          className="w-full bg-surface-container-lowest text-white text-xs px-3.5 py-2.5 rounded-xl border border-white/10"
                        />
                        <div className="grid grid-cols-2 gap-2">
                          <input
                            type="text"
                            placeholder="City"
                            value={newAddress.city}
                            onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })}
                            className="bg-surface-container-lowest text-white text-xs px-3.5 py-2.5 rounded-xl border border-white/10"
                          />
                          <input
                            type="text"
                            placeholder="State"
                            value={newAddress.state}
                            onChange={(e) => setNewAddress({ ...newAddress, state: e.target.value })}
                            className="bg-surface-container-lowest text-white text-xs px-3.5 py-2.5 rounded-xl border border-white/10"
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <input
                            type="text"
                            placeholder="PIN Code"
                            inputMode="numeric"
                            maxLength={6}
                            value={newAddress.pincode}
                            onChange={(e) => setNewAddress({ ...newAddress, pincode: e.target.value })}
                            className="bg-surface-container-lowest text-white text-xs px-3.5 py-2.5 rounded-xl border border-white/10"
                          />
                          <input
                            type="tel"
                            placeholder="Mobile number"
                            inputMode="numeric"
                            maxLength={10}
                            value={newAddress.phone}
                            onChange={(e) => setNewAddress({ ...newAddress, phone: e.target.value })}
                            className="bg-surface-container-lowest text-white text-xs px-3.5 py-2.5 rounded-xl border border-white/10"
                          />
                        </div>
                      </div>
                    )}

                    {/* Total and Summary Button */}
                    <div className="mt-4 pt-4 border-t border-white/10 flex flex-col gap-3">
                      <div className="flex justify-between items-center">
                        <span className="text-xs text-secondary">Payable Value:</span>
                        <span className="text-xl font-extrabold text-white">
                          ₹{orderTotal.toLocaleString("en-IN")}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={handleProceedToSummary}
                        className="w-full py-3.5 rounded-xl bg-primary-container text-white font-bold text-sm uppercase tracking-wider shadow-[0_0_24px_rgba(229,26,52,0.45)] hover:bg-tertiary-container transition-all flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <span>Review order</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}

            {/* ── STEP 2: ORDER SUMMARY & REVIEW ────────────────────────────── */}
            {checkoutStep === "summary" && (
              <div className="space-y-5 animate-fadeIn">
                <div className="flex items-center gap-2 mb-2">
                  <div className="p-2 rounded-xl bg-surface-container-high text-primary border border-white/5">
                    <ShieldCheck className="w-5 h-5 text-primary-container" />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg text-white">Order Summary</h3>
                    <p className="text-xs text-secondary">
                      Review equipment manifest and delivery coordinates
                    </p>
                  </div>
                </div>

                {/* Items Manifest */}
                <div className="space-y-2">
                  <div className="flex justify-between items-center text-[11px] text-white/50 uppercase tracking-wider font-semibold">
                    <span>Items ({items.reduce((s, i) => s + i.quantity, 0)})</span>
                  </div>
                  <div className="max-h-40 overflow-y-auto space-y-2 pr-1">
                    {items.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between p-2.5 rounded-xl bg-surface-container border border-white/5 gap-3"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-10 h-10 rounded-lg bg-surface-container-highest shrink-0 overflow-hidden relative border border-white/5">
                            <Image
                              src={item.image || "/images/quadbeam/quadbeam-pro-01-main.jpg"}
                              alt={item.name}
                              fill
                              sizes="40px"
                              className="object-cover"
                            />
                          </div>
                          <div className="min-w-0">
                            <h4 className="text-xs font-bold text-white truncate">{item.name}</h4>
                            <p className="text-[11px] text-secondary mt-0.5">
                              {item.size || "Standard Kit"} • Qty: {item.quantity}
                            </p>
                          </div>
                        </div>
                        <span className="text-xs font-bold text-white shrink-0">
                          ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Destination Address Preview */}
                <div className="p-3.5 rounded-xl bg-surface-container border border-white/5 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] text-primary flex items-center gap-1 font-semibold uppercase tracking-wider">
                      <MapPin className="w-3.5 h-3.5" /> Destination Coordinates
                    </span>
                    <button
                      type="button"
                      onClick={() => setCheckoutStep("address")}
                      className="text-[11px] text-primary-container hover:underline cursor-pointer"
                    >
                      Change Address
                    </button>
                  </div>
                  <p className="text-xs text-secondary leading-relaxed font-sans">
                    {getResolvedShippingAddress()}
                  </p>
                </div>

                {/* Cost Breakdown */}
                <div className="space-y-2 p-3.5 rounded-xl bg-surface-container border border-white/5 text-xs">
                  <div className="flex justify-between text-secondary">
                    <span>Subtotal</span>
                    <span>₹{subtotal.toLocaleString("en-IN")}</span>
                  </div>
                  <div className="flex justify-between text-secondary">
                    <span>Delivery</span>
                    {domesticShippingFee === 0 ? (
                      <span className="text-emerald-400 font-bold">Free</span>
                    ) : (
                      <span className="text-white">₹{domesticShippingFee.toLocaleString("en-IN")}</span>
                    )}
                  </div>
                  {discountAmount > 0 && (
                    <div className="flex justify-between text-emerald-400 font-semibold">
                      <span>Studio Voucher ({appliedCoupon?.code})</span>
                      <span>-₹{discountAmount.toLocaleString("en-IN")}</span>
                    </div>
                  )}
                  <div className="border-t border-white/10 pt-2 flex justify-between text-sm font-bold text-white">
                    <span>Total to pay</span>
                    <span className="text-primary text-base font-extrabold">
                      ₹{orderTotal.toLocaleString("en-IN")}
                    </span>
                  </div>
                </div>

                {/* Secure Gateway Banner */}
                <div className="p-2.5 rounded-xl bg-surface-container border border-white/5 text-white/70 text-[11px] flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 shrink-0 text-emerald-400" />
                  <span>Secure encrypted transaction powered by PhonePe</span>
                </div>

                {/* Error Banner */}
                {checkoutError && (
                  <div className="p-3 rounded-xl bg-error-container/20 border border-error/30 text-error text-xs flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    <span>{checkoutError}</span>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="flex items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setCheckoutStep("address")}
                    className="px-4 py-3 rounded-xl bg-surface-container hover:bg-surface-container-high text-secondary hover:text-white text-xs transition-colors cursor-pointer"
                  >
                    ← Back
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmOrder}
                    disabled={isProcessingPayment}
                    className="flex-1 py-3.5 rounded-xl bg-primary-container text-white font-bold text-xs uppercase tracking-wider shadow-[0_0_24px_rgba(229,26,52,0.45)] hover:bg-tertiary-container transition-all flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
                  >
                    {isProcessingPayment ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Redirecting to PhonePe...</span>
                      </>
                    ) : (
                      <>
                        <span>Proceed to Payment (PhonePe)</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}

            {/* ── STEP 3: ORDER CONFIRMED SCREEN ────────────────────────────── */}
            {checkoutStep === "confirmed" && (
              <div className="py-4 text-center space-y-5 animate-in zoom-in-95 duration-200">
                <div className="w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center mx-auto shadow-[0_0_30px_rgba(16,185,129,0.3)]">
                  <CheckCircle2 className="w-8 h-8" />
                </div>

                <div>
                  <span className="px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-xs uppercase tracking-wider font-bold">
                    Order #{confirmedOrderId} Confirmed
                  </span>
                  <h3 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight mt-3">
                    Hardware Allocation Reserved
                  </h3>
                  <p className="text-xs text-secondary max-w-sm mx-auto leading-relaxed mt-1.5">
                    Your optical instruments have been logged into our fulfillment queue. Priority insured dispatch via BlueDart will be scheduled within 24 hours.
                  </p>
                </div>

                <div className="p-3.5 rounded-xl bg-surface-container border border-white/5 text-left space-y-2 text-xs">
                  <div className="flex justify-between text-secondary">
                    <span>Payment Status:</span>
                    <span className="text-emerald-400 font-bold uppercase">PAID (TEST MODE)</span>
                  </div>
                  <div className="flex justify-between text-secondary">
                    <span>Order Total:</span>
                    <span className="text-white font-bold">₹{orderTotal.toLocaleString("en-IN")}</span>
                  </div>
                  <div className="flex justify-between text-secondary">
                    <span>Delivery Partner:</span>
                    <span className="text-white">BlueDart Priority Air</span>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
                  <Link
                    href="/account?tab=orders"
                    className="w-full py-3.5 rounded-xl bg-primary-container text-white font-bold text-xs uppercase tracking-wider shadow-[0_0_24px_rgba(229,26,52,0.45)] hover:bg-tertiary-container transition-all flex items-center justify-center gap-2"
                  >
                    <span>View in My Orders</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setIsCheckoutModalOpen(false);
                      setCheckoutStep("address");
                      router.push("/#models");
                    }}
                    className="w-full py-3.5 rounded-xl bg-surface-container hover:bg-surface-container-high text-secondary hover:text-white text-xs transition-colors cursor-pointer"
                  >
                    Continue Browsing
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default function CartPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-background flex items-center justify-center">
          <Loader2 className="w-8 h-8 text-primary animate-spin" />
        </div>
      }
    >
      <CartContent />
    </Suspense>
  );
}
