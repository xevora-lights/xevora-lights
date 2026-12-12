import PolicyPage, { type PolicySection } from "@/components/PolicyPage";

export const metadata = {
  title: "Privacy Policy | Xevora Lights",
  description:
    "What personal data Xevora Lights collects when you shop, why, who it is shared with, how long it is kept and your rights under India's Digital Personal Data Protection Act, 2023.",
};

const sections: PolicySection[] = [
  {
    title: "Who we are",
    body: [
      "Xevora Lights is a brand of Ankart Enterprises, based in Hyderabad, Telangana, India. We run this website and decide how the personal data collected on it is used, which makes us the \"Data Fiduciary\" under India's Digital Personal Data Protection Act, 2023 (DPDP Act).",
      "This policy covers xevoralights.com. It explains what we collect, why, who we share it with, how long we keep it and the choices you have.",
    ],
  },
  {
    title: "What we collect",
    body: [
      "When you place an order: your name, mobile number, delivery address, PIN code and, if you give it, your email address. We also keep what you ordered, the amount paid and the payment reference that PhonePe gives us.",
      "When you sign in with Google: your name, email address and Google account ID, so we can show your orders and saved addresses. We never see your Google password.",
      "When you write a review: your name, email address, star rating and what you write. Only your first name and last initial are shown with an approved review. Your email is never shown.",
      "When you contact us by email, phone or WhatsApp: the details you send us and our conversation with you.",
      "We do not see or store your card number, UPI PIN or bank login. Payments are handled entirely by PhonePe.",
      "We do not use advertising or analytics trackers on this website.",
    ],
  },
  {
    title: "Why we use it",
    body: [
      "To process and deliver your order, send order updates (confirmation, shipping, delivery or cancellation emails) and handle returns, refunds and warranty claims.",
      "To run your account if you sign in, and to let you find your order later with your order number and mobile number.",
      "To check reviews before publishing them and to mark buyers who purchased from us as verified.",
      "To answer your questions and complaints, prevent fraud and misuse, and meet our legal duties, such as keeping tax and accounting records.",
      "We do not sell your personal data, and we do not send you marketing messages.",
    ],
  },
  {
    title: "Who we share it with",
    body: [
      "We share only what each service needs to do its job:",
      "• PhonePe, to take your payment.",
      "• The courier company, which receives your name, phone number and address to deliver your parcel.",
      "• Google, which provides sign-in (Firebase) and the email service we use to send order emails.",
      "• Vercel and our database provider, which host this website and store its data. Some of these servers may be outside India.",
      "• Government authorities, only when the law requires it.",
    ],
  },
  {
    title: "Cookies and your browser",
    body: [
      "We use a small sign-in cookie to keep you logged in, and your browser stores your cart so it is still there when you come back. These are needed for the shop to work. We do not use cookies for advertising.",
    ],
  },
  {
    title: "How long we keep it",
    body: [
      "Order and payment records are kept for as long as Indian tax and accounting laws require, generally up to 8 years.",
      "Account details are kept while your account is in use. Reviews stay until you ask us to remove them or we take them down.",
      "Messages you send us are kept only as long as needed to resolve your request. When data is no longer needed, we delete it.",
    ],
  },
  {
    title: "Keeping it safe",
    body: [
      "The website uses encrypted HTTPS connections. Order pages for guests open only with a private signed link, or with your order number together with the mobile number used at checkout. Only authorised staff can see orders in our admin panel.",
      "If a breach affects your personal data, we will inform you and the Data Protection Board of India as the DPDP Act requires.",
    ],
  },
  {
    title: "Your rights",
    body: [
      "Under the DPDP Act you can ask us to: tell you what personal data we hold about you and how we use it; correct, complete or update it; delete it, unless the law requires us to keep it (for example, tax records); and withdraw your consent. Withdrawing consent does not affect anything we did before.",
      "You can also name a person to exercise these rights for you if you die or become unable to do so.",
      "To use any of these rights, contact our Grievance Officer below. We may ask you to confirm your identity first.",
    ],
  },
  {
    title: "Children",
    body: [
      "This website is meant for adults. If you are under 18, please shop with the help of a parent or guardian. We do not knowingly collect data from children without a parent's or guardian's consent.",
    ],
  },
  {
    title: "Grievance Officer",
    highlight: true,
    body: [
      "For any concern about your personal data or this policy, contact our Grievance Officer at Xevora Lights (Ankart Enterprises), Hyderabad, Telangana: email Xevora.Lights@gmail.com or call/WhatsApp +91 91001 40616.",
      "We will acknowledge your complaint within 48 hours and resolve it within 30 days. If you are not satisfied with our answer, you can complain to the Data Protection Board of India.",
    ],
  },
  {
    title: "Changes to this policy",
    body: [
      "If we change this policy, we will update it on this page and change the date at the top. Significant changes will apply only to data collected after the change.",
    ],
  },
];

export default function PrivacyPolicyPage() {
  return (
    <PolicyPage
      title="Privacy Policy"
      updated="12 December 2026"
      intro="Your privacy matters to us. This policy explains, in plain language, how Xevora Lights (a brand of Ankart Enterprises) handles your personal data when you use this website or buy from us."
      sections={sections}
    />
  );
}
