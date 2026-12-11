import { redirect } from "next/navigation";

// Shipping and payment details now live on one page.
export default function ShippingPaymentPage() {
  redirect("/shipping-policy");
}
