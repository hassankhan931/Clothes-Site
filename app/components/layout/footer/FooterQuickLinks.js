import Link from "../../../lib/next-link";

const links = [
  { label: "Home", href: "/" },
  { label: "Shop", href: "/shop" },
  { label: "Collections", href: "/collections" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

export default function FooterQuickLinks() {
  return (
    <nav aria-label="Quick Links">
      <h3 className="mb-5 font-sans text-[0.72rem] font-medium uppercase tracking-[0.24em]">
        Quick Links
      </h3>
      <ul className="space-y-1">
        {links.map(({ label, href }) => (
          <li key={label}>
            <Link
              href={href}
              className="inline-flex min-h-9 items-center text-[0.92rem] text-espresso/80 transition-colors duration-300 hover:text-[#B98E86]"
            >
              <span className="link-underline">{label}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
