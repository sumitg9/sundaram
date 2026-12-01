import type { Metadata } from "next";
import { Cormorant_Garamond, Plus_Jakarta_Sans } from "next/font/google";
import { MotionConfig } from "framer-motion";
import { Toaster } from "sonner";
import { getPublicSiteSettings } from "@/lib/data/public-queries";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jakarta",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const { seo } = await getPublicSiteSettings();
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL || "https://sundaram-incense.example";

  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: seo.site_title,
      template: "%s | Sundaram",
    },
    description: seo.site_description,
    keywords: seo.keywords,
    openGraph: {
      type: "website",
      siteName: "Sundaram — The Beauty of Devotion",
      title: seo.site_title,
      description: seo.site_description,
      images: [
        {
          url: "/images/hero-incense.jpg",
          width: 1200,
          height: 675,
          alt: "Sundaram — The Beauty of Devotion incense sticks",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: seo.site_title,
      description: seo.site_description,
      images: ["/images/hero-incense.jpg"],
    },
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${jakarta.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-ivory-light text-charcoal selection:bg-plum selection:text-ivory-light">
        <a
          href="#main-content"
          className="visually-hidden fixed top-3 left-3 z-50 rounded-md bg-plum-deep px-4 py-2 text-sm font-medium text-ivory-light shadow-lg"
        >
          Skip to main content
        </a>
        <MotionConfig reducedMotion="user">
          {children}
          <Toaster
            position="top-right"
            richColors
            toastOptions={{
              style: {
                fontFamily: "var(--font-sans)",
              },
            }}
          />
        </MotionConfig>
      </body>
    </html>
  );
}
