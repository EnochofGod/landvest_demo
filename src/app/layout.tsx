import type { Metadata, Viewport } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: {
    default: "Landvest - Co-Ownership Platform",
    template: "%s | Landvest",
  },
  description: "Build wealth through verified real estate co-ownership. Invest from ₦1M with flexible payment plans and transparent ROI tracking.",
  keywords: ["real estate", "co-ownership", "investment", "Nigeria", "property", "Landvest"],
  authors: [{ name: "Landvest" }],
  creator: "Landvest",
  publisher: "Landvest",
  icons: {
    icon: "/favicon.jpg",
    shortcut: "/favicon.jpg",
    apple: "/favicon.jpg",
  },
  openGraph: {
    type: "website",
    locale: "en_NG",
    url: "https://landvest.ng",
    siteName: "Landvest",
    title: "Landvest - Co-Ownership Platform",
    description: "Build wealth through verified real estate co-ownership",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "Landvest Co-Ownership Platform",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Landvest - Co-Ownership Platform",
    description: "Build wealth through verified real estate co-ownership",
    images: ["/og-image.jpg"],
  },
  verification: {
    google: "google-site-verification-code",
  },
};

export const viewport: Viewport = {
  themeColor: "#260528",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${jakarta.variable} h-full antialiased`}
    >
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body className="min-h-full flex flex-col bg-background text-foreground">
        {children}
      </body>
    </html>
  );
}