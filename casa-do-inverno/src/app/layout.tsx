import type { Metadata } from "next";
import { Cormorant_Garamond, Inter } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { WhatsAppFab } from "@/components/layout/WhatsAppFab";
import { SITE } from "@/lib/site";

const cormorant = Cormorant_Garamond({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-cormorant" });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: "Casa do Inverno | Moda praia, inverno e fantasias em Alcântara", template: "%s | Casa do Inverno" },
  description: "Barraca com mais de 30 anos em Alcântara, São Gonçalo: biquínis, maiôs, sungas, moda inverno e fantasias de carnaval e Halloween.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR" className={`${cormorant.variable} ${inter.variable}`}>
      <body className="min-h-screen">
        <Header cartCount={0} />
        {children}
        <Footer />
        <WhatsAppFab />
      </body>
    </html>
  );
}
