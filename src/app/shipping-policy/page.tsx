import PolicyPage, { type PolicySection } from "@/components/PolicyPage";

export const metadata = {
  title: "Shipping & Payment Policy | Xevora Lights",
  description:
    "How Xevora Lights ships orders within India, delivery times, tracking, damaged parcels and accepted payment methods.",
};

const sections: PolicySection[] = [
  {
    title: "Where we deliver",
    body: [
      "We deliver to addresses within India only. We do not ship outside India.",
      "Because every order ships within India, there are no customs or import duties to pay.",
    ],
  },
  {
    title: "Dispatch and delivery times",
    body: [
      "Orders are dispatched after payment is confirmed, usually within 1 working day.",
      "Delivery normally takes 3–7 working days after dispatch, depending on your location. Remote areas can take longer, and courier delays, public holidays or bad weather can add a few days.",
      "If your order hasn't arrived within 10 working days of dispatch, contact us and we'll chase the courier for you.",
    ],
  },
  {
    title: "Shipping charges",
    body: [
      "The shipping charge, if any, is shown in your cart and at checkout before you pay. You will not be charged anything extra on delivery.",
    ],
  },
  {
    title: "Tracking your order",
    body: [
      "Once your order ships, we share the courier name and tracking number with you. You can also see them under My Orders in your account.",
    ],
  },
  {
    title: "Damaged or tampered parcels",
    body: [
      "Every parcel is packed securely. If it arrives damaged, opened or tampered with, please take photos or a video of the parcel and the product and contact us within 48 hours of delivery with your order number.",
      "If the product is damaged in transit, we will replace it or refund you in full at no cost to you.",
    ],
  },
  {
    title: "Wrong or incomplete address",
    body: [
      "Please check your address and phone number before paying. If the courier can't deliver because the address or phone number is wrong or unreachable, the parcel is returned to us.",
      "We can then send it again to the correct address. You pay only the courier's actual re-delivery charge, which we tell you before re-sending. If you'd rather cancel at that point, we refund the product price.",
    ],
  },
  {
    title: "Payment methods",
    body: [
      "We accept prepaid payments only: UPI, debit and credit cards, and net banking, processed securely by PhonePe. We never see or store your card or bank details.",
      "Cash on delivery (COD) is not available.",
    ],
  },
];

export default function ShippingPolicyPage() {
  return (
    <PolicyPage
      title="Shipping & Payment Policy"
      updated="11 December 2026"
      intro="This policy applies to orders placed on this website with Xevora Lights, a brand of Ankart Enterprises."
      sections={sections}
    />
  );
}
