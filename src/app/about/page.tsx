import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Check,
  ShieldCheck,
  BatteryCharging,
  MessageCircle,
  MapPin,
  Mail,
  Phone,
} from "lucide-react";

export const metadata = {
  title: "About Xevora Lights",
  description:
    "Xevora Lights makes the QuadBeam Pro: a compact 30W creator light with 4 colour modes, 20 gobo filters, CRI 96 colour and a 7+ hour battery. A brand of Ankart Enterprises, Hyderabad.",
};

const features = [
  "30W white laser LED with telescopic zoom",
  "4 colour modes: white, green, yellow and red",
  "20 gobo filters with a silicone filter holder",
  "CRI 96 for true-to-life colours",
  "10,000 mAh built-in battery that runs 7+ hours and works as a power bank",
  "Aluminium body, splash resistant, fits standard tripods",
];

const promises = [
  {
    icon: BatteryCharging,
    title: "Honest specs",
    text: "We list only what the light really does. We tested the 7+ hour battery life ourselves.",
  },
  {
    icon: ShieldCheck,
    title: "1-year warranty",
    text: "Every QuadBeam Pro comes with a 1-year warranty.",
  },
  {
    icon: MessageCircle,
    title: "Help when you need it",
    text: "Reach us on WhatsApp, phone or email, before or after you buy.",
  },
];

export default function AboutPage() {
  return (
    <div className="w-full bg-[#0e0e12] text-[#e4e1e7] min-h-screen">

      {/* ── 1. INTRO ─────────────────────────────────────────────────────── */}
      <section className="w-full py-16 lg:py-24 border-b border-white/5">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-12 grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-center">
          <div className="flex flex-col gap-6">
            <span className="text-xs uppercase tracking-widest text-primary font-semibold">
              About Xevora
            </span>
            <h1 className="text-4xl sm:text-5xl font-extrabold text-white tracking-tight leading-[1.08]">
              Lighting made for creators
            </h1>
            <p className="text-base sm:text-lg text-secondary leading-relaxed max-w-xl">
              Xevora Lights is a lighting brand from Hyderabad. We make the QuadBeam Pro: one compact light for photos, videos and creative effects, built for creators who shoot anywhere.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href="/product/15"
                className="px-6 py-3 rounded-lg bg-primary-container text-white font-semibold text-sm hover:bg-tertiary-container transition-colors flex items-center gap-2"
              >
                See the QuadBeam Pro
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/contact"
                className="px-6 py-3 rounded-lg bg-surface-container text-white font-semibold text-sm hover:bg-surface-container-high transition-colors border border-white/5"
              >
                Contact us
              </Link>
            </div>
          </div>

          <div className="relative w-full aspect-[4/3] rounded-3xl overflow-hidden border border-white/10 shadow-xl">
            <Image
              src="/images/product/thumb-in-hand.jpg"
              alt="The Xevora QuadBeam Pro held in one hand"
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
          </div>
        </div>
      </section>

      {/* ── 2. WHAT WE MAKE ──────────────────────────────────────────────── */}
      <section className="w-full py-16 lg:py-24 bg-surface border-b border-white/5">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-12 grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-center">
          <div className="relative w-full aspect-square rounded-3xl overflow-hidden bg-white border border-white/10 shadow-xl">
            <Image
              src="/images/quadbeam/quadbeam-pro-01-main.jpg"
              alt="The Xevora QuadBeam Pro with its silicone filter holder and 20 gobo filters"
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-contain"
            />
          </div>

          <div className="flex flex-col gap-6">
            <span className="text-xs uppercase tracking-widest text-primary font-semibold">
              What we make
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold text-white tracking-tight">
              The QuadBeam Pro
            </h2>
            <p className="text-base text-secondary leading-relaxed">
              Our first light puts everything a creator needs into one hand-held body.
            </p>
            <ul className="flex flex-col gap-3">
              {features.map((feature) => (
                <li key={feature} className="flex items-start gap-3 text-sm sm:text-base text-secondary">
                  <Check className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
            <Link
              href="/product/15"
              className="w-fit px-6 py-3 rounded-lg bg-primary-container text-white font-semibold text-sm hover:bg-tertiary-container transition-colors flex items-center gap-2"
            >
              View full details
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* ── 3. WHAT YOU CAN EXPECT ───────────────────────────────────────── */}
      <section className="w-full py-16 lg:py-24 border-b border-white/5">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-12 flex flex-col gap-10">
          <div className="flex flex-col gap-2 max-w-2xl">
            <span className="text-xs uppercase tracking-widest text-primary font-semibold">
              Our promise
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold text-white tracking-tight">
              What you can expect from us
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {promises.map((promise) => (
              <div
                key={promise.title}
                className="p-8 rounded-2xl bg-surface-container-low border border-white/5 flex flex-col gap-4"
              >
                <div className="w-12 h-12 rounded-xl bg-surface-container-high flex items-center justify-center border border-white/5">
                  <promise.icon className="w-6 h-6 text-primary-container" />
                </div>
                <h3 className="font-bold text-lg text-white">{promise.title}</h3>
                <p className="text-sm text-secondary leading-relaxed">{promise.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── 4. WHO WE ARE & CONTACT ──────────────────────────────────────── */}
      <section className="w-full py-16 lg:py-20 bg-surface">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-12">
          <div className="p-8 sm:p-10 rounded-3xl bg-surface-container border border-white/5 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="flex flex-col gap-2">
              <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                Talk to us
              </h2>
              <p className="text-sm text-secondary">
                Xevora Lights is a brand of Ankart Enterprises.
              </p>
              <div className="flex flex-col sm:flex-row sm:flex-wrap gap-x-6 gap-y-2 pt-3 text-sm text-secondary">
                <span className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-primary shrink-0" />
                  Hyderabad, Telangana
                </span>
                <a href="tel:+919100140616" className="flex items-center gap-2 hover:text-white transition-colors">
                  <Phone className="w-4 h-4 text-primary shrink-0" />
                  +91 91001 40616
                </a>
                <a href="mailto:Xevora.Lights@gmail.com" className="flex items-center gap-2 hover:text-white transition-colors">
                  <Mail className="w-4 h-4 text-primary shrink-0" />
                  Xevora.Lights@gmail.com
                </a>
              </div>
            </div>
            <Link
              href="/contact"
              className="w-fit px-6 py-3 rounded-lg bg-primary-container text-white font-semibold text-sm hover:bg-tertiary-container transition-colors flex items-center gap-2"
            >
              Contact us
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

    </div>
  );
}
