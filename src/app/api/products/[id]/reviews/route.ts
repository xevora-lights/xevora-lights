import { NextResponse } from "next/server";
import { db } from "@/db";
import { orderItems, orders, productReviews, products, users } from "@/db/schema";
import { and, desc, eq, sql } from "drizzle-orm";
import { getAuthenticatedUser } from "@/db/auth-helper";
import { ensureReviewSchema } from "@/db/review-schema";
import { sendReviewAlert } from "@/utils/order-email";
import { requestBaseUrl } from "@/utils/order-paid";

export const dynamic = "force-dynamic";

interface RouteProps {
  params: Promise<{ id: string }>;
}

/** "Priya Sharma" -> "Priya S." so full names aren't published. */
function displayName(name: string | null | undefined) {
  const parts = (name || "").trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "Customer";
  return parts.length === 1 ? parts[0] : `${parts[0]} ${parts[parts.length - 1][0].toUpperCase()}.`;
}

// GET: approved reviews for a product, newest first, with the real average
export async function GET(_request: Request, { params }: RouteProps) {
  try {
    await ensureReviewSchema();
    const { id } = await params;
    const productId = Number(id);
    if (!productId) {
      return NextResponse.json({ success: false, error: "Invalid product ID" }, { status: 400 });
    }

    const reviews = await db
      .select({
        id: productReviews.id,
        rating: productReviews.rating,
        title: productReviews.title,
        comment: productReviews.comment,
        createdAt: productReviews.createdAt,
        authorName: productReviews.authorName,
        isVerified: productReviews.isVerified,
        userName: users.fullName,
      })
      .from(productReviews)
      .leftJoin(users, eq(productReviews.userId, users.id))
      .where(and(eq(productReviews.productId, productId), eq(productReviews.status, "approved")))
      .orderBy(desc(productReviews.createdAt));

    const totalReviews = reviews.length;
    const averageRating = totalReviews
      ? Number((reviews.reduce((acc, r) => acc + (r.rating || 0), 0) / totalReviews).toFixed(1))
      : 0;

    return NextResponse.json({
      success: true,
      data: reviews.map((r) => ({
        id: r.id,
        rating: r.rating,
        title: r.title,
        comment: r.comment,
        createdAt: r.createdAt,
        author: displayName(r.authorName || r.userName),
        verified: !!r.isVerified,
      })),
      stats: { totalReviews, averageRating },
    });
  } catch (error) {
    console.error("Fetch Product Reviews Error:", error);
    return NextResponse.json({ success: false, error: "Failed to load reviews." }, { status: 500 });
  }
}

const EMAIL_RE = /^[^\s@,]+@[^\s@,]+\.[^\s@,]+$/;

// POST: anyone can write a review; it stays hidden until an admin approves it
export async function POST(request: Request, { params }: RouteProps) {
  try {
    await ensureReviewSchema();
    const { id } = await params;
    const productId = Number(id);
    const body = await request.json().catch(() => ({}));

    // Honeypot: a hidden field real visitors never fill
    if (body.website) {
      return NextResponse.json({ success: true, message: "Thank you! Your review will appear once approved." });
    }

    const name = typeof body.name === "string" ? body.name.trim().replace(/\s+/g, " ") : "";
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const title = typeof body.title === "string" ? body.title.trim() : "";
    const comment = typeof body.comment === "string" ? body.comment.trim() : "";
    const rating = Number(body.rating);

    if (name.length < 2 || name.length > 60) return bad("Please enter your name (2–60 characters).");
    if (!EMAIL_RE.test(email) || email.length > 120) return bad("Please enter a valid email address.");
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) return bad("Please choose a rating from 1 to 5 stars.");
    if (title.length < 3 || title.length > 100) return bad("Please add a headline (3–100 characters).");
    if (comment.length < 10 || comment.length > 2000) return bad("Please write at least 10 characters (up to 2,000).");
    if (/https?:\/\/|www\./i.test(`${title} ${comment}`)) return bad("Please remove links from your review.");

    const [product] = await db.select({ id: products.id, name: products.name }).from(products).where(eq(products.id, productId)).limit(1);
    if (!product) return NextResponse.json({ success: false, error: "Product not found." }, { status: 404 });

    // Verified buyer: a paid, not-cancelled order for this product, matched by the
    // signed-in account or by the email used at checkout / on the account.
    const user = await getAuthenticatedUser("auth_session");
    const emailInAddress = `email: ${email}`;
    const [match] = await db
      .select({ orderId: orders.id, userId: orders.userId })
      .from(orders)
      .innerJoin(orderItems, eq(orderItems.orderId, orders.id))
      .leftJoin(users, eq(orders.userId, users.id))
      .where(
        and(
          eq(orderItems.productId, productId),
          eq(orders.paymentStatus, "paid"),
          sql`lower(coalesce(${orders.status}, '')) <> 'cancelled'`,
          sql`(${user ? sql`${orders.userId} = ${user.id} OR ` : sql``}lower(coalesce(${users.email}, '')) = ${email} OR instr(lower(coalesce(${orders.shippingAddress}, '')), ${emailInAddress}) > 0)`
        )
      )
      .orderBy(desc(orders.id))
      .limit(1);

    const now = new Date().toISOString();
    const values = {
      authorName: name,
      authorEmail: email,
      rating,
      title,
      comment,
      isVerified: !!match,
      orderId: match?.orderId ?? null,
      userId: user?.id ?? match?.userId ?? null,
      status: "pending",
      updatedAt: now,
    };

    // One review per email per product: writing again replaces it and re-queues it
    const [existing] = await db
      .select({ id: productReviews.id })
      .from(productReviews)
      .where(and(eq(productReviews.productId, productId), eq(productReviews.authorEmail, email)))
      .limit(1);

    let reviewId: number;
    if (existing) {
      await db.update(productReviews).set(values).where(eq(productReviews.id, existing.id));
      reviewId = existing.id;
    } else {
      const [row] = await db.insert(productReviews).values({ ...values, productId, createdAt: now }).returning({ id: productReviews.id });
      reviewId = row.id;
    }

    await sendReviewAlert({
      reviewId,
      productName: product.name,
      authorName: name,
      rating,
      title,
      comment,
      isVerified: !!match,
      adminUrl: `${requestBaseUrl(request)}/admin/reviews`,
    });

    return NextResponse.json({
      success: true,
      message: existing
        ? "Your review has been updated. It will appear once approved."
        : "Thank you! Your review will appear on the site once it's approved.",
    });
  } catch (error) {
    console.error("Submit Website Review Error:", error);
    return NextResponse.json({ success: false, error: "Couldn't submit your review. Please try again." }, { status: 500 });
  }
}

function bad(error: string) {
  return NextResponse.json({ success: false, error }, { status: 400 });
}
