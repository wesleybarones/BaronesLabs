export type Category = "inverno" | "verao" | "fantasias";
export type Theme = "carnaval" | "halloween";
export type Audience = "infantil" | "adulto";

export type SizeOption = { label: string; available: boolean };

export type Product = {
  id: string;
  slug: string;
  name: string;
  description: string;
  category: Category;
  theme: Theme | null;
  audience: Audience;
  price: number;
  promo_price: number | null;
  sizes: SizeOption[];
  colors: string[];
  images: string[];
  image_alts: string[];
  featured: boolean;
  visible: boolean;
  created_at: string;
  updated_at: string;
};

export type Banner = {
  id: string;
  image: string;
  title: string | null;
  subtitle: string | null;
  cta_label: string | null;
  cta_href: string | null;
  position: number;
  active: boolean;
};

export type Testimonial = {
  id: string;
  name: string;
  text: string;
  rating: number;
  position: number;
  active: boolean;
};

export type StoreSettings = {
  whatsapp: string;
  address: string;
  reference: string;
  hours: string;
  special_hours_text: string | null;
  special_hours_until: string | null;
  instagram: string;
  about_text: string;
};

export const CATEGORIES: Record<Category, { label: string; tagline: string }> = {
  inverno: { label: "Inverno", tagline: "Gorros, luvas, meias e tudo para o friozinho." },
  verao: { label: "Verão", tagline: "Biquínis, maiôs e sungas do 2 ao G." },
  fantasias: { label: "Fantasias", tagline: "Carnaval e Halloween: fantasias completas." },
};
