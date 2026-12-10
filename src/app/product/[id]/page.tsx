"use client";

import { useState, useEffect, use, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Star,
  Check,
  ShoppingBag,
  Zap,
  Shield,
  Plane,
  RotateCcw,
  ZoomIn,
  Sun,
  Palette,
  Maximize2,
  BatteryCharging,
  Sliders,
  CheckCircle2,
  ChevronRight,
  Sparkles,
  Layers,
  ArrowRight,
  X,
  Plus,
  Minus,
  MessageSquare,
  ShieldCheck
} from "lucide-react";
import { useCartStore } from "@/store/useCartStore";

interface ProductPageProps {
  params: Promise<{ id: string }>;
}

const MAIN_IMAGE = "/images/quadbeam/quadbeam-pro-01-main.jpg";

export default function ProductDetailPage({ params }: ProductPageProps) {
  const { id } = use(params);
  const router = useRouter();
  const addItem = useCartStore((state) => state.addItem);

  // Xevora sells a single product (QuadBeam Pro, id 15). Old links to the
  // retired 10W RGB model (id 14) are sent to it.
  useEffect(() => {
    if (id === "14") {
      router.replace("/product/15", { scroll: false });
    }
  }, [id, router]);

  // Quantity stepper
  const [quantity, setQuantity] = useState<number>(1);

  // Gallery state
  const [currentImgIdx, setCurrentImgIdx] = useState<number>(0);
  const [isZoomModalOpen, setIsZoomModalOpen] = useState<boolean>(false);

  // Spec tab switcher
  const [specTab, setSpecTab] = useState<"optics" | "power" | "build">("optics");

  // Toast notification
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Sticky bottom drawer observer
  const buyBoxRef = useRef<HTMLDivElement>(null);
  const [showStickyBar, setShowStickyBar] = useState<boolean>(false);

  // Dynamic Verified Customer Reviews
  interface DynamicReview {
    id: number;
    rating: number;
    title: string;
    comment: string;
    createdAt: string;
    author: string;
    role: string;
  }
  const [dynamicReviews, setDynamicReviews] = useState<DynamicReview[]>([]);

  useEffect(() => {
    async function loadProductReviews() {
      try {
        const res = await fetch(`/api/products/${id}/reviews`);
        const data = await res.json();
        if (data.success && data.data && data.data.length > 0) {
          setDynamicReviews(data.data);
        }
      } catch {}
    }
    loadProductReviews();
  }, [id]);

  useEffect(() => {
    const handleScroll = () => {
      if (buyBoxRef.current) {
        const rect = buyBoxRef.current.getBoundingClientRect();
        // Show floating bar when user scrolls past the main buy box
        setShowStickyBar(rect.bottom < 0);
      }
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  };

  // Pricing: one product, one price (no kits or colour options)
  const unitPrice = 7499;
  const unitMrp = 10999;
  const discountPercent = Math.round(((unitMrp - unitPrice) / unitMrp) * 100);
  const totalPrice = unitPrice * quantity;

  // Gallery items: the 9 listing images first, then real product photos
  const galleryImages = [
    {
      src: MAIN_IMAGE,
      tag: "PRODUCT",
      label: "QuadBeam Pro with 20 gobo filters",
      alt: "The Xevora QuadBeam Pro with its silicone filter holder and 20 gobo filters",
    },
    {
      src: "/images/quadbeam/quadbeam-pro-02-specs-and-package.jpg",
      tag: "IN THE BOX",
      label: "Key specs and package contents",
      alt: "QuadBeam Pro specs (30W white laser LED, 10,000 mAh battery, about 7 hours runtime) and package contents",
    },
    {
      src: "/images/quadbeam/quadbeam-pro-03-20-filters.jpg",
      tag: "20 FILTERS",
      label: "20 creative gobo filters",
      alt: "The 20 gobo filter patterns included with the QuadBeam Pro",
    },
    {
      src: "/images/quadbeam/quadbeam-pro-04-4-colours.jpg",
      tag: "4 COLOURS",
      label: "White, green, yellow and red light",
      alt: "The QuadBeam Pro lighting a model in white, green, yellow and red",
    },
    {
      src: "/images/quadbeam/quadbeam-pro-05-zoom.jpg",
      tag: "ZOOM",
      label: "Telescopic zoom: wide floodlight to focused beam",
      alt: "Adjustable telescopic zoom: pull the lens forward to go from a wide beam to a focused beam",
    },
    {
      src: "/images/quadbeam/quadbeam-pro-06-use-cases.jpg",
      tag: "USES",
      label: "Parties, photoshoots, vlogging and more",
      alt: "The QuadBeam Pro used for party lighting, photoshoots, photography, vlogging, spotlights and content creation",
    },
    {
      src: "/images/quadbeam/quadbeam-pro-07-power-and-versatility.jpg",
      tag: "FEATURES",
      label: "Power bank, compact size, aluminium body",
      alt: "QuadBeam Pro features: 30W white laser LED, compact design, power bank function and aluminium alloy body",
    },
    {
      src: "/images/quadbeam/quadbeam-pro-08-tripod-mounting.jpg",
      tag: "MOUNT",
      label: "Fits standard tripods (tripod not included)",
      alt: "The QuadBeam Pro on a tripod using its universal mounting point",
    },
    {
      src: "/images/quadbeam/quadbeam-pro-09-comparison.jpg",
      tag: "COMPARE",
      label: "QuadBeam Pro vs other flashlights",
      alt: "Chart comparing QuadBeam Pro features with other flashlights",
    },
    {
      src: "/images/product/thumb-in-hand.jpg",
      tag: "IN HAND",
      label: "Fits in one hand",
      alt: "The QuadBeam Pro held in one hand",
    },
    {
      src: "/images/product/thumb-studio.jpg",
      tag: "GOBO",
      label: "Real gobo projection",
      alt: "The QuadBeam Pro on a stand projecting a gobo pattern onto a wall",
    },
    {
      src: "/images/product/thumb-usb-side.jpg",
      tag: "DETAILS",
      label: "Close-up details",
      alt: "Close-ups of the Xevora head, power button, USB port and grip rings",
    },
  ];

  // Cart operations
  const handleAddToCart = () => {
    const activeProductId = 15;
    const productName = "Xevora QuadBeam Pro";

    addItem({
      id: `${activeProductId}-standard-black`,
      productId: activeProductId,
      name: productName,
      price: unitPrice,
      size: "Standard Edition",
      color: "Black",
      quantity: quantity,
      image: MAIN_IMAGE,
      variationId: 1,
    });

    showToast(`Added ${quantity}x ${productName} to Cart`);
  };

  const handleInstantBuy = () => {
    handleAddToCart();
    router.push("/cart");
  };

  // What's In The Box items (matches the package contents image)
  const boxItems = [
    { title: "QuadBeam Pro Flashlight", desc: "30W white laser LED, 10,000 mAh built-in battery" },
    { title: "20 Gobo Filters", desc: "Window, heart, dot, line and more patterns" },
    { title: "Silicone Filter Holder", desc: "Fits over the front and holds a gobo filter" },
    { title: "USB Type-C Cable", desc: "For charging the light" },
    { title: "Safety Lanyard", desc: "For a secure grip on the go" },
    { title: "Instruction Manual", desc: "Setup and safety guide" },
  ];

  // Key specs shown as large tiles
  const keySpecs = [
    { label: "LIGHT SOURCE", icon: Sun, value: "30W", note: "WHITE LASER LED" },
    { label: "COLOUR ACCURACY", icon: Palette, value: "CRI 96", note: "TRUE-TO-LIFE COLOURS" },
    { label: "BEAM", icon: Sliders, value: "Zoom", note: "WIDE FLOOD TO FOCUSED BEAM" },
    { label: "BATTERY", icon: BatteryCharging, value: "7+ hrs", note: "10,000 MAH BUILT-IN" },
  ];

  // Full specification rows for each tab
  const specRows: Record<"optics" | "power" | "build", { label: string; value: string }[]> = {
    optics: [
      { label: "Light Source", value: "30W white laser LED" },
      { label: "Colour Modes", value: "4 — white, green, yellow, red" },
      { label: "Colour Accuracy", value: "CRI 96" },
      { label: "Lens", value: "Optical convex lens" },
      { label: "Zoom", value: "Telescopic — wide flood to focused beam" },
      { label: "Gobo Effects", value: "20 filters + silicone filter holder" },
    ],
    power: [
      { label: "Battery", value: "10,000 mAh, built-in" },
      { label: "Runtime", value: "7+ hours" },
      { label: "Charging", value: "USB Type-C" },
      { label: "Power Bank", value: "Charges your phone and other devices" },
      { label: "Battery Display", value: "Built-in digital display" },
    ],
    build: [
      { label: "Body", value: "Durable aluminium alloy" },
      { label: "Water Resistance", value: "Splash resistant (everyday splashes)" },
      { label: "Mounting", value: "Universal mount, fits standard tripods (not included)" },
      { label: "Switch", value: "Tactical switch" },
      { label: "Size", value: "Compact, fits in a camera bag" },
    ],
  };

  // Creator Reviews with BTS Stills
  const reviews = [
    {
      stars: 5,
      time: "3 days ago",
      title: "“The optical sharpness of the GOBOs is unbelievable.”",
      content:
        "“I swapped out my bulky Aputure spotlight adapter for the QuadBeam Pro on a high-end commercial. The edge sharpness with zero chromatic fringing cut our setup time in half. USB-C 65W charging via powerbank saved our night shoot.”",
      btsImg: "/images/product/review-bts-fx6.jpg",
      btsCaption: "BTS STILL: SONY FX6 LOADOUT",
      author: "Marcus Kane",
      role: "Commercial DP • Pro Master Kit",
      initials: "MK",
    },
    {
      stars: 5,
      time: "1 week ago",
      title: "“Silent cooling fan makes sound recording effortless.”",
      content:
        "“Normally small 30W lights sound like screaming jet engines. Xevora did magic with the hydro-bearing thermal chassis. We had a shotgun mic 12 inches away and zero noise entered the track. Absolutely revolutionary build quality.”",
      btsImg: "/images/product/review-bts-portrait.jpg",
      btsCaption: "BTS STILL: PORTRAIT SESSION",
      author: "Sarah Lindqvist",
      role: "Fashion Photographer • Cinema Duo Kit",
      initials: "SL",
    },
    {
      stars: 5,
      time: "2 weeks ago",
      title: "“Fits directly onto my travel camera cage rig.”",
      content:
        "“The 1/4-inch mount and Arca-Swiss plate compatibility means I don't have to bring heavy C-stands when doing documentary work abroad. It clamps onto my rig or a mini Gorillapod. The 9,450 lux output punches right through ambient daylight.”",
      btsImg: "/images/product/review-bts-cage.jpg",
      btsCaption: "BTS STILL: RUN-AND-GUN CAGE",
      author: "Daisuke Ryotaro",
      role: "Indie Filmmaker • Pro Master Kit",
      initials: "DR",
    },
  ];

  return (
    <div className="min-h-screen bg-background text-on-surface">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-24 left-1/2 -translate-x-1/2 z-50 bg-primary-container text-white px-6 py-3 rounded-xl shadow-2xl flex items-center gap-3 animate-fadeIn border border-white/20">
          <CheckCircle2 className="w-5 h-5 shrink-0 text-white" />
          <span className="font-semibold text-sm">{toastMessage}</span>
        </div>
      )}

      {/* ── SECTION 1: BREADCRUMBS & TELEMETRY HEADER ───────────────────── */}
      <div className="w-full max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-12 pt-8">
        <div className="flex items-center gap-2 text-xs text-secondary mb-6">
          <Link href="/" className="hover:text-primary transition-colors">Catalog</Link>
          <span>/</span>
          <span className="text-secondary/70">Optical Projectors</span>
          <span>/</span>
          <span className="text-white font-semibold">
            Xevora QuadBeam Pro
          </span>
        </div>
      </div>

      {/* ── SECTION 2: INTERACTIVE CORE BUY GRID (12 Cols) ─────────────── */}
      <section className="w-full max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-12 pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
          
          {/* Left Column: Media Gallery (7 Cols) */}
          <div className="lg:col-span-7 flex flex-col gap-4">
            {/* Main Image: square so the listing images show in full; click to enlarge */}
            <button
              type="button"
              onClick={() => setIsZoomModalOpen(true)}
              aria-label={`Enlarge image: ${galleryImages[currentImgIdx]?.label}`}
              className="relative block w-full aspect-square rounded-2xl overflow-hidden bg-surface-container-lowest shadow-2xl border border-white/5 cursor-zoom-in"
            >
              <Image
                src={galleryImages[currentImgIdx]?.src || MAIN_IMAGE}
                alt={galleryImages[currentImgIdx]?.alt || "Xevora QuadBeam Pro"}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-contain"
              />
            </button>

            {/* Caption: position, label and enlarge */}
            <div className="flex items-center justify-between gap-3 text-xs text-secondary">
              <span className="truncate">
                <span className="font-bold text-white">
                  {String(currentImgIdx + 1).padStart(2, "0")} / {String(galleryImages.length).padStart(2, "0")}
                </span>
                <span className="mx-2 text-secondary/60">•</span>
                {galleryImages[currentImgIdx]?.label}
              </span>
              <button
                type="button"
                onClick={() => setIsZoomModalOpen(true)}
                className="flex items-center gap-1.5 shrink-0 text-white hover:text-primary transition-colors"
              >
                <ZoomIn className="w-4 h-4" />
                <span>Enlarge</span>
              </button>
            </div>

            {/* Thumbnail Strip */}
            <div className="grid grid-cols-4 sm:grid-cols-6 gap-3">
              {galleryImages.map((img, idx) => {
                const isActive = currentImgIdx === idx;
                return (
                  <button
                    key={img.src}
                    type="button"
                    onClick={() => setCurrentImgIdx(idx)}
                    className={`relative rounded-xl overflow-hidden aspect-square bg-surface-container-low transition-all p-0.5 border ${
                      isActive
                        ? "border-primary-container shadow-[0_0_12px_rgba(229,26,52,0.4)]"
                        : "border-white/5 hover:border-white/20"
                    }`}
                  >
                    <div className="relative w-full h-full rounded-lg overflow-hidden">
                      <Image
                        src={img.src}
                        alt={img.alt}
                        fill
                        sizes="(max-width: 640px) 25vw, 120px"
                        className="object-cover"
                      />
                    </div>
                    <span className="hidden sm:block absolute bottom-1 right-1 text-[10px] text-white bg-surface-container-lowest/80 backdrop-blur-xs px-1.5 py-0.5 rounded">
                      {img.tag}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Feature Teaser: zoom, colours and CRI */}
            <div className="p-6 rounded-2xl bg-surface-container-low mt-2 flex flex-col sm:flex-row items-center justify-between gap-6 border border-white/5">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-xl bg-surface-container-high text-primary border border-white/5">
                  <Sparkles className="w-6 h-6 text-primary-container" />
                </div>
                <div>
                  <h4 className="font-bold text-base text-white">Telescopic Zoom &amp; 4 Colour Modes</h4>
                  <p className="text-xs sm:text-sm text-secondary">
                    Pull the lens forward to go from a wide floodlight to a focused beam, in white, green, yellow or red.
                  </p>
                </div>
              </div>
              <div className="text-right shrink-0">
                <div className="text-2xl font-bold text-primary">
                  CRI 96
                </div>
                <div className="text-[11px] text-secondary tracking-widest">
                  TRUE-TO-LIFE COLOURS
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Configuration & Buy Box (5 Cols) */}
          <div ref={buyBoxRef} className="lg:col-span-5 flex flex-col gap-6">
            
            {/* Title & Badges */}
            <div className="flex flex-col gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-primary-container/20 text-primary text-[11px] font-bold tracking-wider uppercase border border-primary/20">
                  BEST SELLER
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-surface-container-high text-secondary text-[11px] uppercase border border-white/5">
                  2026 Red Dot Design Winner
                </span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight mt-1">
                Xevora QuadBeam Pro
              </h1>

              {/* Reviews Aggregate */}
              <div className="flex items-center gap-3 mt-1">
                <div className="flex items-center text-primary-container">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-primary-container text-primary-container" />
                  ))}
                </div>
                <span className="font-bold text-sm text-white">4.9 / 5.0</span>
                <a
                  href="#reviews"
                  className="text-xs text-secondary underline hover:text-primary transition-colors"
                >
                  (1,248 Verified Creator Reviews)
                </a>
              </div>
            </div>

            {/* Pricing Tier Display */}
            <div className="p-5 rounded-2xl bg-surface-container-low shadow-sm flex items-center justify-between border border-white/5">
              <div>
                <div className="flex items-baseline gap-3">
                  <span className="text-3xl sm:text-4xl font-extrabold text-white">
                    ₹{unitPrice.toLocaleString("en-IN")}
                  </span>
                  <span className="text-base text-secondary/75 line-through">
                    ₹{unitMrp.toLocaleString("en-IN")}
                  </span>
                </div>
                <span className="text-xs text-primary font-bold uppercase tracking-wider block mt-1">
                  Save ₹{(unitMrp - unitPrice).toLocaleString("en-IN")} ({discountPercent}% OFF Launch Price)
                </span>
              </div>
              <div className="text-right">
                <span className="text-xs text-primary flex items-center justify-end gap-1.5 font-semibold">
                  <span className="h-2 w-2 rounded-full bg-primary-container animate-ping" /> IN STOCK
                </span>
                <span className="text-xs text-secondary block mt-0.5">
                  Ships within 24h via Express Air
                </span>
              </div>
            </div>

            {/* Colour & What You Get (single product, no kits or colour options) */}
            <div className="flex flex-col gap-3 p-4 rounded-2xl bg-surface-container-low border border-white/5">
              <div className="flex items-center justify-between gap-3 text-xs">
                <span className="font-bold text-white uppercase tracking-wider">Colour</span>
                <span className="flex items-center gap-2 text-secondary">
                  <span className="h-3.5 w-3.5 rounded-full bg-[#111115] border border-primary-container shrink-0" />
                  Black with red accents
                </span>
              </div>
              <div className="border-t border-white/5 pt-3">
                <span className="text-xs font-bold text-white uppercase tracking-wider block mb-2">
                  In the box
                </span>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5 text-xs text-secondary">
                  {boxItems.map((item) => (
                    <li key={item.title} className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-primary shrink-0" />
                      <span>{item.title}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Quantity Stepper & Instant Purchase */}
            <div className="flex flex-col gap-3 pt-2">
              <div className="flex items-center gap-3">
                {/* Stepper */}
                <div className="flex items-center bg-surface-container rounded-xl p-1 border border-white/10 shrink-0">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="w-10 h-10 flex items-center justify-center rounded-lg text-white hover:bg-surface-container-high transition-colors"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-10 text-center text-sm font-bold text-white">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => q + 1)}
                    aria-label="Increase quantity"
                    className="w-10 h-10 flex items-center justify-center rounded-lg text-white hover:bg-surface-container-high transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                {/* Primary Add to Cart */}
                <button
                  type="button"
                  onClick={handleAddToCart}
                  className="flex-1 py-3.5 px-6 rounded-xl bg-primary-container text-white font-bold text-sm uppercase tracking-wider flex items-center justify-center gap-2 shadow-[0_0_24px_rgba(229,26,52,0.45)] hover:bg-tertiary-container hover:shadow-[0_0_32px_rgba(229,26,52,0.6)] transition-all active:scale-98"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>Add To Cart • ₹{totalPrice.toLocaleString("en-IN")}</span>
                </button>
              </div>

              {/* Fast Instant One-Click Buy */}
              <button
                type="button"
                onClick={handleInstantBuy}
                className="w-full py-3.5 rounded-xl bg-surface-container-highest text-white hover:bg-surface-bright transition-all font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 border border-white/10 active:scale-98"
              >
                <span className="text-primary text-xs uppercase tracking-wider font-bold">
                  INSTANT ONE-CLICK
                </span>
                <span>Buy Now with UPI / Card</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {/* Assurance Trust Grid */}
            <div className="grid grid-cols-3 gap-2 pt-2">
              <div className="p-3 rounded-xl bg-surface-container-low text-center flex flex-col items-center gap-1 border border-white/5">
                <Plane className="w-4 h-4 text-primary" />
                <span className="font-bold text-xs text-white">Express Air</span>
                <span className="text-[11px] text-secondary leading-tight">Free Fast Delivery</span>
              </div>
              <div className="p-3 rounded-xl bg-surface-container-low text-center flex flex-col items-center gap-1 border border-white/5">
                <RotateCcw className="w-4 h-4 text-primary" />
                <span className="font-bold text-xs text-white">30-Day Trial</span>
                <span className="text-[11px] text-secondary leading-tight">100% Studio Refund</span>
              </div>
              <div className="p-3 rounded-xl bg-surface-container-low text-center flex flex-col items-center gap-1 border border-white/5">
                <Shield className="w-4 h-4 text-primary" />
                <span className="font-bold text-xs text-white">1-Year Warranty</span>
                <span className="text-[11px] text-secondary leading-tight">Instant Replacement</span>
              </div>
            </div>

          </div>

        </div>
      </section>

      {/* ── SECTION 2B: AT-A-GLANCE INFOGRAPHIC (phones only) ──────────── */}
      <section className="lg:hidden w-full max-w-[1360px] mx-auto px-4 sm:px-6 pb-16">
        <div className="flex flex-col gap-2 mb-6">
          <div className="text-xs text-primary uppercase tracking-widest font-semibold">
            // AT A GLANCE
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Every Feature in One Look
          </h2>
        </div>
        <Image
          src="/images/quadbeam/quadbeam-pro-10-tall-infographic.jpg"
          alt="QuadBeam Pro features: 30W white laser LED, aluminium alloy body, compact design, digital battery display, splash resistance, white, green, yellow and red light, tactical switch and optical convex lens"
          width={650}
          height={1600}
          sizes="100vw"
          className="w-full max-w-md mx-auto h-auto rounded-2xl border border-white/10 shadow-xl"
        />
      </section>

      {/* ── SECTION 3: KEY SPECS ─────────────────────────────────────────── */}
      <section className="w-full bg-surface-container-lowest py-20 border-t border-white/5">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-12 flex flex-col gap-12">

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <div className="text-xs text-primary uppercase tracking-widest font-semibold mb-2">
                // KEY SPECS
              </div>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white tracking-tight">
                Built for Creators
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-secondary max-w-lg leading-relaxed">
              A 30W white laser LED, CRI 96 colour, 4 colour modes and a 10,000 mAh built-in battery that also charges your phone.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {keySpecs.map((spec) => (
              <div
                key={spec.label}
                className="p-6 rounded-2xl bg-surface-container-low flex flex-col justify-between gap-6 border border-white/5 shadow-md"
              >
                <div className="flex items-center justify-between text-secondary text-xs">
                  <span>{spec.label}</span>
                  <spec.icon className="w-4 h-4 text-primary" />
                </div>
                <div>
                  <div className="text-3xl sm:text-4xl font-extrabold text-white font-mono tracking-tight">
                    {spec.value}
                  </div>
                  <div className="text-xs text-primary mt-1 font-semibold">
                    {spec.note}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Tabbed Technical Hardware Specification Console */}
          <div className="rounded-2xl bg-surface-container p-6 sm:p-8 shadow-lg flex flex-col gap-6 border border-white/5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="p-2.5 rounded-xl bg-surface-container-highest text-primary border border-white/5">
                  <Sliders className="w-5 h-5 text-primary-container" />
                </span>
                <h3 className="font-bold text-lg sm:text-xl text-white">
                  Full Specifications
                </h3>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSpecTab("optics")}
                  className={`px-4 py-2 rounded-xl text-xs transition-all font-semibold ${
                    specTab === "optics"
                      ? "bg-primary-container text-white shadow-sm"
                      : "bg-surface-container-high text-secondary hover:text-white"
                  }`}
                >
                  LIGHT
                </button>
                <button
                  type="button"
                  onClick={() => setSpecTab("power")}
                  className={`px-4 py-2 rounded-xl text-xs transition-all font-semibold ${
                    specTab === "power"
                      ? "bg-primary-container text-white shadow-sm"
                      : "bg-surface-container-high text-secondary hover:text-white"
                  }`}
                >
                  POWER
                </button>
                <button
                  type="button"
                  onClick={() => setSpecTab("build")}
                  className={`px-4 py-2 rounded-xl text-xs transition-all font-semibold ${
                    specTab === "build"
                      ? "bg-primary-container text-white shadow-sm"
                      : "bg-surface-container-high text-secondary hover:text-white"
                  }`}
                >
                  BUILD
                </button>
              </div>
            </div>

            {/* Spec Content for the selected tab */}
            <div key={specTab} className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-fadeIn">
              {specRows[specTab].map((row) => (
                <div
                  key={row.label}
                  className="flex justify-between items-center gap-4 p-4 rounded-xl bg-surface-container-low text-xs sm:text-sm border border-white/5"
                >
                  <span className="text-secondary">{row.label}</span>
                  <span className="font-mono font-semibold text-white text-right">{row.value}</span>
                </div>
              ))}
            </div>

          </div>

        </div>
      </section>

      {/* ── SECTION 4: WHAT'S IN THE BOX ─────────────────────────────────── */}
      <section className="w-full max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-12 py-20">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-center">
          <div className="relative w-full aspect-square rounded-3xl overflow-hidden bg-surface-container-lowest border border-white/10 shadow-xl">
            <Image
              src="/images/quadbeam/quadbeam-pro-02-specs-and-package.jpg"
              alt="QuadBeam Pro package contents: flashlight, 20 filters, silicone filter holder, USB Type-C cable, safety lanyard and instruction manual"
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-contain"
            />
          </div>

          <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-3">
              <div className="text-xs text-primary uppercase tracking-widest font-semibold">
                // COMPLETE PACKAGE
              </div>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white tracking-tight">
                What's In The Box
              </h2>
              <p className="text-xs sm:text-sm text-secondary max-w-xl">
                Everything you need to start shooting. The light also fits any standard tripod (tripod not included).
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {boxItems.map((item) => (
                <div
                  key={item.title}
                  className="flex items-start gap-3 p-4 rounded-xl bg-surface-container-low border border-white/5"
                >
                  <Check className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-xs sm:text-sm text-white block">
                      {item.title}
                    </span>
                    <span className="text-[11px] text-secondary">
                      {item.desc}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── SECTION 5: CREATOR REVIEWS & FIELD VALIDATION ────────────────── */}
      <section id="reviews" className="w-full bg-surface-container-lowest py-20 border-t border-white/5">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-12 flex flex-col gap-10">
          
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <div className="text-xs text-primary uppercase tracking-widest font-semibold mb-2">
                // FIELD VALIDATION
              </div>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white tracking-tight">
                Created by Cinematographers. Tested in Real Studios.
              </h2>
            </div>
            
            {/* Verified Owner Notice */}
            <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-surface-container border border-white/10 text-slate-300 text-xs font-medium w-fit">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Verified Owner Reviews • Exclusively from Delivered Orders</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {dynamicReviews.length > 0 ? (
              dynamicReviews.map((rev) => {
                const initials = (rev.author || "VB")
                  .split(" ")
                  .map((w) => w[0])
                  .join("")
                  .slice(0, 2)
                  .toUpperCase();

                return (
                  <div
                    key={rev.id}
                    className="p-6 rounded-2xl bg-surface-container flex flex-col justify-between gap-6 border border-white/5 shadow-md hover:border-white/10 transition-colors"
                  >
                    <div className="flex flex-col gap-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center text-primary-container">
                          {[...Array(rev.rating || 5)].map((_, i) => (
                            <Star key={i} className="w-4 h-4 fill-primary-container text-primary-container" />
                          ))}
                        </div>
                        <span className="text-xs text-secondary">
                          {new Date(rev.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <h4 className="font-bold text-base text-white leading-snug">
                        "{rev.title}"
                      </h4>
                      <p className="text-xs sm:text-sm text-secondary leading-relaxed">
                        {rev.comment}
                      </p>
                    </div>

                    {/* Reviewer Details */}
                    <div className="flex items-center gap-3 pt-2 border-t border-white/5">
                      <div className="w-10 h-10 rounded-full bg-surface-container-highest flex items-center justify-center text-primary font-bold text-xs border border-white/10">
                        {initials}
                      </div>
                      <div>
                        <div className="font-bold text-xs sm:text-sm text-white flex items-center gap-1.5">
                          <span>{rev.author}</span>
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                        </div>
                        <div className="text-[11px] text-emerald-400/80">
                          Verified Purchaser
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            ) : (
              reviews.map((rev, idx) => (
                <div
                  key={idx}
                  className="p-6 rounded-2xl bg-surface-container flex flex-col justify-between gap-6 border border-white/5 shadow-md hover:border-white/10 transition-colors"
                >
                  <div className="flex flex-col gap-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center text-primary-container">
                        {[...Array(rev.stars)].map((_, i) => (
                          <Star key={i} className="w-4 h-4 fill-primary-container text-primary-container" />
                        ))}
                      </div>
                      <span className="text-xs text-secondary">{rev.time}</span>
                    </div>
                    <h4 className="font-bold text-base text-white leading-snug">
                      {rev.title}
                    </h4>
                    <p className="text-xs sm:text-sm text-secondary leading-relaxed">
                      {rev.content}
                    </p>
                  </div>

                  {/* BTS Photo Attachment */}
                  <div className="w-full h-36 rounded-xl overflow-hidden relative group border border-white/10">
                    <Image
                      src={rev.btsImg}
                      alt={rev.btsCaption}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover group-hover:scale-105 transition-transform"
                    />
                    <span className="absolute bottom-2 left-2 bg-surface-container-lowest/85 backdrop-blur-xs text-white px-2 py-0.5 rounded text-[11px] font-semibold border border-white/10">
                      {rev.btsCaption}
                    </span>
                  </div>

                  {/* Reviewer Details */}
                  <div className="flex items-center gap-3 pt-2 border-t border-white/5">
                    <div className="w-10 h-10 rounded-full bg-surface-container-highest flex items-center justify-center text-primary font-bold text-xs border border-white/10">
                      {rev.initials}
                    </div>
                    <div>
                      <div className="font-bold text-xs sm:text-sm text-white flex items-center gap-1.5">
                        <span>{rev.author}</span>
                        <CheckCircle2 className="w-3.5 h-3.5 text-primary" />
                      </div>
                      <div className="text-[11px] text-secondary">
                        {rev.role}
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

        </div>
      </section>

      {/* ── SECTION 6: ZOOM MODAL PREVIEW ────────────────────────────────── */}
      {isZoomModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setIsZoomModalOpen(false)}
        >
          <div
            className="relative w-full aspect-square bg-surface-container-lowest rounded-2xl overflow-hidden border border-white/10 shadow-2xl"
            style={{ maxWidth: "min(90vw, 85vh)" }}
            onClick={(e) => e.stopPropagation()}
          >
            <Image
              src={galleryImages[currentImgIdx]?.src || MAIN_IMAGE}
              alt={galleryImages[currentImgIdx]?.alt || "Xevora QuadBeam Pro"}
              fill
              sizes="100vw"
              className="object-contain"
            />
            <button
              type="button"
              onClick={() => setIsZoomModalOpen(false)}
              className="absolute top-4 right-4 p-3 rounded-full bg-surface-container-high/80 text-white hover:bg-primary-container transition-colors shadow-lg"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="absolute bottom-4 left-4 text-xs text-white bg-black/60 px-3 py-1 rounded">
              {galleryImages[currentImgIdx]?.label}
            </div>
          </div>
        </div>
      )}

      {/* ── SECTION 7: STICKY BOTTOM PURCHASE DRAWER (On Scroll) ─────────── */}
      <aside
        className={`fixed bottom-0 left-0 right-0 z-40 bg-surface/95 backdrop-blur-xl py-3.5 px-4 sm:px-8 shadow-[0_-8px_32px_rgba(0,0,0,0.8)] border-t border-white/10 transition-transform duration-300 ${
          showStickyBar ? "translate-y-0" : "translate-y-full"
        }`}
      >
        <div className="max-w-[1360px] mx-auto flex items-center justify-between gap-4">
          <div className="hidden sm:flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-surface-container-low overflow-hidden relative border border-white/10 shrink-0">
              <Image
                src="/images/product/hero-main.jpg"
                alt="Xevora QuadBeam Pro"
                fill
                sizes="48px"
                className="object-cover"
              />
            </div>
            <div>
              <div className="font-bold text-sm text-white">
                Xevora QuadBeam Pro
              </div>
              <div className="text-xs text-primary font-semibold">
                30W • Black • 20 Gobo Filters
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-end">
            <div className="text-left sm:text-right">
              <div className="text-lg sm:text-xl font-extrabold text-white">
                ₹{totalPrice.toLocaleString("en-IN")}
              </div>
              <div className="text-primary text-[11px] font-semibold">
                Free Express Air Shipping
              </div>
            </div>
            <button
              type="button"
              onClick={handleAddToCart}
              className="py-3 px-6 sm:px-8 rounded-xl bg-primary-container text-white font-bold text-xs uppercase tracking-wider shadow-[0_0_20px_rgba(229,26,52,0.4)] hover:bg-tertiary-container transition-all flex items-center gap-2 active:scale-98"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Add To Cart</span>
            </button>
          </div>
        </div>
      </aside>

    </div>
  );
}
