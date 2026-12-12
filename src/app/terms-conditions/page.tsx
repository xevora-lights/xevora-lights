import PolicyPage, { type PolicySection } from "@/components/PolicyPage";

export const metadata = {
  title: "Terms & Conditions | Xevora Lights",
  description:
    "The terms for buying from xevoralights.com: orders, prices, payment, delivery, cancellations, warranty, reviews and how to reach us.",
};

const sections: PolicySection[] = [
  {
    title: "About these terms",
    body: [
      "These terms apply when you use xevoralights.com or buy from us. The website and the store are run by Xevora Lights, a brand of Ankart Enterprises, Hyderabad, Telangana, India (\"we\", \"us\").",
      "By placing an order you agree to these terms, together with our Shipping & Payment Policy, Cancellation & Returns Policy and Privacy Policy. Please read them before you buy.",
    ],
  },
  {
    title: "Who can buy",
    body: [
      "You must be 18 or older, or shop with the permission of a parent or guardian. Please give accurate name, phone and delivery details so we can deliver your order.",
      "If you sign in with Google, keep your account secure. You are responsible for orders placed from your account.",
    ],
  },
  {
    title: "Products and descriptions",
    body: [
      "We sell the Xevora QuadBeam Pro and describe it as accurately as we can. Photos are for illustration: colours can look slightly different on your screen, and what is in the box is exactly as listed on the product page.",
      "Accessories shown in photos, such as a tripod, are included only if the product page says so.",
    ],
  },
  {
    title: "Prices and payment",
    body: [
      "All prices are in Indian Rupees (₹) and include all applicable taxes. Any shipping charge is shown at checkout before you pay.",
      "We accept UPI, debit and credit cards and net banking through PhonePe. Cash on delivery is not available.",
      "If a product is listed at a clearly wrong price because of an error, we may cancel the order and refund you in full, even after payment.",
    ],
  },
  {
    title: "Orders",
    body: [
      "Your order is confirmed once your payment succeeds and you see the order confirmation. You will also receive a confirmation email if you gave us an email address.",
      "We may cancel an order if the product is out of stock, the address cannot be delivered to, or we suspect fraud. If we cancel a paid order, you get a full refund.",
    ],
  },
  {
    title: "Delivery",
    body: [
      "We deliver within India only. Orders are usually dispatched within 24 hours of payment on working days. Delivery times are estimates, as explained in our Shipping & Payment Policy.",
      "The product becomes yours and is your responsibility once it is delivered.",
    ],
  },
  {
    title: "Cancellations, returns and refunds",
    body: [
      "You can cancel before your order ships. Damaged, wrong or faulty items are replaced or refunded. We do not accept returns for change of mind. Full details are in our Cancellation & Returns Policy.",
      "Approved refunds go back to your original payment method within 5–7 working days.",
    ],
  },
  {
    title: "Warranty",
    body: [
      "The QuadBeam Pro has a 1-year warranty from the date of delivery against manufacturing defects. If it develops such a fault, contact us with your order number: we check the problem and repair or replace it free of charge.",
      "The warranty does not cover damage from drops or impact, immersion in water (the light is splash resistant, not waterproof), misuse, opening or repairing the unit yourself, or normal wear such as scratches.",
      "This warranty is in addition to your rights under the Consumer Protection Act, 2019.",
    ],
  },
  {
    title: "Safe use",
    body: [
      "The QuadBeam Pro is a powerful light. Do not shine it directly into anyone's eyes, and keep it away from young children.",
      "Charge it only with a suitable USB Type-C charger, do not leave it charging near heat or flammable items, and stop using it if the battery swells, gets unusually hot or is damaged.",
    ],
  },
  {
    title: "Reviews",
    body: [
      "Reviews must be your own honest experience. We check every review before it appears and may decline reviews that contain links, abusive language, personal details or content unrelated to the product. We do not edit reviews to change their meaning.",
      "By submitting a review, you allow us to show it on this website.",
    ],
  },
  {
    title: "Using this website",
    body: [
      "The text, photos, videos and logos on this website belong to Xevora Lights or are used with permission. Please do not copy them for commercial use without our written permission.",
      "Do not misuse the website, for example by trying to access other people's orders, overloading it or placing fake orders.",
    ],
  },
  {
    title: "Our responsibility",
    body: [
      "We are responsible for delivering the product you paid for and for honouring the warranty and our policies. To the extent the law allows, our total responsibility for any order is limited to the amount you paid for it, and we are not responsible for indirect losses.",
      "Nothing in these terms limits your rights as a consumer under Indian law.",
    ],
  },
  {
    title: "Complaints and Grievance Officer",
    highlight: true,
    body: [
      "If something goes wrong, contact us first and we will try to fix it quickly. Our Grievance Officer can be reached at Xevora Lights (Ankart Enterprises), Hyderabad, Telangana: email Xevora.Lights@gmail.com or call/WhatsApp +91 91001 40616.",
      "We acknowledge complaints within 48 hours and aim to resolve them within 30 days. You can also approach the National Consumer Helpline (1915 or consumerhelpline.gov.in).",
    ],
  },
  {
    title: "Governing law and changes",
    body: [
      "These terms are governed by the laws of India. Disputes are subject to the courts at Hyderabad, Telangana, without affecting your right to approach a consumer commission where you live.",
      "We may update these terms from time to time. The version on this page when you place your order applies to that order.",
    ],
  },
];

export default function TermsPage() {
  return (
    <PolicyPage
      title="Terms & Conditions"
      updated="12 December 2026"
      intro="These terms explain how buying from Xevora Lights works. We have kept them short and in plain language."
      sections={sections}
    />
  );
}
