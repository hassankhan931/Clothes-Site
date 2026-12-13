import Link from "../../../lib/next-link";

const policyLinks = [
  { label: "Shipping Policy", href: "/shipping-policy" },
  { label: "Return & Exchange", href: "/return-exchange" },
  { label: "Privacy Policy", href: "/privacy-policy" },
  { label: "Terms & Conditions", href: "/terms-and-conditions" },
];

export default function FooterCustomerCare() {
  return (
    <nav aria-label="Customer Care">
      <h3 className="mb-5 font-sans text-[0.72rem] font-medium uppercase tracking-[0.24em]">
        Customer Care
      </h3>
      <ul className="space-y-1">
        {policyLinks.slice(0, 2).map(({ label, href }) => (
          <li key={label}>
            <Link
              href={href}
              className="inline-flex min-h-9 items-center text-[0.92rem] text-espresso/80 transition-colors duration-300 hover:text-[#B98E86]"
            >
              <span className="link-underline">{label}</span>
            </Link>
          </li>
        ))}
        <li>
          <Link
            href="/faq"
            className="inline-flex min-h-9 items-center text-[0.92rem] text-espresso/80 transition-colors duration-300 hover:text-[#B98E86]"
          >
            <span className="link-underline">FAQ</span>
          </Link>
        </li>
        {policyLinks.slice(2).map(({ label, href }) => (
          <li key={label}>
            <Link
              href={href}
              className="inline-flex min-h-9 items-center text-[0.92rem] text-espresso/80 transition-colors duration-300 hover:text-[#B98E86]"
            >
              <span className="link-underline">{label}</span>
            </Link>
          </li>
        ))}
        <li>
          <Link
            href="/track-order"
            className="inline-flex min-h-9 items-center text-[0.92rem] text-espresso/80 transition-colors duration-300 hover:text-[#B98E86]"
          >
            <span className="link-underline">Track Order</span>
          </Link>
        </li>
      </ul>
    </nav>
  );
}
