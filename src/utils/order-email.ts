import nodemailer from "nodemailer";

// Order emails go out through any SMTP mailbox. With Gmail: turn on 2-step
// verification, create an App Password, then set in Vercel:
//   SMTP_USER=your.address@gmail.com   SMTP_PASS=<16-letter app password>
// Optional: SMTP_HOST / SMTP_PORT (default Gmail), ORDER_NOTIFY_EMAIL (who gets
// the "new order" alert; defaults to SMTP_USER). Without SMTP_USER/SMTP_PASS
// no email is sent and orders still work.

export interface OrderEmailData {
  orderId: number;
  totalAmount: number;
  discountAmount: number | null;
  couponCode: string | null;
  shippingAddress: string | null;
  customerName: string | null;
  customerPhone: string | null;
  customerEmail: string | null;
  isGuest: boolean;
  items: { name: string; size: string; quantity: number; price: number }[];
  orderUrl: string;
}

function getTransport() {
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  if (!user || !pass) return null;
  const port = Number(process.env.SMTP_PORT || 465);
  return {
    from: `Xevora Lights <${user}>`,
    owner: process.env.ORDER_NOTIFY_EMAIL || user,
    transporter: nodemailer.createTransport({
      host: process.env.SMTP_HOST || "smtp.gmail.com",
      port,
      secure: port === 465,
      auth: { user, pass },
    }),
  };
}

const rupees = (n: number) => `₹${Math.round(n).toLocaleString("en-IN")}`;

function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

function itemsTable(data: OrderEmailData) {
  const rows = data.items
    .map(
      (i) =>
        `<tr><td style="padding:6px 0">${escapeHtml(i.name)} (${escapeHtml(i.size)}) × ${i.quantity}</td><td style="padding:6px 0;text-align:right">${rupees(i.price * i.quantity)}</td></tr>`
    )
    .join("");
  const itemsTotal = data.items.reduce((s, i) => s + i.price * i.quantity, 0);
  const shipping = Math.max(0, Math.round(data.totalAmount - itemsTotal + (data.discountAmount || 0)));
  return `<table style="width:100%;border-collapse:collapse;font-size:14px">${rows}
    <tr><td style="padding:6px 0;border-top:1px solid #ddd">Shipping</td><td style="padding:6px 0;border-top:1px solid #ddd;text-align:right">${shipping > 0 ? rupees(shipping) : "Free"}</td></tr>
    ${data.discountAmount ? `<tr><td style="padding:6px 0">Discount${data.couponCode ? ` (${escapeHtml(data.couponCode)})` : ""}</td><td style="padding:6px 0;text-align:right">−${rupees(data.discountAmount)}</td></tr>` : ""}
    <tr><td style="padding:6px 0;font-weight:bold">Total paid</td><td style="padding:6px 0;text-align:right;font-weight:bold">${rupees(data.totalAmount)}</td></tr></table>`;
}

function wrap(body: string) {
  return `<div style="font-family:Arial,Helvetica,sans-serif;max-width:560px;margin:auto;color:#111;line-height:1.5">${body}
  <p style="color:#666;font-size:12px;margin-top:24px">Xevora Lights, a brand of Ankart Enterprises · Hyderabad, Telangana · +91 91001 40616 · Xevora.Lights@gmail.com</p></div>`;
}

/** Sends the "new order" alert to the store and, if we have an address, a confirmation to the buyer. Never throws. */
export async function sendOrderEmails(data: OrderEmailData): Promise<void> {
  const t = getTransport();
  if (!t) {
    console.log(`[Order Email] SMTP not configured; skipped emails for order #${data.orderId}.`);
    return;
  }

  const ownerHtml = wrap(`
    <h2 style="margin:0 0 8px">New paid order #${data.orderId}</h2>
    <p style="margin:0 0 12px">${escapeHtml(data.customerName || "Customer")} · ${escapeHtml(data.customerPhone || "no phone")}${data.customerEmail ? ` · ${escapeHtml(data.customerEmail)}` : ""}${data.isGuest ? " · <b>guest checkout</b>" : ""}</p>
    ${itemsTable(data)}
    <p><b>Deliver to:</b> ${escapeHtml(data.shippingAddress || "-")}</p>
    <p>Open Admin → Orders to process it.</p>`);

  const tasks: Promise<unknown>[] = [
    t.transporter.sendMail({
      from: t.from,
      to: t.owner,
      subject: `New order #${data.orderId} – ${rupees(data.totalAmount)}`,
      html: ownerHtml,
    }),
  ];

  if (data.customerEmail) {
    const buyerHtml = wrap(`
      <h2 style="margin:0 0 8px">Thank you for your order!</h2>
      <p>Hi ${escapeHtml(data.customerName || "there")}, we've received your payment for order <b>#${data.orderId}</b>. We usually dispatch within 24 hours and will share tracking details once it ships.</p>
      ${itemsTable(data)}
      <p><b>Delivering to:</b> ${escapeHtml(data.shippingAddress || "-")}</p>
      <p><a href="${data.orderUrl}" style="display:inline-block;background:#e51a34;color:#fff;padding:10px 18px;border-radius:8px;text-decoration:none">View your order</a></p>
      <p>Need to cancel or have a question? Reply to this email or WhatsApp us on +91 91001 40616 with your order number.</p>`);
    tasks.push(
      t.transporter.sendMail({
        from: t.from,
        to: data.customerEmail,
        replyTo: t.owner,
        subject: `Your Xevora order #${data.orderId} is confirmed`,
        html: buyerHtml,
      })
    );
  }

  const results = await Promise.allSettled(tasks);
  results.forEach((r, i) => {
    if (r.status === "rejected") {
      console.error(`[Order Email] Failed to send ${i === 0 ? "store alert" : "buyer confirmation"} for order #${data.orderId}:`, r.reason);
    }
  });
}

export type OrderStage = "shipped" | "tracking_updated" | "delivered" | "cancelled";

export interface OrderStatusEmailData {
  stage: OrderStage;
  orderId: number;
  customerName: string | null;
  customerEmail: string;
  courier: string | null;
  trackingNumber: string | null;
  trackingLink: string | null;
  estimatedDelivery: Date | null;
  orderUrl: string;
  totalAmount?: number;
  cancellationReason?: string | null;
  cancelledBy?: string | null;
}

/** Tells the buyer their order has shipped, its tracking changed, or it was delivered. Throws on send failure. */
export async function sendOrderStatusEmail(data: OrderStatusEmailData): Promise<void> {
  const t = getTransport();
  if (!t) {
    console.log(`[Order Email] SMTP not configured; skipped ${data.stage} email for order #${data.orderId}.`);
    return;
  }
  const hi = `Hi ${escapeHtml(data.customerName || "there")},`;
  const safeLink = data.trackingLink && /^https?:\/\//i.test(data.trackingLink) ? data.trackingLink : null;
  const eta = data.estimatedDelivery
    ? new Date(data.estimatedDelivery).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" })
    : null;
  const tracking = data.trackingNumber
    ? `<table style="width:100%;border-collapse:collapse;font-size:14px;background:#f6f6f6;border-radius:8px">
        ${data.courier ? `<tr><td style="padding:8px 12px">Courier</td><td style="padding:8px 12px;text-align:right"><b>${escapeHtml(data.courier)}</b></td></tr>` : ""}
        <tr><td style="padding:8px 12px">Tracking number</td><td style="padding:8px 12px;text-align:right"><b>${escapeHtml(data.trackingNumber)}</b></td></tr>
        ${eta ? `<tr><td style="padding:8px 12px">Expected delivery</td><td style="padding:8px 12px;text-align:right"><b>${eta}</b></td></tr>` : ""}
      </table>
      ${safeLink ? `<p><a href="${escapeHtml(safeLink)}" style="color:#e51a34">Track your parcel</a></p>` : ""}`
    : "";
  const button = `<p><a href="${data.orderUrl}" style="display:inline-block;background:#e51a34;color:#fff;padding:10px 18px;border-radius:8px;text-decoration:none">View your order</a></p>`;
  const help = `<p>Questions? Reply to this email or WhatsApp us on +91 91001 40616 with your order number.</p>`;

  const content = {
    shipped: {
      subject: `Your Xevora order #${data.orderId} has shipped`,
      body: `<h2 style="margin:0 0 8px">Your order is on its way!</h2><p>${hi} your order <b>#${data.orderId}</b> has been dispatched.</p>${tracking}${button}${help}`,
    },
    tracking_updated: {
      subject: `Tracking updated for your Xevora order #${data.orderId}`,
      body: `<h2 style="margin:0 0 8px">Updated tracking details</h2><p>${hi} the shipping details for order <b>#${data.orderId}</b> have changed. Please use the details below.</p>${tracking}${button}${help}`,
    },
    delivered: {
      subject: `Your Xevora order #${data.orderId} has been delivered`,
      body: `<h2 style="margin:0 0 8px">Delivered!</h2><p>${hi} your order <b>#${data.orderId}</b> has been delivered. We hope you enjoy your QuadBeam Pro.</p><p>Your 1-year warranty starts today. If anything isn't right, reply to this email or WhatsApp us on +91 91001 40616.</p>${button}`,
    },
    cancelled: {
      subject: `Your Xevora order #${data.orderId} has been cancelled`,
      body: `<h2 style="margin:0 0 8px">Order cancelled</h2><p>${hi} your order <b>#${data.orderId}</b> has been cancelled${data.cancelledBy === "customer" ? " as you requested" : ""}.</p>
        ${data.cancellationReason && data.cancelledBy !== "customer" ? `<p><b>Reason:</b> ${escapeHtml(data.cancellationReason)}</p>` : ""}
        <p>Your refund${data.totalAmount ? ` of <b>${rupees(data.totalAmount)}</b>` : ""} will go back to your original payment method (UPI, card or net banking) within 5–7 working days.</p>
        ${button}${help}`,
    },
  }[data.stage];

  await t.transporter.sendMail({
    from: t.from,
    to: data.customerEmail,
    replyTo: t.owner,
    subject: content.subject,
    html: wrap(content.body),
  });
}

/** Alerts the store that a customer cancelled a paid order, so the refund can be issued. Throws on send failure. */
export async function sendCancellationAlert(data: { orderId: number; totalAmount: number; customerName: string | null; customerPhone: string | null; reason: string | null }): Promise<void> {
  const t = getTransport();
  if (!t) return;
  await t.transporter.sendMail({
    from: t.from,
    to: t.owner,
    subject: `Order #${data.orderId} cancelled by customer – refund ${rupees(data.totalAmount)}`,
    html: wrap(`<h2 style="margin:0 0 8px">Order #${data.orderId} was cancelled by the customer</h2>
      <p>${escapeHtml(data.customerName || "Customer")} · ${escapeHtml(data.customerPhone || "no phone")}</p>
      <p><b>Reason:</b> ${escapeHtml(data.reason || "-")}</p>
      <p>This order was paid. Please issue a refund of <b>${rupees(data.totalAmount)}</b> from the PhonePe business dashboard. The customer has been told it takes 5–7 working days.</p>`),
  });
}

/** Tells the store a new website review is waiting for approval. Never throws. */
export async function sendReviewAlert(data: { reviewId: number; productName: string; authorName: string; rating: number; title: string; comment: string; isVerified: boolean; adminUrl: string }): Promise<void> {
  const t = getTransport();
  if (!t) return;
  try {
    await t.transporter.sendMail({
      from: t.from,
      to: t.owner,
      subject: `New ${data.rating}★ review waiting for approval – ${data.productName}`,
      html: wrap(`<h2 style="margin:0 0 8px">New review to approve</h2>
        <p><b>${escapeHtml(data.authorName)}</b>${data.isVerified ? " · verified buyer" : " · not matched to an order"} · ${"★".repeat(data.rating)}${"☆".repeat(5 - data.rating)}</p>
        <p><b>${escapeHtml(data.title)}</b><br>${escapeHtml(data.comment).replace(/\n/g, "<br>")}</p>
        <p>It stays hidden until you approve it.</p>
        <p><a href="${data.adminUrl}" style="display:inline-block;background:#e51a34;color:#fff;padding:10px 18px;border-radius:8px;text-decoration:none">Review in Admin</a></p>`),
    });
  } catch (error) {
    console.error(`[Order Email] Failed to send review alert for review #${data.reviewId}:`, error);
  }
}
