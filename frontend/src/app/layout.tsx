import type { Metadata } from "next";
import { Bricolage_Grotesque, Space_Grotesk } from "next/font/google";
import "./globals.css";
import "./design.css";
import { ProductsProvider } from "@/context";
import { Cart, Header } from "@/components";
import { MotionConfig } from "motion/react";

const bricolageGrotesque = Bricolage_Grotesque({
  subsets: ["latin"],
  weight: ["700", "800"],
  variable: "--font-bricolage",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const THEME_INIT_SCRIPT = `
  (function() {
    try {
      var theme = localStorage.getItem("global-think-theme");
      document.documentElement.dataset.theme = theme === "dark" ? "dark" : "light";
    } catch (e) {}
  })();
`;

export const metadata: Metadata = {
  title: "Global Think Store",
  description: "Tienda de artículos de electrónica",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      className={`${bricolageGrotesque.variable} ${spaceGrotesk.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body>
        <MotionConfig reducedMotion="user">
          <ProductsProvider>
            <div className="page">
              <main className="store-main">
                <Header />
                {children}
                <Cart />
              </main>
            </div>
          </ProductsProvider>
        </MotionConfig>
      </body>
    </html>
  );
}
