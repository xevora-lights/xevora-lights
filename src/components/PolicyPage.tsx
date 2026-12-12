import Link from "next/link";
import { Mail, Phone, MapPin } from "lucide-react";

export interface PolicySection {
  title: string;
  body: string[];
  highlight?: boolean;
}

interface PolicyPageProps {
  title: string;
  updated: string;
  intro: string;
  sections: PolicySection[];
}

// Shared layout for the store's policy pages (shipping, returns, privacy, terms).
export default function PolicyPage({ title, updated, intro, sections }: PolicyPageProps) {
  return (
    <main className="w-full min-h-screen bg-[#0e0e12] text-[#e4e1e7]">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16 lg:py-24 flex flex-col gap-8">
        <div className="flex flex-col gap-3">
          <span className="text-xs uppercase tracking-widest text-primary font-semibold">
            Policies
          </span>
          <h1 className="text-4xl sm:text-5xl font-extrabold text-white tracking-tight">
            {title}
          </h1>
          <p className="text-xs text-secondary">Last updated: {updated}</p>
          <p className="text-base text-secondary leading-relaxed">{intro}</p>
        </div>

        {sections.map((section) => (
          <section
            key={section.title}
            className={`p-6 sm:p-8 rounded-2xl border flex flex-col gap-3 ${
              section.highlight
                ? "bg-primary-container/10 border-primary/30"
                : "bg-surface-container-low border-white/5"
            }`}
          >
            <h2 className="text-xl font-bold text-white">{section.title}</h2>
            {section.body.map((line) => (
              <p key={line} className="text-sm sm:text-base text-secondary leading-relaxed">
                {line}
              </p>
            ))}
          </section>
        ))}

        <section className="p-6 sm:p-8 rounded-2xl bg-surface-container border border-white/5 flex flex-col gap-4">
          <h2 className="text-xl font-bold text-white">Contact us</h2>
          <ul className="flex flex-col gap-3 text-sm text-secondary">
            <li className="flex items-center gap-3">
              <Mail className="w-4 h-4 text-primary shrink-0" />
              <a href="mailto:Xevora.Lights@gmail.com" className="hover:text-white transition-colors">
                Xevora.Lights@gmail.com
              </a>
            </li>
            <li className="flex items-center gap-3">
              <Phone className="w-4 h-4 text-primary shrink-0" />
              <a href="tel:+919100140616" className="hover:text-white transition-colors">
                +91 91001 40616 (phone and WhatsApp)
              </a>
            </li>
            <li className="flex items-center gap-3">
              <MapPin className="w-4 h-4 text-primary shrink-0" />
              <span>Hyderabad, Telangana</span>
            </li>
          </ul>
          <Link href="/contact" className="text-sm text-white underline hover:text-primary transition-colors w-fit">
            Go to the Support page
          </Link>
        </section>
      </div>
    </main>
  );
}
