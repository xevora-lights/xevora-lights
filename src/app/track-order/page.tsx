import type { Metadata } from "next";
import FindOrderForm from "./FindOrderForm";

export const metadata: Metadata = {
  title: "Track your order | Xevora Lights",
  description: "Check the status of your Xevora order with your order number and mobile number.",
};

export default function TrackOrderPage() {
  return (
    <main className="w-full min-h-[70vh] bg-[#0e0e12] text-[#e4e1e7] flex items-center justify-center px-4 py-16">
      <div className="w-full max-w-md flex flex-col gap-6">
        <div className="flex flex-col gap-2 text-center">
          <span className="text-xs uppercase text-primary tracking-widest font-semibold">Track your order</span>
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">Find my order</h1>
          <p className="text-sm text-secondary leading-relaxed">
            Enter your order number and the mobile number you used at checkout. Your order number is in your
            confirmation email and on the payment page, e.g. <span className="text-white font-semibold">#26</span>.
          </p>
        </div>
        <FindOrderForm />
        <p className="text-xs text-secondary text-center leading-relaxed">
          Signed in with Google? Your orders are also under{" "}
          <a href="/profile/orders" className="text-white underline underline-offset-2">
            My Orders
          </a>
          . Can&apos;t find it?{" "}
          <a href="https://wa.me/919100140616" target="_blank" rel="noopener noreferrer" className="text-white underline underline-offset-2">
            WhatsApp us
          </a>
          .
        </p>
      </div>
    </main>
  );
}
