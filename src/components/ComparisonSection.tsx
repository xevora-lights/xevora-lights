import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";

const HIGHLIGHTS = [
  "4 colour modes and 20 gobo filters",
  "Telescopic zoom from wide flood to focused beam",
  "10,000 mAh battery: 7+ hours, and it charges your phone",
  "CRI 96 for true-to-life colours on camera",
];

/**
 * "Experience the Difference" comparison image with a short summary.
 * Image beside the text on desktop, full width on phones.
 */
export default function ComparisonSection({
  ctaHref,
  ctaLabel,
  className = "",
}: {
  ctaHref?: string;
  ctaLabel?: string;
  className?: string;
}) {
  return (
    <section className={`w-full py-20 border-b border-white/5 ${className}`} id="compare">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-12 grid grid-cols-1 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] gap-10 lg:gap-16 items-center">
        <div className="flex flex-col gap-5 order-2 lg:order-1">
          <span className="text-xs uppercase text-primary tracking-widest font-semibold">Why QuadBeam Pro</span>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white tracking-tight">
            More than a flashlight
          </h2>
          <p className="text-sm sm:text-base text-secondary leading-relaxed">
            Most torches give you one plain white beam. The QuadBeam Pro is a creative light, a spotlight and a power bank in one
            aluminium body.
          </p>
          <ul className="flex flex-col gap-3">
            {HIGHLIGHTS.map((item) => (
              <li key={item} className="flex items-start gap-3 text-sm text-white">
                <Check className="w-4 h-4 text-primary mt-0.5 shrink-0" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
          {ctaHref && ctaLabel && (
            <Link
              href={ctaHref}
              className="self-start mt-2 px-6 py-3 rounded-lg bg-primary-container text-white font-semibold text-sm hover:bg-tertiary-container transition-colors flex items-center gap-2"
            >
              {ctaLabel}
              <ArrowRight className="w-4 h-4" />
            </Link>
          )}
        </div>

        <div className="order-1 lg:order-2">
          <Image
            src="/images/quadbeam/quadbeam-pro-09-comparison.jpg"
            alt="Experience the difference: Xevora QuadBeam Pro compared with ordinary flashlights. 4 colour modes, 30W white laser LED, telescopic zoom, 10,000 mAh battery, digital battery display, USB Type-C charging, aluminium body, splash resistant, power bank, 7+ hours battery life and CRI 96."
            width={1200}
            height={1200}
            sizes="(min-width: 1024px) 640px, 100vw"
            className="w-full max-w-[640px] mx-auto h-auto rounded-2xl border border-white/10 shadow-2xl"
          />
        </div>
      </div>
    </section>
  );
}
