"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Sparkles,
  ArrowRight,
  Star,
  Check,
  CheckCircle,
  ShoppingBag,
  ShieldCheck,
  CreditCard,
  Rocket,
  Receipt,
  Layers,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Play,
  Volume2,
  VolumeX,
  Clapperboard,
  BatteryCharging,
  Palette,
  Timer,
  Zap,
  Sliders,
  Maximize2,
  X
} from "lucide-react";
import { useCartStore } from "@/store/useCartStore";
import { isVideoUrl } from "@/utils/product";


// Xevora sells a single product: the QuadBeam Pro.
const DEFAULT_PRODUCT = {
  id: 15,
  variationId: 1,
  name: "Xevora QuadBeam Pro",
  price: 7499,
  mrp: 10999,
  discount: 32,
  image: "/images/quadbeam/quadbeam-pro-01-main.jpg",
  stock: 18,
  rating: 4.9,
  numReviews: 341,
  size: "Studio Pro Edition",
  slotLabel: "XEVORA FLAGSHIP",
  specBullets: [
    "30W white laser LED with 4 colour modes",
    "CRI 96 true-to-life colours",
    "7+ hours from a 10,000 mAh built-in battery",
    "Telescopic zoom + 20 gobo filters included"
  ]
};

const DEFAULT_REELS = [
  {
    id: 1,
    title: "Dramatic Rim Light",
    creatorHandle: "@filmmaker_sam",
    videoUrl: "/videos/reels/reel-1.mp4",
    thumbnailUrl: "/images/landing/reel-1.jpg",
    badgeText: "PRO IN ACTION",
  },
  {
    id: 2,
    title: "Colour Mood Shifter",
    creatorHandle: "@studio_claire",
    videoUrl: "/videos/reels/reel-2.mp4",
    thumbnailUrl: "/images/landing/reel-2.jpg",
    badgeText: "QUADBEAM PRO",
  },
  {
    id: 3,
    title: "One Room, 5 Sets",
    creatorHandle: "@cinema_dan",
    videoUrl: "/videos/reels/reel-3.mp4",
    thumbnailUrl: "/images/landing/reel-3.jpg",
    badgeText: "GOBO EFFECTS",
  },
  {
    id: 4,
    title: "60-Sec Pod Desk",
    creatorHandle: "@alex_tech",
    videoUrl: "/videos/reels/reel-4.mp4",
    thumbnailUrl: "/images/landing/reel-4.jpg",
    badgeText: "SETUP GUIDE",
  },
  {
    id: 5,
    title: "Adjust Intensity",
    creatorHandle: "@luxe_visuals",
    videoUrl: "/videos/reels/reel-5.mp4",
    thumbnailUrl: "/images/landing/reel-5.jpg",
    badgeText: "BEAM DEMO",
  },
];

// The creator reels in the admin panel still use old template videos and
// G-Flash pictures, so the section stays hidden until real videos are added.
const SHOW_REELS = false;

// Sample reviews for previewing the reviews layout. They are labelled
// "Sample" and only render on the test site (*.vercel.app or localhost),
// never on the live domain. Replace them with real buyer reviews.
const SAMPLE_REVIEWS = [
  { name: "Karthik R.", city: "Chennai", rating: 5, text: "Using it as the key light for my cooking channel. The white light is clean and skin tones look natural on camera. The battery easily lasts my full shoot day." },
  { name: "Aman V.", city: "Delhi", rating: 5, text: "Bought it for my podcast setup. I put a gobo pattern on the back wall and use the yellow mode for a warm look. Guests always ask about it." },
  { name: "Ananya S.", city: "Bengaluru", rating: 5, text: "The gobo filters are the best part. The window pattern behind me makes my reels look like they were shot in a proper studio, and swapping filters takes seconds." },
  { name: "Priya S.", city: "Jaipur", rating: 5, text: "Perfect for my jewellery shoots. The focused beam makes the stones sparkle and the colours come out true in photos." },
  { name: "Sai Teja M.", city: "Hyderabad", rating: 4, text: "Very bright and well built. I only wish it came with a small tripod, but it fit my existing one with no problem." },
  { name: "Rohit M.", city: "Lucknow", rating: 4, text: "Strong output and the battery really does last around 7 hours. It isn't tiny, but it fits in my camera bag easily." },
  { name: "Vignesh P.", city: "Coimbatore", rating: 5, text: "I shoot product photos for my small business. The zoom takes me from a soft wide light to a tight spot on the product. A big upgrade from my old LED panel." },
  { name: "Simran K.", city: "Chandigarh", rating: 5, text: "Used it at my sister's mehendi for fun light effects with the heart and dot patterns. Everyone loved it." },
  { name: "Meera N.", city: "Kochi", rating: 5, text: "Took it camping near Munnar. It worked as a torch at night and I charged my phone from it the next morning. Very handy." },
  { name: "Arjun T.", city: "Dehradun", rating: 5, text: "I make trekking vlogs. It's a powerful torch at camp and a video light when I need one. Charging over Type-C is convenient." },
  { name: "Divya K.", city: "Vijayawada", rating: 4, text: "Good light for the price. The red and green modes are great for party videos. Would love a blue option in a future model." },
  { name: "Neha G.", city: "Varanasi", rating: 5, text: "Simple to use and the zoom is smooth. My Instagram reels look much more professional now." },
  { name: "Rahul V.", city: "Mysuru", rating: 5, text: "The battery display is really useful, I always know how much charge is left before a shoot. The aluminium body feels premium." },
  { name: "Harpreet S.", city: "Amritsar", rating: 4, text: "Great build quality and very bright. I would have liked a carry pouch in the box, but the light itself is excellent." },
];

export default function Home() {
  const router = useRouter();
  const addItem = useCartStore((state) => state.addItem);

  // Cart button interaction states
  const [addedItem, setAddedItem] = useState<string | null>(null);

  const [product, setProduct] = useState(DEFAULT_PRODUCT);
  const [heroStartingPrice, setHeroStartingPrice] = useState(DEFAULT_PRODUCT.price);
  const [heroStartingMrp, setHeroStartingMrp] = useState(DEFAULT_PRODUCT.mrp);
  const [heroMedia, setHeroMedia] = useState({
    mediaUrl: "/images/landing/hero-gflash.jpg",
    tag1: "USB TYPE-C CHARGING",
    tag2: "ALUMINIUM ALLOY BODY",
  });

  const [reelsList, setReelsList] = useState<any[]>(DEFAULT_REELS);

  // Sample reviews only on the test site, never on the live domain
  const [showSampleReviews, setShowSampleReviews] = useState(false);
  useEffect(() => {
    const host = window.location.hostname;
    setShowSampleReviews(host.endsWith(".vercel.app") || host === "localhost" || host === "127.0.0.1");
  }, []);
  const [selectedReelModal, setSelectedReelModal] = useState<any | null>(null);
  const reelsScrollRef = useRef<HTMLDivElement>(null);

  const scrollReels = (direction: "left" | "right") => {
    if (reelsScrollRef.current) {
      const scrollAmount = reelsScrollRef.current.clientWidth * 0.8;
      reelsScrollRef.current.scrollBy({
        left: direction === "left" ? -scrollAmount : scrollAmount,
        behavior: "smooth",
      });
    }
  };

  useEffect(() => {
    fetch("/api/homepage-products")
      .then(res => res.json())
      .then(res => {
        if (res.success && res.data) {
          // Only one product is sold. Prefer the flagship slot so a retired
          // model still assigned to slot 1 in the admin never shows here.
          const featured = res.data.slot2 || res.data.slot1;
          if (featured) {
            // Price, stock and ratings come from the admin panel. The name, photo and
            // bullet points stay as set above so they match the product page (the
            // database still holds the old G-Flash name, photo and specs).
            setProduct(prev => ({
              ...prev,
              ...featured,
              name: prev.name,
              image: prev.image,
              specBullets: prev.specBullets,
            }));
            if (featured.price) setHeroStartingPrice(featured.price);
            if (featured.mrp) setHeroStartingMrp(featured.mrp);
          }
          if (res.data.heroMedia) setHeroMedia(res.data.heroMedia);
        }
      })
      .catch(() => {});

    // Fetch dynamic reels
    fetch("/api/reels")
      .then(res => res.json())
      .then(res => {
        if (res.success && Array.isArray(res.data) && res.data.length > 0) {
          setReelsList(res.data);
        }
      })
      .catch(() => {});
  }, []);

  // Interactive FAQ State
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  // Reel Sound preview state
  const [activeMute, setActiveMute] = useState<Record<number, boolean>>({});

  const toggleSound = (index: number) => {
    setActiveMute((prev) => ({
      ...prev,
      [index]: !prev[index],
    }));
  };

  const handleAddToCart = (product: {
    id: number;
    variationId: number;
    name: string;
    price: number;
    image: string;
    size: string;
  }) => {
    addItem({
      id: `${product.id}-${product.variationId}`,
      productId: product.id,
      variationId: product.variationId,
      name: product.name,
      price: product.price,
      image: product.image,
      size: product.size,
      color: "Matte Stealth Black",
      quantity: 1,
    });

    setAddedItem(product.name);
    setTimeout(() => setAddedItem(null), 2500);
  };

  const handleQuickBuy = (product: {
    id: number;
    variationId: number;
    name: string;
    price: number;
    image: string;
    size: string;
  }) => {
    addItem({
      id: `${product.id}-${product.variationId}`,
      productId: product.id,
      variationId: product.variationId,
      name: product.name,
      price: product.price,
      image: product.image,
      size: product.size,
      color: "Matte Stealth Black",
      quantity: 1,
    });
    router.push("/cart");
  };

  const faqs = [
    {
      q: "What warranty is included with the hardware?",
      a: "Every Xevora QuadBeam Pro spotlight comes standard with our 1-Year Comprehensive Replacement Warranty covering internal optical glass, LED emitters, internal battery cells, and CNC casing components.",
    },
    {
      q: "How long does the battery last?",
      a: "The 10,000 mAh built-in battery gives 7+ hours of light on one charge. It charges over USB Type-C, and the digital display on the body shows how much charge is left.",
    },
    {
      q: "Can it charge my phone?",
      a: "Yes. The QuadBeam Pro works as a power bank: connect your phone with a USB cable to charge it from the light's battery.",
    },
    {
      q: "How do the gobo filters fit?",
      a: "The silicone filter holder fits over the front of the light and holds a gobo filter in front of the lens. Swap filters in seconds to change the pattern — all 20 are in the box.",
    },
    {
      q: "Is a tripod included?",
      a: "No. The QuadBeam Pro has a universal mounting point, so it fits any standard tripod you already own.",
    },
  ];

  return (
    <div className="w-full bg-[#0e0e12] text-[#e4e1e7] min-h-screen">
      
      {/* ── 1. HERO SECTION ────────────────────────────────────────────────── */}
      <section className="relative w-full overflow-hidden bg-surface-container-lowest py-16 lg:py-24 border-b border-white/5">
        {/* Cinematic Ambient Glows */}
        <div className="absolute -top-32 -left-32 w-96 h-96 rounded-full bg-primary-container/10 blur-[130px] pointer-events-none" />
        <div className="absolute top-1/2 -right-32 w-96 h-96 rounded-full bg-primary/10 blur-[150px] pointer-events-none" />

        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-12 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
            
            {/* Hero Copy */}
            <div className="lg:col-span-7 flex flex-col gap-6">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-container-high text-primary text-xs uppercase tracking-wider border border-white/5">
                  <Sparkles className="w-3.5 h-3.5 text-primary-container" />
                  Official Creator Hardware Series
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-surface-container text-secondary text-xs border border-white/5">
                  30W White Laser LED
                </span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-white tracking-tight leading-[1.08]">
                Dull, Flat Videos?<br />
                <span className="text-primary-container drop-shadow-[0_0_24px_rgba(229,26,52,0.45)]">
                  One Light Fixes
                </span> Everything.
              </h1>

              <p className="text-base sm:text-lg text-secondary max-w-xl leading-relaxed">
                Turn any ordinary blank room into a moody, high-end film set. 20 gobo pattern filters, 4 colour modes, 7+ hours of battery and CRI 96 true-to-life colour — all in one 30W light by Xevora.
              </p>

              {/* Social Proof Pill */}
              <div className="flex items-center gap-3 py-2 px-4 rounded-xl bg-surface-container-low max-w-fit border border-white/5">
                <div className="flex text-primary-container">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-primary-container text-primary-container" />
                  ))}
                </div>
                <span className="text-xs sm:text-sm font-semibold text-white">
                  Trusted by 50,000+ creators & cinematographers
                </span>
              </div>

              {/* CTAs */}
              <div className="flex flex-wrap items-center gap-4 pt-2">
                <a
                  href="#models"
                  className="w-full sm:w-auto justify-center px-8 py-3.5 rounded-lg bg-primary-container text-white font-semibold text-sm hover:bg-tertiary-container shadow-[0_0_28px_rgba(229,26,52,0.4)] transition-all flex items-center gap-2 group"
                >
                  <span>Shop Xevora QuadBeam Pro</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </a>

                <a
                  href="/product/15"
                  className="w-full sm:w-auto justify-center px-7 py-3.5 rounded-lg bg-surface-container text-white hover:bg-surface-container-high font-semibold text-sm transition-colors flex items-center gap-2 border border-white/5"
                >
                  <Sliders className="w-4 h-4 text-slate-400" />
                  <span>View Full Specs</span>
                </a>
              </div>

              {/* 4 Assurance Badges */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4">
                <div className="flex items-center gap-2 p-2.5 rounded-lg bg-surface-container-low border border-white/5">
                  <ShieldCheck className="w-4 h-4 text-primary shrink-0" />
                  <span className="text-xs text-secondary leading-snug">1-Year Warranty</span>
                </div>
                <div className="flex items-center gap-2 p-2.5 rounded-lg bg-surface-container-low border border-white/5">
                  <CreditCard className="w-4 h-4 text-primary shrink-0" />
                  <span className="text-xs text-secondary leading-snug">Flexible Pay / COD</span>
                </div>
                <div className="flex items-center gap-2 p-2.5 rounded-lg bg-surface-container-low border border-white/5">
                  <Rocket className="w-4 h-4 text-primary shrink-0" />
                  <span className="text-xs text-secondary leading-snug">24h Dispatch</span>
                </div>
                <div className="flex items-center gap-2 p-2.5 rounded-lg bg-surface-container-low border border-white/5">
                  <Receipt className="w-4 h-4 text-primary shrink-0" />
                  <span className="text-xs text-secondary leading-snug">GST Invoice Ready</span>
                </div>
              </div>
            </div>

            {/* Hero Media Spec Card */}
            <div className="lg:col-span-5 relative">
              <div className="relative rounded-2xl bg-surface-container overflow-hidden shadow-[0_16px_40px_rgba(0,0,0,0.8)] border border-white/10 group">
                <div className="relative h-96 w-full overflow-hidden bg-surface-container-lowest">
                  {isVideoUrl(heroMedia.mediaUrl) ? (
                    <video
                      src={heroMedia.mediaUrl}
                      autoPlay
                      loop
                      muted
                      playsInline
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <img
                      src={heroMedia.mediaUrl || "/images/landing/hero-gflash.jpg"}
                      alt="The Xevora QuadBeam Pro on a stand projecting a gobo pattern onto a dark wall"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  )}
                  {/* Floating Callout Tags */}
                  {heroMedia.tag1 && (
                    <div className="absolute top-4 left-4 px-3 py-1 rounded bg-surface-container-lowest/80 backdrop-blur-md flex items-center gap-2 border border-white/10">
                      <span className="w-2 h-2 rounded-full bg-primary-container animate-pulse" />
                      <span className="text-xs font-semibold text-white">{heroMedia.tag1}</span>
                    </div>
                  )}
                  {heroMedia.tag2 && (
                    <div className="absolute bottom-4 right-4 px-3 py-1 rounded bg-surface-container-lowest/80 backdrop-blur-md flex items-center gap-1.5 border border-white/10">
                      <Layers className="w-3.5 h-3.5 text-primary" />
                      <span className="text-xs font-semibold text-white">{heroMedia.tag2}</span>
                    </div>
                  )}
                </div>

                {/* Card Bottom Specs Ribbon */}
                <div className="p-6 bg-surface-container-high flex items-center justify-between border-t border-white/5">
                  <div>
                    <div className="font-bold text-base text-white">QuadBeam Pro Series</div>
                    <div className="text-xs text-secondary">Compact 30W creator spotlight</div>
                  </div>
                  <div className="text-right">
                    <div className="text-[11px] text-primary uppercase font-bold tracking-wider">
                      Starting From
                    </div>
                    <div className="font-bold text-lg text-white">
                      ₹{heroStartingPrice.toLocaleString("en-IN")}{heroStartingMrp > heroStartingPrice && (<span className="text-xs text-secondary line-through ml-1">₹{heroStartingMrp.toLocaleString("en-IN")}</span>)}
                    </div>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ── 2. VALUE PROPOSITIONS ────────────────────────────────────────── */}
      <section className="w-full bg-surface py-20 border-b border-white/5">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-12 flex flex-col gap-12">
          
          <div className="flex flex-col gap-2 max-w-2xl">
            <span className="text-xs uppercase text-primary tracking-widest font-semibold">
              Architectural Lighting
            </span>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white tracking-tight">
              Why Creators & Photographers Choose Xevora
            </h2>
            <p className="text-sm sm:text-base text-secondary leading-relaxed">
              Engineered to bypass expensive three-point lighting crews, studio rentals, and hour-long set dressings with single-point optical magic.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Feature 1 */}
            <div className="p-8 rounded-2xl bg-surface-container-low flex flex-col gap-5 hover:bg-surface-container transition-colors group border border-white/5">
              <div className="w-12 h-12 rounded-xl bg-surface-container-high text-primary-container flex items-center justify-center group-hover:scale-110 transition-transform border border-white/5">
                <Clapperboard className="w-6 h-6 text-primary-container" />
              </div>
              <div className="flex flex-col gap-2">
                <h3 className="font-bold text-lg text-white">Cinematic Look, In-Camera</h3>
                <p className="text-sm text-secondary leading-relaxed">
                  20 included gobo filters turn any blank wall into window light, hearts, dots, lines and more. No editing or masks needed — the effect is in the shot.
                </p>
              </div>
              <div className="mt-auto pt-4 flex items-center gap-2 text-primary text-xs font-semibold">
                <span>20 GOBO FILTERS INCLUDED</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </div>

            {/* Feature 2 */}
            <div className="p-8 rounded-2xl bg-surface-container-low flex flex-col gap-5 hover:bg-surface-container transition-colors group border border-white/5">
              <div className="w-12 h-12 rounded-xl bg-surface-container-high text-primary-container flex items-center justify-center group-hover:scale-110 transition-transform border border-white/5">
                <BatteryCharging className="w-6 h-6 text-primary-container" />
              </div>
              <div className="flex flex-col gap-2">
                <h3 className="font-bold text-lg text-white">Shoot Anywhere, All Day</h3>
                <p className="text-sm text-secondary leading-relaxed">
                  A 10,000 mAh built-in battery runs for 7+ hours and charges over USB Type-C. The built-in display shows how much charge is left, and the light doubles as a power bank for your phone.
                </p>
              </div>
              <div className="mt-auto pt-4 flex items-center gap-2 text-primary text-xs font-semibold">
                <span>7+ HOURS RUNTIME</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </div>

            {/* Feature 3 */}
            <div className="p-8 rounded-2xl bg-surface-container-low flex flex-col gap-5 hover:bg-surface-container transition-colors group border border-white/5">
              <div className="w-12 h-12 rounded-xl bg-surface-container-high text-primary-container flex items-center justify-center group-hover:scale-110 transition-transform border border-white/5">
                <Palette className="w-6 h-6 text-primary-container" />
              </div>
              <div className="flex flex-col gap-2">
                <h3 className="font-bold text-lg text-white">True Colour, 4 Moods</h3>
                <p className="text-sm text-secondary leading-relaxed">
                  CRI 96 shows skin tones and products true to life on camera. Switch between white, green, yellow and red light to set the mood of any shot.
                </p>
              </div>
              <div className="mt-auto pt-4 flex items-center gap-2 text-primary text-xs font-semibold">
                <span>CRI 96 • 4 COLOUR MODES</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ── 4. CHOOSE YOUR QUADBEAM PRODUCT CARDS ──────────────────────────── */}
      <section className="w-full bg-surface py-20 scroll-mt-28 border-b border-white/5" id="models">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-12 flex flex-col gap-12">
          
          <div className="text-center flex flex-col gap-2 max-w-xl mx-auto">
            <span className="text-xs uppercase text-primary tracking-widest font-semibold">
              The Light
            </span>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white tracking-tight">
              Meet the Xevora QuadBeam Pro
            </h2>
            <p className="text-sm sm:text-base text-secondary">
              One spotlight with 20 gobos in the box.
            </p>
          </div>

          <div className="grid grid-cols-1 max-w-xl mx-auto w-full gap-8 items-stretch">
            
            {/* The QuadBeam Pro */}
            {product && (
              <div className="rounded-3xl bg-surface-container p-6 sm:p-8 flex flex-col justify-between gap-8 relative shadow-[0_16px_48px_rgba(229,26,52,0.18)] border border-primary-container/30">
                
                <div className="flex flex-col gap-6">
                  <div className="aspect-square rounded-2xl bg-white overflow-hidden relative border border-white/10">
                    <img
                      src={product.image}
                      alt={product.name}
                      className="w-full h-full object-contain"
                    />
                    <div className="absolute top-4 left-4 px-3 py-1 rounded bg-primary-container text-white text-xs uppercase font-bold tracking-wider shadow-[0_0_12px_rgba(229,26,52,0.6)]">
                      {product.slotLabel}
                    </div>
                  </div>

                  <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xl sm:text-2xl font-bold text-white">{product.name}</h3>
                      {product.discount > 0 && (
                        <span className="px-2.5 py-0.5 rounded-full bg-primary-container/20 text-primary text-xs uppercase font-bold border border-primary-container/30">
                          Save {product.discount}%
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="flex text-primary-container">
                        {[...Array(5)].map((_, i) => (
                          <Star key={i} className="w-3.5 h-3.5 fill-primary-container text-primary-container" />
                        ))}
                      </div>
                      <span className="text-xs text-secondary">{product.rating} ({product.numReviews} verified studio reviews)</span>
                    </div>
                  </div>

                  <div className="flex items-baseline gap-3">
                    <span className="text-3xl sm:text-4xl font-extrabold text-white">₹{product.price.toLocaleString()}</span>
                    {product.mrp > product.price && (
                      <span className="text-lg text-secondary line-through">₹{product.mrp.toLocaleString("en-IN")}</span>
                    )}
                    <span className="text-xs text-primary font-semibold">
                      {product.stock > 0 ? "In Stock — Ships in 24 Hours" : "Available on Order"}
                    </span>
                  </div>

                  {/* Coupon Promo Banner */}
                  <div className="p-3 rounded-xl bg-surface-container-high flex items-center justify-between border border-white/5">
                    <div className="flex items-center gap-2">
                      <span className="text-primary text-xs">🎟️</span>
                      <span className="text-xs text-secondary">
                        VIP Coupon applied: <strong className="text-white">STUDIO20</strong>
                      </span>
                    </div>
                    <span className="text-xs text-primary uppercase font-bold">Active</span>
                  </div>

                  {/* Spec Bullets */}
                  <ul className="flex flex-col gap-3 text-sm text-secondary">
                    {product.specBullets.map((bullet, idx) => (
                      <li key={idx} className="flex items-center gap-2.5">
                        {idx === 0 ? (
                          <Zap className="w-4 h-4 text-primary shrink-0" />
                        ) : (
                          <CheckCircle className="w-4 h-4 text-primary shrink-0" />
                        )}
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex flex-col gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() =>
                      handleAddToCart({
                        id: product.id,
                        variationId: product.variationId,
                        name: product.name,
                        price: product.price,
                        image: product.image,
                        size: product.size,
                      })
                    }
                    className="w-full py-4 rounded-xl bg-primary-container hover:bg-tertiary-container text-white font-semibold text-sm transition-all flex items-center justify-center gap-2 shadow-[0_0_24px_rgba(229,26,52,0.4)] active:scale-98"
                  >
                    <ShoppingBag className="w-4 h-4" />
                    <span>
                      {addedItem === product.name
                        ? "Added to Cart! ✓"
                        : `Add ${product.name} — ₹${product.price.toLocaleString()}`}
                    </span>
                  </button>
                  <div className="text-[11px] text-center text-slate-400">
                    Free Express Priority Shipping • 1-Year Comprehensive Warranty
                  </div>
                </div>

              </div>
            )}

          </div>
        </div>
      </section>

      {/* ── 6. WATCH IT IN ACTION (CREATOR REELS) ────────────────────────── */}
      {SHOW_REELS && (
      <section className="w-full bg-surface py-20 border-b border-white/5" id="reels">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-12 flex flex-col gap-10">
          
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="text-xs uppercase text-primary tracking-widest font-semibold">
                In the Wild
              </span>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white tracking-tight">
                Watch It In Action
              </h2>
            </div>
            
            <div className="flex items-center justify-between sm:justify-end gap-4">
              <p className="text-xs sm:text-sm text-secondary max-w-sm hidden md:block">
                Tap any preview to see raw unedited camera footage shot exclusively with Xevora spotlights.
              </p>
              
              {/* Carousel Navigation Arrows */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => scrollReels("left")}
                  className="w-9 h-9 rounded-full bg-surface-container hover:bg-surface-container-high border border-white/10 flex items-center justify-center text-white/80 hover:text-white transition-all cursor-pointer shadow-md hover:scale-105 active:scale-95"
                  aria-label="Previous reels"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollReels("right")}
                  className="w-9 h-9 rounded-full bg-surface-container hover:bg-surface-container-high border border-white/10 flex items-center justify-center text-white/80 hover:text-white transition-all cursor-pointer shadow-md hover:scale-105 active:scale-95"
                  aria-label="Next reels"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>

          {/* Horizontal Snap-Scroll Carousel Track */}
          <div
            ref={reelsScrollRef}
            tabIndex={0}
            role="region"
            aria-label="Creator video reels"
            className="flex gap-4 overflow-x-auto scroll-smooth snap-x snap-mandatory pb-4 pt-1 -mx-4 px-4 sm:mx-0 sm:px-0"
            style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
          >
            {reelsList.map((reel) => (
              <div
                key={reel.id}
                onClick={() => setSelectedReelModal(reel)}
                className="relative rounded-2xl overflow-hidden aspect-[9/16] bg-surface-container group cursor-pointer border border-white/10 shadow-lg snap-start shrink-0 w-[calc(50%-8px)] sm:w-[calc(33.333%-11px)] md:w-[calc(20%-13px)] min-w-[170px] sm:min-w-[200px]"
              >
                {/* Thumbnail ONLY (Fast page load, no streaming video until clicked) */}
                <img
                  src={reel.thumbnailUrl || "/images/landing/reel-1.jpg"}
                  alt={reel.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).src = "/images/landing/reel-1.jpg";
                  }}
                />

                {/* Gradient Vignette Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-surface-container-lowest via-black/20 to-black/40 pointer-events-none" />

                {/* Badge Tag with Red Recording Dot */}
                <div className="absolute top-3 left-3 px-2 py-0.5 rounded bg-black/60 backdrop-blur-md text-white text-[11px] border border-white/10 uppercase tracking-wide flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
                  <span>{reel.badgeText}</span>
                </div>

                {/* Center Play Button Overlay */}
                <div className="absolute inset-0 flex items-center justify-center opacity-85 group-hover:opacity-100 group-hover:scale-110 transition-all duration-300">
                  <div className="w-11 h-11 rounded-full bg-black/60 backdrop-blur-md text-white flex items-center justify-center shadow-xl border border-white/15 group-hover:bg-[#e51a34] group-hover:border-transparent transition-colors">
                    <Play className="w-4 h-4 fill-white ml-0.5" />
                  </div>
                </div>

                {/* Bottom Details (Title + Creator Handle) */}
                <div className="absolute bottom-3 left-3 right-3 pointer-events-none">
                  <div className="font-semibold text-xs text-white truncate drop-shadow">
                    {reel.title}
                  </div>
                  <div className="text-[11px] text-secondary truncate mt-0.5">
                    {reel.creatorHandle || "@creator"}
                  </div>
                </div>
              </div>
            ))}
          </div>

        </div>
      </section>
      )}

      {/* ── Expanded Reel Modal Viewer (Fullscreen HUD Player) ── */}
      {selectedReelModal && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/90 backdrop-blur-xl animate-in fade-in"
          onClick={() => setSelectedReelModal(null)}
        >
          <div 
            className="relative w-full max-w-[380px] sm:max-w-[420px] aspect-[9/16] max-h-[92vh] bg-black rounded-3xl overflow-hidden border border-white/15 shadow-[0_0_60px_rgba(0,0,0,0.9)] flex flex-col justify-between"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Video / Image Player */}
            {isVideoUrl(selectedReelModal.videoUrl) ? (
              <video
                src={selectedReelModal.videoUrl}
                poster={selectedReelModal.thumbnailUrl || undefined}
                autoPlay
                controls
                loop
                playsInline
                className="w-full h-full object-cover"
              />
            ) : (
              <img
                src={selectedReelModal.thumbnailUrl || "/images/landing/reel-1.jpg"}
                alt={selectedReelModal.title}
                className="w-full h-full object-cover"
              />
            )}

            {/* Camera HUD Header Overlay */}
            <div className="absolute top-4 inset-x-4 flex items-center justify-between z-20 pointer-events-none">
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center gap-1.5 px-2 py-0.5 rounded bg-black/60 backdrop-blur-md border border-white/10 w-fit text-[11px] font-bold text-white">
                  <span>00:18</span>
                  <span className="text-white/40">|</span>
                  <span className="text-red-500 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
                    REC
                  </span>
                </div>
                <span className="px-2 py-0.5 rounded bg-black/70 backdrop-blur-md text-white text-[11px] border border-white/10 uppercase tracking-wide w-fit">
                  {selectedReelModal.badgeText}
                </span>
              </div>

              <div className="flex items-center gap-3 pointer-events-auto">
                <span className="text-xs font-bold tracking-widest text-white/70 uppercase">
                  XEVORA
                </span>
                <button
                  onClick={() => setSelectedReelModal(null)}
                  className="p-1.5 rounded-full bg-black/70 backdrop-blur-md text-white hover:bg-black/90 transition-colors cursor-pointer border border-white/10"
                  aria-label="Close modal"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Glass Bottom Details Capsule */}
            <div className="absolute bottom-4 inset-x-4 z-20 pointer-events-auto">
              <div className="bg-black/75 backdrop-blur-md p-4 rounded-2xl border border-white/10 shadow-lg space-y-2">
                <h3 className="font-bold text-sm text-white drop-shadow">
                  {selectedReelModal.title}
                </h3>
                <p className="text-xs text-red-400 font-semibold">
                  {selectedReelModal.creatorHandle || "@creator"}
                </p>

                {selectedReelModal.product && (
                  <div className="mt-2.5 pt-2.5 border-t border-white/10 flex items-center justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-white truncate">
                        {selectedReelModal.product.name}
                      </p>
                      <p className="text-xs font-bold text-primary">
                        ₹{(selectedReelModal.product.salePrice || selectedReelModal.product.basePrice).toLocaleString()}
                      </p>
                    </div>
                    <button
                      onClick={() => {
                        handleAddToCart({
                          id: selectedReelModal.product.id,
                          variationId: 1,
                          name: selectedReelModal.product.name,
                          price: selectedReelModal.product.salePrice || selectedReelModal.product.basePrice,
                          image: selectedReelModal.product.images?.[0] || "/images/placeholder.png",
                          size: "Standard Edition",
                        });
                        setSelectedReelModal(null);
                      }}
                      className="px-3.5 py-2 rounded-xl bg-primary-container hover:bg-red-600 text-white font-bold text-xs shadow-md transition-all cursor-pointer whitespace-nowrap"
                    >
                      Shop Spotlight
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── 7. FEATURE DEEP DIVES ────────────────────────────────────────── */}
      <section className="w-full bg-surface-container-lowest py-20 border-b border-white/5" id="gobo">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-12 flex flex-col gap-24">
          
          <div className="text-center flex flex-col gap-2 max-w-xl mx-auto">
            <span className="text-xs uppercase text-primary tracking-widest font-semibold">
              Engineering Highlights
            </span>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white tracking-tight">
              Every Feature, Up Close
            </h2>
            <p className="text-sm sm:text-base text-secondary">
              A closer look at what the QuadBeam Pro can do.
            </p>
          </div>

          {/* Wide banner: mounting */}
          <div className="flex flex-col gap-3 -mt-12">
            <a
              href="/product/15"
              className="block rounded-3xl overflow-hidden border border-white/10 shadow-xl hover:border-primary-container/40 transition-colors"
            >
              <img
                src="/images/quadbeam/quadbeam-pro-11-wide-banner.jpg"
                alt="The QuadBeam Pro on a tripod: experience seamless mounting convenience"
                width={1600}
                height={655}
                loading="lazy"
                className="w-full h-auto"
              />
            </a>
            <p className="text-xs text-secondary text-center">
              Universal mounting point — fits any standard tripod (tripod not included).
            </p>
          </div>

          {/* Deep Dive 1: 20 GOBO Effects */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6 rounded-3xl bg-surface-container overflow-hidden border border-white/10 shadow-xl group">
              <img
                src="/images/quadbeam/quadbeam-pro-03-20-filters.jpg"
                alt="The 20 gobo filter patterns included with the QuadBeam Pro"
                loading="lazy"
                className="w-full aspect-square object-cover"
              />
            </div>
            <div className="lg:col-span-6 flex flex-col gap-5">
              <span className="inline-flex px-3 py-1 rounded bg-surface-container text-primary text-xs uppercase font-semibold w-fit border border-white/5">
                QuadBeam Pro
              </span>
              <h3 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                20 Gobo Effects — Any Wall Becomes a Film Set
              </h3>
              <p className="text-base text-secondary leading-relaxed">
                Project windows, hearts, dots, lines and more onto any wall. Put a filter in the silicone holder and the pattern appears instantly — no editing needed.
              </p>
              <div className="grid grid-cols-2 gap-4 pt-2">
                <div className="p-4 rounded-xl bg-surface-container-low flex flex-col gap-1 border border-white/5">
                  <span className="text-xl font-bold text-white">20 Filters</span>
                  <span className="text-xs text-secondary">All included in the box</span>
                </div>
                <div className="p-4 rounded-xl bg-surface-container-low flex flex-col gap-1 border border-white/5">
                  <span className="text-xl font-bold text-white">Instant</span>
                  <span className="text-xs text-secondary">Silicone holder, swap in seconds</span>
                </div>
              </div>
            </div>
          </div>

          {/* Deep Dive 2: 7+ Hour Battery */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6 order-2 lg:order-1 flex flex-col gap-5">
              <span className="inline-flex px-3 py-1 rounded bg-surface-container text-primary text-xs uppercase font-semibold w-fit border border-white/5">
                Power Endurance
              </span>
              <h3 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                7+ Hour Battery. Shoot All Day.
              </h3>
              <p className="text-base text-secondary leading-relaxed">
                The 10,000 mAh built-in battery runs for 7+ hours on one charge and recharges over USB Type-C. A digital display shows exactly how much charge is left, and the light doubles as a power bank for your phone.
              </p>
              <div className="flex items-center gap-8 pt-2">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-surface-container-high border border-white/5 text-primary">
                    <Timer className="w-6 h-6 text-primary-container" />
                  </div>
                  <div>
                    <div className="font-bold text-sm text-white">7+ Hours</div>
                    <div className="text-xs text-secondary">On one charge</div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-surface-container-high border border-white/5 text-primary">
                    <Zap className="w-6 h-6 text-primary-container" />
                  </div>
                  <div>
                    <div className="font-bold text-sm text-white">Power Bank</div>
                    <div className="text-xs text-secondary">Charges your phone</div>
                  </div>
                </div>
              </div>
            </div>
            <div className="lg:col-span-6 order-1 lg:order-2 rounded-3xl bg-surface-container overflow-hidden border border-white/10 shadow-xl group">
              <img
                src="/images/landing/battery-architecture.jpg"
                alt="The QuadBeam Pro held in one hand"
                className="w-full aspect-[4/3] object-cover group-hover:scale-102 transition-transform duration-500"
              />
            </div>
          </div>

          {/* Deep Dive 3: Box Contents */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6 rounded-3xl bg-surface-container overflow-hidden border border-white/10 shadow-xl group">
              <img
                src="/images/quadbeam/quadbeam-pro-02-specs-and-package.jpg"
                alt="QuadBeam Pro key specs and package contents"
                loading="lazy"
                className="w-full aspect-square object-cover"
              />
            </div>
            <div className="lg:col-span-6 flex flex-col gap-5">
              <span className="inline-flex px-3 py-1 rounded bg-surface-container text-primary text-xs uppercase font-semibold w-fit border border-white/5">
                Ready Out Of The Box
              </span>
              <h3 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                Complete Creator Kit in the Box
              </h3>
              <p className="text-base text-secondary leading-relaxed">
                Everything you need to start shooting is in the box. The light also fits any standard tripod (tripod not included).
              </p>
              <div className="grid grid-cols-2 gap-3 pt-2">
                {[
                  "QuadBeam Pro Flashlight",
                  "20 Gobo Filters",
                  "Silicone Filter Holder",
                  "USB Type-C Cable",
                  "Safety Lanyard",
                  "Instruction Manual"
                ].map((item, idx) => (
                  <div key={idx} className="flex items-center gap-2 p-3 rounded-lg bg-surface-container-low text-xs sm:text-sm text-white border border-white/5">
                    <Check className="w-4 h-4 text-primary shrink-0" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Deep Dive 4: 30W Spotlight Beam */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6 order-2 lg:order-1 flex flex-col gap-5">
              <span className="inline-flex px-3 py-1 rounded bg-surface-container text-primary text-xs uppercase font-semibold w-fit border border-white/5">
                QuadBeam Pro Power
              </span>
              <h3 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                30W Beam, 4 Colours
              </h3>
              <p className="text-base text-secondary leading-relaxed">
                A 30W white laser LED gives a bright, punchy beam for key light, rim light or spotlight effects. Switch to green, yellow or red light to change the mood in a click.
              </p>
              <div className="p-6 rounded-2xl bg-surface-container flex items-center justify-between border border-white/5">
                <div>
                  <div className="text-2xl font-bold text-primary-container">30W</div>
                  <div className="text-xs text-secondary">White Laser LED</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-white">4</div>
                  <div className="text-xs text-secondary">Colour Modes</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-white">96</div>
                  <div className="text-xs text-secondary">CRI Index</div>
                </div>
              </div>
            </div>
            <div className="lg:col-span-6 order-1 lg:order-2 rounded-3xl bg-surface-container overflow-hidden border border-white/10 shadow-xl group">
              <img
                src="/images/quadbeam/quadbeam-pro-04-4-colours.jpg"
                alt="The QuadBeam Pro lighting a model in white, green, yellow and red"
                loading="lazy"
                className="w-full aspect-square object-cover"
              />
            </div>
          </div>

          {/* Deep Dive 5: Flexible Beam Adjustment */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6 rounded-3xl bg-surface-container overflow-hidden border border-white/10 shadow-xl">
              <img
                src="/images/quadbeam/quadbeam-pro-05-zoom.jpg"
                alt="Adjustable telescopic zoom: pull the lens forward to go from a wide beam to a focused beam"
                loading="lazy"
                className="w-full aspect-square object-cover"
              />
            </div>
            <div className="lg:col-span-6 flex flex-col gap-5">
              <span className="inline-flex px-3 py-1 rounded bg-surface-container text-primary text-xs uppercase font-semibold w-fit border border-white/5">
                Optic Zoom Control
              </span>
              <h3 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                Flexible Beam — Tight or Wide, You Decide
              </h3>
              <p className="text-base text-secondary leading-relaxed">
                Pull the lens forward to focus the beam into a sharp circle, or push it back for a wide floodlight. Switch between a pin-point spotlight and a soft wash in seconds.
              </p>
              <div className="flex items-center gap-4 pt-2">
                <div className="flex-1 p-4 rounded-xl bg-surface-container-low border border-white/5">
                  <div className="text-xl font-bold text-white">Focused Beam</div>
                  <div className="text-xs text-secondary mt-1">Sharp gobo shadows</div>
                </div>
                <div className="flex-1 p-4 rounded-xl bg-surface-container-low border border-white/5">
                  <div className="text-xl font-bold text-white">Wide Flood</div>
                  <div className="text-xs text-secondary mt-1">Soft, even light</div>
                </div>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* ── 7B. REVIEWS: invite buyers to share (real reviews only) ───────────────────────── */}
      <section className="w-full bg-surface-container-lowest py-20 border-b border-white/5" id="reviews">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-12 flex flex-col gap-12">

          {showSampleReviews && (
            <div className="flex flex-col gap-8">
              <div className="text-center flex flex-col items-center gap-3">
                <span className="text-xs uppercase text-primary tracking-widest font-semibold">
                  Reviews
                </span>
                <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white tracking-tight">
                  What buyers say
                </h2>
                <span className="text-xs text-secondary px-3 py-1 rounded-full border border-white/10">
                  Sample reviews to preview the layout. They only show on the test site.
                </span>
              </div>

              <div
                className="flex gap-4 overflow-x-auto snap-x snap-mandatory pb-4 -mx-4 px-4 sm:mx-0 sm:px-0"
                style={{ scrollbarWidth: "none" }}
              >
                {SAMPLE_REVIEWS.map((review) => (
                  <div
                    key={review.name}
                    className="snap-start shrink-0 w-[280px] sm:w-[320px] p-6 rounded-2xl bg-surface-container border border-white/5 flex flex-col gap-4"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`w-4 h-4 ${i < review.rating ? "fill-primary-container text-primary-container" : "text-white/20"}`}
                          />
                        ))}
                      </div>
                      <span className="text-[10px] uppercase tracking-wider text-secondary/70 border border-white/10 rounded px-1.5 py-0.5">
                        Sample
                      </span>
                    </div>
                    <p className="text-sm text-secondary leading-relaxed">&ldquo;{review.text}&rdquo;</p>
                    <div className="mt-auto pt-3 border-t border-white/5 flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-surface-container-highest flex items-center justify-center text-primary font-bold text-xs shrink-0">
                        {review.name.split(" ").map((w) => w[0]).join("").slice(0, 2)}
                      </div>
                      <div>
                        <div className="font-semibold text-sm text-white">{review.name}</div>
                        <div className="text-xs text-secondary">{review.city}</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="max-w-2xl mx-auto flex flex-col items-center text-center gap-4">
            {!showSampleReviews && (
              <span className="text-xs uppercase text-primary tracking-widest font-semibold">
                Reviews
              </span>
            )}
            <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
              Share your experience
            </h2>
            <p className="text-sm sm:text-base text-secondary leading-relaxed">
              Bought a QuadBeam Pro? Tell us how it&apos;s working for you. We&apos;d love to hear about your shoots.
            </p>
            <a
              href="https://wa.me/919100140616?text=Hi%20Xevora%2C%20here%27s%20my%20review%20of%20the%20QuadBeam%20Pro%3A%20"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 px-6 py-3 rounded-lg bg-primary-container text-white font-semibold text-sm hover:bg-tertiary-container transition-colors flex items-center gap-2"
            >
              Send your review on WhatsApp
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>

        </div>
      </section>

      {/* ── 8. INTERACTIVE FAQ ACCORDION ─────────────────────────────────── */}
      <section className="w-full bg-surface py-20 border-b border-white/5" id="faq">
        <div className="max-w-[880px] mx-auto px-4 sm:px-6 lg:px-12 flex flex-col gap-12">
          
          <div className="text-center flex flex-col gap-2">
            <span className="text-xs uppercase text-primary tracking-widest font-semibold">
              Questions & Answers
            </span>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white tracking-tight">
              Frequently Asked Questions
            </h2>
            <p className="text-sm sm:text-base text-secondary">
              Everything you need to know about the Xevora QuadBeam Pro platform.
            </p>
          </div>

          <div className="flex flex-col gap-3">
            {faqs.map((faq, index) => {
              const isOpen = openFaq === index;
              return (
                <div
                  key={index}
                  className="rounded-xl bg-surface-container-low overflow-hidden transition-all border border-white/5"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : index)}
                    className="w-full p-5 text-left flex items-center justify-between gap-4 cursor-pointer hover:bg-surface-container transition-colors"
                  >
                    <span className="font-semibold text-base sm:text-lg text-white">
                      {faq.q}
                    </span>
                    <ChevronDown
                      className={`w-5 h-5 text-primary transition-transform duration-300 shrink-0 ${
                        isOpen ? "rotate-180 text-primary-container" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-5 pt-1 text-sm text-secondary leading-relaxed border-t border-white/5 animate-fadeIn">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

        </div>
      </section>

      {/* ── 9. FINAL CONVERSION CTA BANNER ───────────────────────────────── */}
      <section className="w-full bg-surface-container-lowest py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-primary-container/5 to-transparent pointer-events-none" />
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-12 relative z-10 text-center flex flex-col items-center gap-8">
          
          <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-surface-container text-primary text-xs uppercase border border-white/5">
            <span className="w-2 h-2 rounded-full bg-primary-container animate-ping" />
            Limited Launch Units Remaining
          </div>

          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white max-w-3xl leading-tight">
            Ready to upgrade your lighting to{" "}
            <span className="text-primary-container drop-shadow-[0_0_24px_rgba(229,26,52,0.45)]">
              cinema standards?
            </span>
          </h2>

          <p className="text-base sm:text-lg text-secondary max-w-xl leading-relaxed">
            Join over 50,000 filmmakers who retired bulky softboxes and flat lights. Free insured express shipping.
          </p>

          <div className="flex flex-col sm:flex-row items-center gap-4">
            <a
              href="#models"
              className="px-10 py-4 rounded-xl bg-primary-container text-white font-semibold text-sm hover:bg-tertiary-container shadow-[0_0_32px_rgba(229,26,52,0.5)] transition-all flex items-center gap-2 group"
            >
              <span>Claim Your Xevora QuadBeam Pro</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </a>

            <a
              href="/product/15"
              className="px-8 py-4 rounded-xl bg-surface-container text-white hover:bg-surface-container-high font-semibold text-sm transition-colors border border-white/5"
            >
              View Full Specs
            </a>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-6 pt-4 text-secondary text-xs">
            <span className="flex items-center gap-1.5">
              <Check className="w-4 h-4 text-primary" />
              1-Year Warranty
            </span>
            <span className="flex items-center gap-1.5">
              <Check className="w-4 h-4 text-primary" />
              24h Express Air Dispatch
            </span>
          </div>

        </div>
      </section>

    </div>
  );
}
