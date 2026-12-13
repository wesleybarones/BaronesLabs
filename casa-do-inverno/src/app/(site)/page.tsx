import { AboutStall } from "@/components/home/AboutStall";
import { FeaturedProducts } from "@/components/home/FeaturedProducts";
import { HeroCarousel } from "@/components/home/HeroCarousel";
import { Testimonials } from "@/components/home/Testimonials";
import { VisitUs } from "@/components/home/VisitUs";
import { JsonLd, storeJsonLd } from "@/components/seo/JsonLd";
import { isSpecialHoursActive } from "@/lib/hours";
import { getBanners, getProducts, getSettings, getTestimonials } from "@/lib/queries";

export const revalidate = 300;

export default async function Home() {
  const [banners, featured, testimonials, settings] = await Promise.all([
    getBanners(),
    getProducts({ featured: true, limit: 8 }),
    getTestimonials(),
    getSettings(),
  ]);
  return (
    <main data-theme="home">
      <JsonLd data={storeJsonLd(settings)} />
      <h1 className="sr-only">Casa do Inverno — moda praia, inverno e fantasias em Alcântara</h1>
      <HeroCarousel banners={banners} />
      <AboutStall text={settings.about_text} />
      <FeaturedProducts products={featured} />
      <Testimonials items={testimonials} />
      <VisitUs settings={settings} showSpecialHours={isSpecialHoursActive(settings.special_hours_until, new Date())} />
    </main>
  );
}
