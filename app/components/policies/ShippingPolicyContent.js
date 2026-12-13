import PolicyPageLayout from "./PolicyPageLayout";

const sections = [
  {
    title: "Delivery details",
    paragraphs: [
      "Enter a complete delivery address, city and reachable phone number at checkout. Please check these details carefully; an incomplete or incorrect address can affect delivery.",
      "Delivery coverage and courier availability may depend on the destination. The store should confirm whether it can deliver to your location when your order is reviewed.",
    ],
    note:
      "Confirm the locations served and the delivery service used before publishing final coverage details.",
  },
  {
    title: "Delivery estimates and charges",
    paragraphs: [
      "Delivery timing can vary with order processing, destination and courier operations. Any available estimate should be confirmed with your order; delivery dates are not guaranteed by this page.",
      "Any delivery charge should be communicated before the order is dispatched.",
    ],
    note:
      "Add the store's confirmed delivery timelines, charge calculation and any applicable free-delivery conditions.",
  },
  {
    title: "Cash on Delivery",
    paragraphs: [
      "Cash on Delivery (COD) is the payment method currently offered. Please ensure someone is available at the delivery address to receive the parcel and pay the confirmed order amount.",
    ],
  },
  {
    title: "Order updates",
    paragraphs: [
      "Use the Track Order page if you have a tracking ID. If you have not received tracking information or need help, contact customer support with your order details.",
    ],
    note:
      "Confirm when tracking details are issued and which delivery updates customers should expect.",
  },
];

export default function ShippingPolicyContent() {
  return (
    <PolicyPageLayout
      title="Shipping Policy"
      introduction="We aim to deliver each order using the address provided at checkout. The details below explain what customers should check and which delivery terms still need store confirmation."
      sections={sections}
    />
  );
}
