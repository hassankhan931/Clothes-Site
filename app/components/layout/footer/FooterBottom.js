import Link from "../../../lib/next-link";
import Container from "../../common/Container";

export default function FooterBottom({ year }) {
  return (
    <div className="border-t border-espresso/10">
      <Container className="flex flex-col items-center justify-between gap-3 py-5 text-xs text-espresso/70 sm:flex-row">
        <p>© {year} K.Collection. All rights reserved.</p>
        <ul className="flex flex-wrap items-center justify-center gap-3">
          <li>Privacy</li>
          <li aria-hidden="true" className="h-3 w-px bg-espresso/25" />
          <li>Terms</li>
          <li aria-hidden="true" className="h-3 w-px bg-espresso/25" />
          <li>
            <Link
              href="/contact"
              className="transition-colors duration-300 hover:text-[#B98E86]"
            >
              Contact
            </Link>
          </li>
        </ul>
      </Container>
    </div>
  );
}
