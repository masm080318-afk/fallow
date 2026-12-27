import type { Metadata, Viewport } from "next";
import { Inter, Fraunces, Schibsted_Grotesk } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  axes: ["opsz"],
});

// Public-site typeface (marketing pages only, not the app).
const schibsted = Schibsted_Grotesk({
  variable: "--font-schibsted",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://soilifylabs.com"),
  title: "Soilify Labs | Soil sensors for small farms",
  description:
    "A solar-powered soil sensor that reads your soil every 15 minutes and tells your phone whether to water today.",
  openGraph: {
    siteName: "Soilify Labs",
    type: "website",
    images: [{ url: "/site/og.jpg", width: 1200, height: 630, alt: "A Soilify sensor sitting in a row of garlic" }],
  },
  twitter: { card: "summary_large_image" },
  applicationName: "Soilify Labs",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    title: "Soilify Labs",
    statusBarStyle: "black-translucent",
  },
  icons: {
    icon: "/logo-icon.png",
    apple: "/apple-touch-icon.png",
    other: [
      {
        rel: "icon",
        url: "/logo-icon.png",
        type: "image/png",
      },
    ],
  },
};

export const viewport: Viewport = {
  themeColor: "#2E6B1F",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${fraunces.variable} ${schibsted.variable} h-full`}>
      <body className="min-h-full flex flex-col bg-background text-foreground">
        {children}
      </body>
    </html>
  );
}
