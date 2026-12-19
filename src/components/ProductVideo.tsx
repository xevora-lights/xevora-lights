/**
 * 36-second QuadBeam Pro demo video with voiceover.
 * It loads only when the visitor presses play (preload="none"), so it
 * does not slow down the page.
 */
export default function ProductVideo({ className = "" }: { className?: string }) {
  return (
    <section className={`w-full py-20 border-b border-white/5 ${className}`} id="video">
      <div className="max-w-[1100px] mx-auto px-4 sm:px-6 lg:px-12 flex flex-col gap-8">
        <div className="flex flex-col gap-2 max-w-2xl">
          <span className="text-xs uppercase text-primary tracking-widest font-semibold">Watch it in action</span>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white tracking-tight">
            See the QuadBeam Pro in 36 seconds
          </h2>
          <p className="text-sm sm:text-base text-secondary leading-relaxed">
            Colours, gobo patterns, telescopic zoom, the battery display and the built-in power bank, all in one short video.
          </p>
        </div>

        <div className="w-full aspect-video rounded-2xl overflow-hidden border border-white/10 shadow-2xl bg-black">
          <video
            className="w-full h-full object-contain"
            src="/videos/product/quadbeam-pro-demo.mp4"
            poster="/images/quadbeam/quadbeam-pro-demo-poster.jpg"
            controls
            playsInline
            preload="none"
            aria-label="Xevora QuadBeam Pro product video"
          >
            Your browser can&apos;t play this video.{" "}
            <a href="/videos/product/quadbeam-pro-demo.mp4" className="underline">
              Download it instead
            </a>
            .
          </video>
        </div>
      </div>
    </section>
  );
}
