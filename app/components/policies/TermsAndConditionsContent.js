import PolicyPageLayout from "./PolicyPageLayout";

const sections = [
  {
    title: "Orders and confirmation",
    paragraphs: [
      "Please provide accurate contact and delivery details when placing an order. We may contact you to verify order information before dispatch. An order is subject to confirmation by K.Collection.",
      "Product availability, prices and descriptions are shown on the website and may be updated. Product colours may look different on individual screens.",
    ],
    note:
      "Confirm the order acceptance, cancellation and price-adjustment rules that apply to the store.",
  },
  {
    title: "Cash on Delivery",
    paragraphs: [
      "Cash on Delivery (COD) is the payment method currently offered. Please have the order amount ready for the delivery handover. Do not send payment details through the website or to anyone claiming to represent K.Collection.",
    ],
  },
  {
    title: "Customer responsibilities",
    points: [
      "Provide a reachable phone number and a complete delivery address.",
      "Review product details, sizing and order information before submitting your order.",
      "Contact customer support promptly if you need to request a change or cancellation; changes may not be possible after processing or dispatch.",
    ],
  },
  {
    title: "Website use and policy updates",
    paragraphs: [
      "Use the website lawfully and do not interfere with its operation or attempt to place orders using another person's information without permission.",
      "These terms may be updated as store policies and services change. The version displayed on this page is the current website version.",
    ],
    note:
      "Confirm applicable governing law, dispute handling and any order cancellation exceptions before publishing as final terms.",
  },
];

export default function TermsAndConditionsContent() {
  return (
    <PolicyPageLayout
      title="Terms & Conditions"
      introduction="These terms explain the basic conditions for browsing and ordering from K.Collection. Please review them before placing an order."
      sections={sections}
    />
  );
}
