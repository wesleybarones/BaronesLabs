import { ProductForm } from "@/components/admin/ProductForm";

export const metadata = { title: "Novo produto" };

export default function NewProductPage() {
  return (
    <div className="space-y-5">
      <h1 className="title-serif text-3xl">Novo produto</h1>
      <ProductForm />
    </div>
  );
}
