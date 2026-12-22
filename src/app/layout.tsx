import type { Metadata, Viewport } from "next";
import CloudBackground from "./CloudBackground";
import Footer from "../components/Footer";
import Header from "../components/Header";
import { SITE_URL } from "../lib/site";
import "./globals.css";

const DESCRIPTION =
  "Siilikuin is Andrew Quinn's one-man software company in Finland: useful, no-nonsense software, and the home of the Finnish-English dictionary Taskusanakirja.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Siilikuin",
    template: "Siilikuin | %s",
  },
  description: DESCRIPTION,
  openGraph: {
    siteName: "Siilikuin",
    type: "website",
    locale: "en_US",
    images: [{ url: "/siili-512.png", width: 512, height: 512, alt: "Siilikuin's hedgehog" }],
  },
};

export const viewport: Viewport = {
  colorScheme: "light dark",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F1E8E9" },
    { media: "(prefers-color-scheme: dark)", color: "#1A1625" },
  ],
};

/** The clouds live here so that they keep drifting from one page to the next. */
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        <div className="min-h-screen relative">
          <CloudBackground />
          <Header />
          {children}
          <Footer />
        </div>
      </body>
    </html>
  );
}
