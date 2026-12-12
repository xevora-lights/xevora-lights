"use client";

import { useState } from "react";
import { Loader2, Search } from "lucide-react";

export default function FindOrderForm() {
  const [orderId, setOrderId] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!orderId.replace(/\D/g, "")) return setError("Please enter your order number.");
    if (phone.replace(/\D/g, "").length < 10) return setError("Please enter your 10-digit mobile number.");

    setLoading(true);
    try {
      const res = await fetch("/api/orders/find", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId, phone }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success || !data.url) throw new Error(data.error || "We couldn't find that order.");
      window.location.href = data.url;
    } catch (err) {
      setError(err instanceof Error ? err.message : "We couldn't find that order.");
      setLoading(false);
    }
  };

  const input =
    "w-full rounded-lg bg-surface-container border border-white/10 px-4 py-3 text-sm text-white placeholder:text-secondary/70 focus:outline-none focus:border-primary-container";

  return (
    <form onSubmit={submit} className="flex flex-col gap-4 rounded-2xl bg-surface-container-low border border-white/10 p-6" noValidate>
      <label className="flex flex-col gap-1.5">
        <span className="text-xs font-semibold text-secondary">Order number</span>
        <input className={input} inputMode="numeric" placeholder="e.g. 26" value={orderId} onChange={(e) => setOrderId(e.target.value)} autoComplete="off" />
      </label>
      <label className="flex flex-col gap-1.5">
        <span className="text-xs font-semibold text-secondary">Mobile number</span>
        <input className={input} type="tel" inputMode="tel" placeholder="10-digit mobile number" value={phone} onChange={(e) => setPhone(e.target.value)} autoComplete="tel" maxLength={16} />
      </label>
      {error && <p className="text-sm text-red-400" role="alert">{error}</p>}
      <button
        type="submit"
        disabled={loading}
        className="mt-1 px-6 py-3 rounded-lg bg-primary-container text-white font-semibold text-sm hover:bg-tertiary-container transition-colors disabled:opacity-60 flex items-center justify-center gap-2"
      >
        {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
        Find my order
      </button>
    </form>
  );
}
