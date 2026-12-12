// import "./globals.css";
// import AnnouncementBar from "../components/layout/AnnouncementBar";
// import Navbar from "../components/layout/Navbar";
// import Newsletter from "../components/layout/Newsletter";
// import Footer from "../components/layout/Footer";

// export const metadata = {
//   title: "K.Collection — Timeless pieces, quietly made",
//   description:
//     "K.Collection: refined essentials in warm neutrals, crafted from natural fabrics and designed to be worn for years.",
// };

// export const viewport = {
//   width: "device-width",
//   initialScale: 1,
//   themeColor: "#faf7f2",
// };

// export default function RootLayout({ children }) {
//   return (
//     <html lang="en">
//       <body className="min-h-screen bg-ivory text-espresso antialiased">
//         <AnnouncementBar />
//         <Navbar />
//         <main>{children}</main>
//         <Newsletter />
//         <Footer />
//       </body>
//     </html>
//   );
// }

import { Cormorant_Garamond, DM_Sans } from "next/font/google";
import "./globals.css";
import MotionProvider from "./components/common/MotionProvider";
import AnnouncementBar from "./components/layout/AnnouncementBar";
import Navbar from "./components/layout/Navbar";
import Footer from "./components/layout/Footer";
import { CartProvider } from "../context/CartContext";
import { WishlistProvider } from "../context/WishlistContext";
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
  title: "K.Collection — Luxury Women's Fashion",
  description:
    "K.Collection — timeless eastern and western womenswear. Discover new arrivals, best sellers and fashion beyond seasons.",
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#F5F0E8",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${cormorant.variable} ${dmSans.variable}`}>
      <body className="min-h-screen bg-ivory font-sans text-espresso antialiased">
        <CartProvider>
          <WishlistProvider>
            <AuthProvider>
              <MotionProvider>
                <a
                  href="#main-content"
                  className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:bg-espresso focus:px-4 focus:py-2 focus:text-cream"
                >
                  Skip to content
                </a>
                <AnnouncementBar />
                <Navbar />
                <main id="main-content">{children}</main>
                <Footer />
              </MotionProvider>
              <BottomNavigation />
            </AuthProvider>
          </WishlistProvider>
        </CartProvider>
      </body>
    </html>
  );
}
