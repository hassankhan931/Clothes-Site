import Container from "../common/Container";
import FooterBrand from "./footer/FooterBrand";
import FooterBottom from "./footer/FooterBottom";
import FooterCustomerCare from "./footer/FooterCustomerCare";
import FooterQuickLinks from "./footer/FooterQuickLinks";
import FooterStayConnected from "./footer/FooterStayConnected";

function getCurrentYear() {
  return new Date().getFullYear();
}

export default async function Footer() {
  const year = await getCurrentYear();
  return (
    <footer className="border-t border-espresso/10 bg-cream text-espresso">
      <Container className="grid grid-cols-2 gap-x-6 gap-y-10 py-14 md:py-16 lg:grid-cols-[1.35fr_1fr_1fr_1.25fr] lg:gap-x-12">
        <FooterBrand />
        <FooterQuickLinks />
        <FooterCustomerCare />
        <FooterStayConnected />
      </Container>

      <FooterBottom year={year} />
    </footer>
  );
}
