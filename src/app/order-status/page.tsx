import Link from "next/link";
import { eq } from "drizzle-orm";
import { CheckCircle2, Clock, Package, Truck, MessageCircle, Mail } from "lucide-react";
import { db } from "@/db";
import { orders, orderItems, products } from "@/db/schema";
import { verifyGuestOrderToken } from "@/utils/guest-order";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Your order | Xevora Lights",
  robots: { index: false, follow: false },
};

interface OrderStatusPageProps {
  searchParams: Promise<{ id?: string; t?: string; payment?: string }>;
}

const STATUS_LABELS: Record<string, string> = {
  payment_pending: "Waiting for payment",
  pending: "Order received",
  confirmed: "Confirmed",
  processing: "Being packed",
  "ready to ship": "Ready to ship",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

function rupees(amount: number) {
  return `₹${Math.round(amount).toLocaleString("en-IN")}`;
}

function NotFound() {
  return (
    <main className="w-full min-h-[70vh] bg-[#0e0e12] text-[#e4e1e7] flex items-center justify-center px-4">
      <div className="max-w-md text-center flex flex-col gap-4">
        <h1 className="text-2xl font-bold text-white">Order link not valid</h1>
        <p className="text-secondary text-sm leading-relaxed">
          This order link is incomplete or has expired. You can open your order again with your order number and
          the mobile number you used at checkout.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            href="/track-order"
            className="px-5 py-2.5 rounded-lg bg-primary-container text-white text-sm font-semibold"
          >
            Find my order
          </Link>
          <a
            href="https://wa.me/919100140616"
            className="px-5 py-2.5 rounded-lg border border-white/15 text-white text-sm font-semibold"
          >
            Chat on WhatsApp
          </a>
        </div>
      </div>
    </main>
  );
}

// Order page for guest checkout. It opens only with the signed link created
// after payment, so nobody can view an order by guessing its number.
export default async function OrderStatusPage({ searchParams }: OrderStatusPageProps) {
  const { id, t, payment } = await searchParams;
  const orderId = Number(id);
  if (!Number.isInteger(orderId) || orderId <= 0 || !t || !(await verifyGuestOrderToken(t, orderId))) {
    return <NotFound />;
  }

  const [order] = await db.select().from(orders).where(eq(orders.id, orderId)).limit(1);
  if (!order) return <NotFound />;

  const items = await db
    .select({
      id: orderItems.id,
      name: products.name,
      quantity: orderItems.quantity,
      price: orderItems.price,
      size: orderItems.size,
    })
    .from(orderItems)
    .leftJoin(products, eq(orderItems.productId, products.id))
    .where(eq(orderItems.orderId, order.id));

  const isPaid = order.paymentStatus === "paid";
  const statusKey = (order.status || "").toLowerCase();
  const statusLabel = STATUS_LABELS[statusKey] || order.status || "Order received";
  const placedOn = order.createdAt
    ? new Date(order.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })
    : null;
  const itemsTotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shippingCharge = Math.max(0, Math.round(order.totalAmount - itemsTotal + (order.discountAmount || 0)));
  const whatsappText = encodeURIComponent(`Hi Xevora, I have a question about my order #${order.id}.`);

  return (
    <main className="w-full min-h-screen bg-[#0e0e12] text-[#e4e1e7]">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-14 lg:py-20 flex flex-col gap-6">
        {isPaid ? (
          <div className="p-5 rounded-2xl bg-emerald-500/10 border border-emerald-400/30 flex gap-3">
            <CheckCircle2 className="w-6 h-6 text-emerald-400 shrink-0" />
            <div className="flex flex-col gap-1">
              <p className="font-bold text-white">
                {payment === "success" ? "Payment successful. Thank you for your order!" : "Payment received"}
              </p>
              <p className="text-sm text-secondary">
                Bookmark or save this page: it is your link to check this order. We&apos;ll also contact you on the
                phone number you gave.
              </p>
            </div>
          </div>
        ) : (
          <div className="p-5 rounded-2xl bg-amber-500/10 border border-amber-400/30 flex gap-3">
            <Clock className="w-6 h-6 text-amber-400 shrink-0" />
            <div className="flex flex-col gap-1">
              <p className="font-bold text-white">We&apos;re waiting for the payment to be confirmed</p>
              <p className="text-sm text-secondary">
                UPI payments can take a few minutes. Refresh this page shortly. If money was taken from your
                account and this doesn&apos;t change within an hour, contact us with order #{order.id}.
              </p>
            </div>
          </div>
        )}

        <div className="flex flex-col gap-1">
          <span className="text-xs uppercase tracking-widest text-primary font-semibold">Your order</span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white">Order #{order.id}</h1>
          {placedOn && <p className="text-sm text-secondary">Placed on {placedOn}</p>}
        </div>

        <section className="p-6 rounded-2xl bg-surface-container-low border border-white/5 flex flex-col gap-4">
          <div className="flex items-center justify-between gap-4">
            <span className="text-sm text-secondary">Status</span>
            <span className="text-sm font-bold text-white flex items-center gap-2">
              {statusKey === "shipped" ? <Truck className="w-4 h-4 text-primary" /> : <Package className="w-4 h-4 text-primary" />}
              {statusLabel}
            </span>
          </div>
          {order.trackingNumber && (
            <div className="flex items-center justify-between gap-4">
              <span className="text-sm text-secondary">Tracking</span>
              <span className="text-sm text-white text-right">
                {order.courierServiceName ? `${order.courierServiceName}: ` : ""}
                {order.trackingLink ? (
                  <a href={order.trackingLink} className="underline hover:text-primary" target="_blank" rel="noopener noreferrer">
                    {order.trackingNumber}
                  </a>
                ) : (
                  order.trackingNumber
                )}
              </span>
            </div>
          )}
        </section>

        <section className="p-6 rounded-2xl bg-surface-container-low border border-white/5 flex flex-col gap-3">
          <h2 className="text-lg font-bold text-white">Items</h2>
          {items.map((item) => (
            <div key={item.id} className="flex items-start justify-between gap-4 text-sm">
              <div className="flex flex-col">
                <span className="text-white font-semibold">{item.name || "Xevora QuadBeam Pro"}</span>
                <span className="text-secondary">
                  {item.size} · Qty {item.quantity}
                </span>
              </div>
              <span className="text-white font-semibold">{rupees(item.price * item.quantity)}</span>
            </div>
          ))}
          <div className="flex justify-between text-sm text-secondary border-t border-white/5 pt-3">
            <span>Shipping</span>
            <span>{shippingCharge > 0 ? rupees(shippingCharge) : "Free"}</span>
          </div>
          {order.discountAmount ? (
            <div className="flex justify-between text-sm text-secondary border-t border-white/5 pt-3">
              <span>Discount{order.couponCode ? ` (${order.couponCode})` : ""}</span>
              <span>−{rupees(order.discountAmount)}</span>
            </div>
          ) : null}
          <div className="flex justify-between text-base font-bold text-white border-t border-white/5 pt-3">
            <span>Total paid{isPaid ? "" : " (pending)"}</span>
            <span>{rupees(order.totalAmount)}</span>
          </div>
        </section>

        {order.shippingAddress && (
          <section className="p-6 rounded-2xl bg-surface-container-low border border-white/5 flex flex-col gap-2">
            <h2 className="text-lg font-bold text-white">Delivery address</h2>
            <p className="text-sm text-secondary leading-relaxed">{order.shippingAddress}</p>
          </section>
        )}

        <section className="p-6 rounded-2xl bg-surface-container border border-white/5 flex flex-col gap-3">
          <h2 className="text-lg font-bold text-white">Need help or want to cancel?</h2>
          <p className="text-sm text-secondary leading-relaxed">
            You can cancel any time before the order ships. Message us with your order number.
          </p>
          <div className="flex flex-wrap gap-3">
            <a
              href={`https://wa.me/919100140616?text=${whatsappText}`}
              className="px-4 py-2 rounded-lg bg-primary-container text-white text-sm font-semibold flex items-center gap-2"
            >
              <MessageCircle className="w-4 h-4" /> WhatsApp us
            </a>
            <a
              href={`mailto:Xevora.Lights@gmail.com?subject=${encodeURIComponent(`Order #${order.id}`)}`}
              className="px-4 py-2 rounded-lg bg-surface-container-high text-white text-sm font-semibold flex items-center gap-2 border border-white/10"
            >
              <Mail className="w-4 h-4" /> Email us
            </a>
          </div>
          <Link href="/cancellation-returns" className="text-sm text-white underline hover:text-primary w-fit">
            Cancellation &amp; Returns Policy
          </Link>
        </section>
      </div>
    </main>
  );
}
