import { Cormorant_Garamond, DM_Sans } from "next/font/google";
import "./globals.css";
import MotionProvider from "./components/common/MotionProvider";
import Navbar from "./components/layout/Navbar";
import Footer from "./components/layout/Footer";
import { CommerceProvider } from "../context/CommerceContext";
import { AuthProvider } from "../context/AuthContext";
import BottomNavigation from "./components/common/BottomNavigation";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-cormorant",
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
  display: "swap",
});

export const metadata = {
  metadataBase: new URL("https://clothes-site-red.vercel.app"),
  title: {
    default: "K.Collection | Women's Fashion & Clothing Store in Pakistan",
    template: "%s | K.Collection",
  },
  description:
    "Shop K Collection for stitched and unstitched women's suits and women's fashion online in Pakistan.",
  keywords: [
    "K Collection",
    "K Collection Pakistan",
    "K.Collection",
    "Women's Clothing Pakistan",
    "Stitched Women's Suits",
    "Unstitched Women's Suits",
    "Women's Fashion Online Pakistan",
  ],
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "en_PK",
    url: "https://clothes-site-red.vercel.app/",
    siteName: "K.Collection",
    title: "K.Collection | Women's Fashion in Pakistan",
    description:
      "Discover stitched and unstitched women's suits and contemporary fashion at K.Collection.",
  },
  twitter: {
    card: "summary_large_image",
    title: "K.Collection | Women's Fashion in Pakistan",
    description:
      "Discover women's clothing and fashion online in Pakistan at K.Collection.",
  },
  verification: {
    google: "xNiogbD5qrnizl6Uee-7gqmWptrmyOHJn4tmpbCUbrg",
  },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#F5F0E8",
};

export default function RootLayout({ children }) {
  const websiteJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "K.Collection",
    alternateName: "K Collection",
    url: "https://clothes-site-red.vercel.app/",
  };
  const organizationJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "K.Collection",
    alternateName: "K Collection",
    url: "https://clothes-site-red.vercel.app/",
  };

  return (
    <html lang="en" className={`${cormorant.variable} ${dmSans.variable}`}>
      <body className="min-h-screen bg-ivory font-sans text-espresso antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(websiteJsonLd).replace(/</g, "\\u003c"),
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(organizationJsonLd).replace(/</g, "\\u003c"),
          }}
        />
        <AuthProvider>
          <CommerceProvider>
            <MotionProvider>
              <a
                href="#main-content"
                className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:bg-espresso focus:px-4 focus:py-2 focus:text-cream"
              >
                Skip to content
              </a>
              <Navbar />
              <main id="main-content">{children}</main>
              <Footer />
            </MotionProvider>
            <BottomNavigation />
          </CommerceProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
