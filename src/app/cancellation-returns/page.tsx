import PolicyPage, { type PolicySection } from "@/components/PolicyPage";

export const metadata = {
  title: "Cancellation & Returns Policy | Xevora Lights",
  description:
    "Cancellation and returns policy for Xevora Lights. Orders can be cancelled before they ship. No returns for change of mind; damaged, faulty or wrong items are replaced or refunded.",
};

const sections: PolicySection[] = [
  {
    title: "No returns for change of mind",
    highlight: true,
    body: [
      "We do not accept returns or exchanges if you simply change your mind, ordered by mistake, or no longer need the product.",
      "This does not affect your right to a replacement or refund if the product is damaged, faulty, wrong, or not as described. See below.",
    ],
  },
  {
    title: "Cancelling an order",
    body: [
      "You can cancel an order any time before it ships, from My Orders in your account or by contacting us.",
      "If you have already paid, the full amount is refunded to your original payment method within 5–7 working days of cancelling.",
      "Once an order has shipped, it can't be cancelled.",
    ],
  },
  {
    title: "Damaged, faulty, wrong or not as described",
    body: [
      "If your order arrives damaged, you receive the wrong item or missing parts, or the product doesn't match its description on this website, contact us with your order number and photos or a video of the problem. For damage in transit, please contact us within 48 hours of delivery.",
      "Once we confirm the problem, we will replace the product or give you a full refund, including any shipping charge you paid. We arrange the pickup or cover the cost of sending it back.",
      "If your QuadBeam Pro develops a fault later, it is covered by our 1-year warranty: we repair or replace it.",
    ],
  },
  {
    title: "Refunds",
    body: [
      "Approved refunds go back to your original payment method (UPI, card or net banking) within 5–7 working days. Your bank may take a few more days to show it.",
    ],
  },
];

export default function CancellationPolicyPage() {
  return (
    <PolicyPage
      title="Cancellation & Returns Policy"
      updated="11 December 2026"
      intro="This policy applies to orders placed on this website with Xevora Lights, a brand of Ankart Enterprises."
      sections={sections}
    />
  );
}
