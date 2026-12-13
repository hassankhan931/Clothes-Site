import PolicyPageLayout from "./PolicyPageLayout";

const sections = [
  {
    title: "Information you provide",
    paragraphs: [
      "When you place an order or contact us, we may receive the details you submit, such as your name, email address, phone number, delivery address, order information and message.",
    ],
  },
  {
    title: "How information is used",
    paragraphs: [
      "We use submitted information to review and fulfil Cash on Delivery orders, coordinate delivery where applicable, respond to enquiries and provide order support.",
    ],
  },
  {
    title: "Sharing and safeguarding",
    paragraphs: [
      "Information may need to be shared with service providers involved in handling an order or delivery, where applicable. We do not state that information is completely secure; please avoid sending sensitive payment details through contact forms or messages.",
    ],
    note:
      "Confirm which delivery or technology providers receive customer data, the security measures used and the applicable retention period.",
  },
  {
    title: "Your choices and contact",
    paragraphs: [
      "For questions about information you have submitted, contact K.Collection through the website's Contact page. Requests to access, correct or remove information may be subject to order records and other applicable requirements.",
    ],
    note:
      "Confirm the process for privacy requests, data retention and any applicable privacy-law disclosures before treating this policy as final.",
  },
];

export default function PrivacyPolicyContent() {
  return (
    <PolicyPageLayout
      title="Privacy Policy"
      introduction="This page describes the customer information K.Collection may receive through store orders and enquiries, and how it may be used."
      sections={sections}
    />
  );
}
