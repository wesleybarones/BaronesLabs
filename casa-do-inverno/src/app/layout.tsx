import type { Metadata } from "next";
import { Cormorant_Garamond, Inter } from "next/font/google";
import "./globals.css";
import { SITE } from "@/lib/site";

const cormorant = Cormorant_Garamond({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-cormorant" });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: "Casa do Inverno | Moda praia, inverno e fantasias em Alcântara", template: "%s | Casa do Inverno" },
  description: "Barraca com mais de 30 anos em Alcântara, São Gonçalo: biquínis, maiôs, sungas, moda inverno e fantasias de carnaval e Halloween.",
  openGraph: {
    type: "website",
    locale: "pt_BR",
    siteName: "Casa do Inverno",
    images: [{ url: "/seed/barraca.webp", alt: "A barraca da Casa do Inverno em Alcântara" }],
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR" className={`${cormorant.variable} ${inter.variable}`}>
      <body className="min-h-screen">{children}</body>
    </html>
  );
}
