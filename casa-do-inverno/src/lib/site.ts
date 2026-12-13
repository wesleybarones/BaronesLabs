export const SITE = {
  name: "Casa do Inverno",
  whatsapp: "5521978603899",
  whatsappDisplay: "(21) 97860-3899",
  instagram: "https://www.instagram.com/casadoinvernoalcantara",
  instagramHandle: "@casadoinvernoalcantara",
  mapsUrl: "https://maps.app.goo.gl/RpJtyqahYvySQNmS7",
  address: "R. Antônio Alves, Alcântara, São Gonçalo - RJ, 24710-390",
  reference: "Primeira barraca da rua, ao lado da lanchonete do Chinês",
  hours: "Segunda a sábado, das 9h às 19h",
  mapsQuery: "Casa do Inverno Alcântara, R. Antônio Alves, São Gonçalo - RJ, 24710-390",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://casadoinverno.vercel.app",
} as const;

export const NAV = [
  { href: "/", label: "Início" },
  { href: "/inverno", label: "Inverno" },
  { href: "/verao", label: "Verão" },
  { href: "/fantasias", label: "Fantasias" },
] as const;
