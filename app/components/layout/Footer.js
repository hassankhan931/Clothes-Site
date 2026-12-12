import Link from "../../lib/next-link";
import Container from "../common/Container";
import {
  FacebookIcon,
  InstagramIcon,
} from "../common/Icons";

// Edit footer links here.
const quickLinks = [
  { label: "Home", href: "/" },
  { label: "Shop", href: "/shop" },
  { label: "Collections", href: "/collections" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

const customerCare = [
  { label: "Shipping Policy", href: "/faq" },
  { label: "Return & Exchange", href: "/faq" },
  { label: "FAQ", href: "/faq" },
  { label: "Privacy Policy", href: "/faq" },
  { label: "Terms & Conditions", href: "/faq" },
];

const socials = [
  {
    label: "Instagram",
    href: "https://www.instagram.com/k.collection1._/",
    Icon: InstagramIcon,
  },
  {
    label: "Facebook",
    href: "https://www.facebook.com/share/1DJ8vjt6Qm/",
    Icon: FacebookIcon,
  },
];

function FooterColumn({ title, links }) {
  return (
    <nav aria-label={title}>
      <h3 className="mb-5 font-sans text-[0.72rem] font-medium uppercase tracking-[0.24em]">
        {title}
      </h3>
      <ul className="space-y-1">
        {links.map((link) => (
          <li key={link.label}>
            <Link
              href={link.href}
              className="inline-flex min-h-9 items-center text-[0.92rem] text-espresso/80 transition-colors hover:text-espresso"
            >
              <span className="link-underline">{link.label}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function getCurrentYear() {
  return new Date().getFullYear();
}

export default async function Footer() {
  const year = await getCurrentYear();
  return (
    <footer className="border-t border-espresso/10 bg-cream text-espresso">
      <Container className="grid grid-cols-2 gap-x-6 gap-y-10 py-14 md:py-16 lg:grid-cols-[1.35fr_1fr_1fr_1.25fr] lg:gap-x-12">
        <div className="col-span-2 lg:col-span-1">
          <Link
            href="/"
            className="inline-block font-serif text-3xl tracking-[0.2em]"
          >
            K.COLLECTION
          </Link>
          <p className="mt-4 max-w-xs text-[0.95rem] leading-relaxed text-espresso/75">
            Fashion beyond seasons. Timeless pieces designed for the modern
            woman.
          </p>
        </div>

        <FooterColumn title="Quick Links" links={quickLinks} />
        <FooterColumn title="Customer Care" links={customerCare} />

        <div className="col-span-2 lg:col-span-1">
          <h3 className="mb-5 font-sans text-[0.72rem] font-medium uppercase tracking-[0.24em]">
            Stay Connected
          </h3>
          <p className="max-w-xs text-[0.92rem] leading-relaxed text-espresso/75">
            Follow our journey for styling ideas, behind-the-scenes and
            exclusive previews.
          </p>
          <ul className="mt-5 flex items-center gap-1.5">
            {socials.map(({ label, href, Icon }) => (
              <li key={label}>
                <a
                  href={href}
                  aria-label={label}
                  className="grid h-11 w-11 place-items-center rounded-full border border-espresso/15 transition-colors duration-300 hover:border-espresso hover:bg-espresso hover:text-cream"
                >
                  <Icon className="h-[1.15rem] w-[1.15rem]" />
                </a>
              </li>
            ))}
          </ul>
          <a
            href="mailto:KCollection755@gmail.com"
            className="mt-5 inline-block text-[0.92rem] text-espresso/80 transition-colors hover:text-espresso"
          >
            <span className="link-underline">KCollection755@gmail.com</span>
          </a>
        </div>
      </Container>

      <div className="border-t border-espresso/10">
        <Container className="flex flex-col items-center justify-between gap-3 py-5 text-xs text-espresso/70 sm:flex-row">
          <p>© {year} K.Collection. All rights reserved.</p>
          <ul className="flex items-center gap-3">
            <li>
              <Link
                href="/faq"
                className="transition-colors hover:text-espresso"
              >
                Privacy
              </Link>
            </li>
            <li aria-hidden="true" className="h-3 w-px bg-espresso/25" />
            <li>
              <Link
                href="/faq"
                className="transition-colors hover:text-espresso"
              >
                Terms
              </Link>
            </li>
            <li aria-hidden="true" className="h-3 w-px bg-espresso/25" />
            <li>
              <Link
                href="/contact"
                className="transition-colors hover:text-espresso"
              >
                Contact
              </Link>
            </li>
          </ul>
        </Container>
      </div>
    </footer>
  );
}
