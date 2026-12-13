import PolicyPageLayout from "./PolicyPageLayout";

const sections = [
  {
    title: "Requesting a return or exchange",
    paragraphs: [
      "Contact us through the Contact page with your order details and the reason for your request before sending an item back. Clear photos can help us review a damaged or incorrect item.",
      "Please wait for instructions from the store before arranging a return. Return or exchange requests are reviewed individually.",
    ],
  },
  {
    title: "Eligibility and item condition",
    paragraphs: [
      "Eligibility can depend on the item's condition and the reason for the request. Do not assume an item is eligible until K.Collection has reviewed and confirmed your request.",
    ],
    note:
      "The return window, eligible and excluded products, required tags or packaging, and evidence requirements must be confirmed by the store.",
  },
  {
    title: "Return delivery and resolution",
    paragraphs: [
      "Any approved next steps, including how an item should be returned and whether an exchange or other resolution is available, will be communicated by the store.",
    ],
    note:
      "Confirm responsibility for return-delivery costs, available resolutions and handling of Cash on Delivery orders before publishing final terms.",
  },
  {
    title: "Contact us",
    paragraphs: [
      "For an order-specific request, contact customer support before dispatching an item.",
    ],
  },
];

export default function ReturnExchangePolicyContent() {
  return (
    <PolicyPageLayout
      title="Return & Exchange Policy"
      introduction="If there is a concern with an order, contact us first so the team can review the item and explain the next steps."
      sections={sections}
    />
  );
}
