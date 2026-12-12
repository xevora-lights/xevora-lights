import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";

const HIGHLIGHTS: { title: string; text: string }[] = [
  { title: "4 colours + 20 gobo patterns", text: "Set the mood for reels, portraits and parties." },
  { title: "Pull-to-zoom lens", text: "From a soft, wide flood to a sharp spotlight in seconds." },
  { title: "10,000 mAh battery", text: "7+ hours of light, and it charges your phone too." },
  { title: "CRI 96 colour accuracy", text: "Skin tones and products look true to life on camera." },
  { title: "Aluminium, splash-resistant body", text: "Made for outdoor shoots, travel and treks." },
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
            One light. Every kind of shoot.
          </h2>
          <p className="text-sm sm:text-base text-secondary leading-relaxed">
            An ordinary torch gives you one flat white beam. The QuadBeam Pro adds colour, patterns, zoom and all-day power, so a
            single light covers your content, your events and your phone&apos;s battery.
          </p>
          <ul className="flex flex-col gap-3">
            {HIGHLIGHTS.map((item) => (
              <li key={item.title} className="flex items-start gap-3 text-sm">
                <Check className="w-4 h-4 text-primary mt-0.5 shrink-0" />
                <span>
                  <span className="font-semibold text-white">{item.title}</span>
                  <span className="text-secondary"> · {item.text}</span>
                </span>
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
