import { Suspense } from "react";
import { fetchProductsFromDB } from "./lib/store";
import StorefrontClient from "./components/StorefrontClient";

async function ProductsLoader() {
  const products = await fetchProductsFromDB();
  return <StorefrontClient products={products} />;
}

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#0d0d0d] text-[#D4AF37]">
          جاري تحميل المنتجات...
        </div>
      }
    >
      <ProductsLoader />
    </Suspense>
  );
}