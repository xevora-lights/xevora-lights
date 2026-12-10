"use client";

import { useState } from "react";
import Link from "next/link";
import { MessageCircle, Phone, Mail, Send, ArrowRight } from "lucide-react";

const WHATSAPP_NUMBER = "919100140616";
const PHONE_DISPLAY = "+91 91001 40616";
const EMAIL = "Xevora.Lights@gmail.com";

const channels = [
  {
    icon: MessageCircle,
    title: "WhatsApp",
    detail: PHONE_DISPLAY,
    text: "Message us on WhatsApp.",
    action: "Open WhatsApp",
    href: `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent("Hello Xevora, I need help with my QuadBeam Pro.")}`,
    external: true,
  },
  {
    icon: Phone,
    title: "Phone",
    detail: PHONE_DISPLAY,
    text: "Call us to talk it through.",
    action: "Call us",
    href: "tel:+919100140616",
    external: false,
  },
  {
    icon: Mail,
    title: "Email",
    detail: EMAIL,
    text: "Write to us with your question.",
    action: "Email us",
    href: `mailto:${EMAIL}`,
    external: false,
  },
];

const answers = [
  {
    q: "How do I charge the QuadBeam Pro?",
    a: "Use the USB Type-C cable in the box. The digital display on the body shows how much charge is left.",
  },
  {
    q: "How long does the battery last?",
    a: "7+ hours on one full charge, from the 10,000 mAh built-in battery.",
  },
  {
    q: "How do I use the gobo filters?",
    a: "Fit the silicone filter holder over the front of the light and put a filter in it. Swap filters to change the pattern.",
  },
  {
    q: "Can it charge my phone?",
    a: "Yes. Connect your phone with a USB cable and the light works as a power bank.",
  },
  {
    q: "Is a tripod included?",
    a: "No. The light has a universal mounting point that fits standard tripods.",
  },
  {
    q: "What does the warranty cover?",
    a: "Every QuadBeam Pro comes with a 1-year warranty. If something goes wrong, contact us with your order number and a photo or video of the problem.",
  },
  {
    q: "Can I return or exchange it?",
    a: "No. We don't accept returns or exchanges once an order is delivered. You can cancel an order any time before it ships.",
  },
];

export default function ContactPage() {
  const [name, setName] = useState("");
  const [orderNumber, setOrderNumber] = useState("");
  const [message, setMessage] = useState("");

  const canSend = name.trim() !== "" && message.trim() !== "";

  // The message goes out through the customer's own WhatsApp or email app,
  // so it always reaches us (the site has no server-side inbox).
  const composeText = () => {
    const lines = [`Name: ${name.trim()}`];
    if (orderNumber.trim()) lines.push(`Order number: ${orderNumber.trim()}`);
    lines.push("", message.trim());
    return lines.join("\n");
  };

  const sendOnWhatsApp = () => {
    window.open(
      `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(composeText())}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  const sendByEmail = () => {
    const subject = orderNumber.trim() ? `Support request: order ${orderNumber.trim()}` : "Support request";
    window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(composeText())}`;
  };

  const inputClass =
    "bg-surface-container px-4 py-3 rounded-xl text-white text-sm placeholder:text-secondary/50 border border-white/5 focus:outline-none focus:border-primary-container transition-colors";

  return (
    <div className="w-full bg-[#0e0e12] text-[#e4e1e7] min-h-screen">

      {/* ── 1. HOW TO REACH US ───────────────────────────────────────────── */}
      <section className="w-full py-16 lg:py-24 border-b border-white/5">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-12 flex flex-col gap-10">
          <div className="flex flex-col gap-3 max-w-2xl">
            <span className="text-xs uppercase tracking-widest text-primary font-semibold">
              Support
            </span>
            <h1 className="text-4xl sm:text-5xl font-extrabold text-white tracking-tight leading-[1.08]">
              How can we help?
            </h1>
            <p className="text-base sm:text-lg text-secondary leading-relaxed">
              Questions about the QuadBeam Pro or your order? Message us on WhatsApp, call, or send an email.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {channels.map((channel) => (
              <div
                key={channel.title}
                className="p-8 rounded-2xl bg-surface-container-low border border-white/5 flex flex-col gap-4"
              >
                <div className="w-12 h-12 rounded-xl bg-surface-container-high flex items-center justify-center border border-white/5">
                  <channel.icon className="w-6 h-6 text-primary-container" />
                </div>
                <div>
                  <h2 className="font-bold text-lg text-white">{channel.title}</h2>
                  <div className="text-sm text-white mt-1 break-all">{channel.detail}</div>
                  <p className="text-sm text-secondary mt-2">{channel.text}</p>
                </div>
                <a
                  href={channel.href}
                  {...(channel.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  className="mt-auto w-full py-3 rounded-xl bg-primary-container text-white font-semibold text-sm hover:bg-tertiary-container transition-colors flex items-center justify-center gap-2"
                >
                  {channel.action}
                  <ArrowRight className="w-4 h-4" />
                </a>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── 2. SEND A MESSAGE ────────────────────────────────────────────── */}
      <section className="w-full py-16 lg:py-24 bg-surface border-b border-white/5">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-12 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
          <div className="lg:col-span-5 flex flex-col gap-3">
            <span className="text-xs uppercase tracking-widest text-primary font-semibold">
              Send a message
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold text-white tracking-tight">
              Tell us what you need
            </h2>
            <p className="text-sm sm:text-base text-secondary leading-relaxed">
              Fill this in and send it on WhatsApp or by email. Your app opens with the message ready to send.
            </p>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (canSend) sendOnWhatsApp();
            }}
            className="lg:col-span-7 bg-surface-container-low p-6 sm:p-8 rounded-3xl border border-white/5 flex flex-col gap-5"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="flex flex-col gap-2">
                <label htmlFor="name" className="text-xs font-semibold text-white uppercase tracking-wider">
                  Your name <span className="text-primary-container">*</span>
                </label>
                <input
                  id="name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div className="flex flex-col gap-2">
                <label htmlFor="orderNumber" className="text-xs font-semibold text-white uppercase tracking-wider">
                  Order number <span className="text-secondary/60 normal-case font-normal">(if you have one)</span>
                </label>
                <input
                  id="orderNumber"
                  type="text"
                  value={orderNumber}
                  onChange={(e) => setOrderNumber(e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="message" className="text-xs font-semibold text-white uppercase tracking-wider">
                Message <span className="text-primary-container">*</span>
              </label>
              <textarea
                id="message"
                rows={5}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="How can we help?"
                className={`${inputClass} resize-none`}
              />
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <button
                type="submit"
                disabled={!canSend}
                className="flex-1 py-3.5 rounded-xl bg-primary-container text-white font-semibold text-sm hover:bg-tertiary-container transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <MessageCircle className="w-4 h-4" />
                Send on WhatsApp
              </button>
              <button
                type="button"
                onClick={sendByEmail}
                disabled={!canSend}
                className="flex-1 py-3.5 rounded-xl bg-surface-container-high text-white font-semibold text-sm hover:bg-surface-bright transition-colors flex items-center justify-center gap-2 border border-white/5 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Send className="w-4 h-4" />
                Send by email
              </button>
            </div>
          </form>
        </div>
      </section>

      {/* ── 3. QUICK ANSWERS ─────────────────────────────────────────────── */}
      <section className="w-full py-16 lg:py-24">
        <div className="max-w-[880px] mx-auto px-4 sm:px-6 lg:px-12 flex flex-col gap-8">
          <div className="flex flex-col gap-2">
            <span className="text-xs uppercase tracking-widest text-primary font-semibold">
              Quick answers
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold text-white tracking-tight">
              Common questions
            </h2>
          </div>

          <div className="flex flex-col gap-3">
            {answers.map((item) => (
              <div key={item.q} className="p-5 sm:p-6 rounded-2xl bg-surface-container-low border border-white/5">
                <h3 className="font-semibold text-base text-white">{item.q}</h3>
                <p className="text-sm text-secondary leading-relaxed mt-2">{item.a}</p>
              </div>
            ))}
          </div>

          <p className="text-sm text-secondary">
            For delivery and cancellations, see our{" "}
            <Link href="/shipping-policy" className="text-white underline hover:text-primary transition-colors">
              Shipping policy
            </Link>{" "}
            and{" "}
            <Link href="/cancellation-returns" className="text-white underline hover:text-primary transition-colors">
              Cancellation policy
            </Link>
            .
          </p>
        </div>
      </section>

    </div>
  );
}
