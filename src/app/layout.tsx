import type { Metadata, Viewport } from "next";
import { Anton, Fraunces, Inter_Tight } from "next/font/google";
import { person, siteUrl } from "@/lib/content";
import { headStart } from "@/lib/headStart";
import { structuredData } from "@/lib/structuredData";
import "./globals.css";

const inter = Inter_Tight({ subsets: ["latin"], variable: "--font-inter" });
const anton = Anton({ subsets: ["latin"], weight: "400", variable: "--font-anton" });
const fraunces = Fraunces({ subsets: ["latin"], weight: "700", style: "italic", variable: "--font-fraunces" });

const title = `${person.name} | Computer Science Student and Developer in Nepal`;
const description = person.summary;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title,
  description,
  applicationName: `${person.name} portfolio`,
  authors: [{ name: person.name, url: siteUrl }],
  creator: person.name,
  alternates: { canonical: "/" },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 } },
  formatDetection: { telephone: false, email: false, address: false },
  openGraph: { type: "website", url: "/", siteName: person.name, title, description, locale: "en_US" },
  twitter: { card: "summary_large_image", title, description },
};
export const viewport: Viewport = { themeColor: "#050304" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${anton.variable} ${fraunces.variable}`}>
      <body>
        <noscript>
          <style>{".loader{display:none!important}"}</style>
        </noscript>
        <script dangerouslySetInnerHTML={{ __html: headStart }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: structuredData }} />
        {children}
      </body>
    </html>
  );
}
