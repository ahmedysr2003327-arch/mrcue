"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { MessageCircle, LayoutDashboard } from "lucide-react";
import {
  Product,
  CATEGORIES,
  loadProducts,
  getWhatsAppLink,
} from "./lib/store";
import Footer from "./components/Footer";

export default function HomePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>("الكل");

  useEffect(() => {
    setProducts(loadProducts());
  }, []);

  const marqueeItems = [...products, ...products];

  const filteredProducts =
    selectedCategory === "الكل"
      ? products
      : products.filter((p) => p.category === selectedCategory);

  return (
    <div className="flex min-h-screen flex-col bg-[#0d0d0d] text-white" dir="rtl">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-[#D4AF37]/20 bg-[#0d0d0d]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <img
              src="/logo.webp"
              alt="MR CUE Logo"
              className="h-12 w-12 rounded-lg border border-[#D4AF37]/40 object-cover"
            />
            <div>
              <h1 className="text-xl font-bold tracking-widest text-[#D4AF37]">
                MR CUE
              </h1>
              <p className="text-xs text-gray-400">أدوات بلياردو احترافية</p>
            </div>
          </div>

          <Link
            href="/admin"
            className="flex items-center gap-2 rounded-lg border border-[#D4AF37] px-4 py-2 text-sm font-medium text-[#D4AF37] transition hover:bg-[#D4AF37] hover:text-black"
          >
            <LayoutDashboard className="h-4 w-4" />
            لوحة التحكم
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <section className="mx-auto max-w-7xl px-4 py-12 text-center">
        <img
          src="/logo.webp"
          alt="MR CUE"
          className="mx-auto mb-6 h-36 w-36 rounded-2xl border border-[#D4AF37]/30 object-cover shadow-[0_0_40px_rgba(212,175,55,0.15)]"
        />
        <h2 className="mb-3 text-3xl font-bold md:text-5xl">
          فخامة اللعب تبدأ مع <span className="text-[#D4AF37]">MR CUE</span>
        </h2>
        <p className="mx-auto max-w-xl text-gray-400">
          تصفح أحدث عصي البلياردو، الكرات الأصلية، والإكسسوارات الاحترافية، واطلب مباشرة عبر واتساب.
        </p>
      </section>

      {/* Horizontal Animated Marquee */}
      <section className="overflow-hidden border-y border-[#D4AF37]/20 bg-[#141414] py-8">
        <div className="mb-4 text-center">
          <span className="rounded-full bg-[#D4AF37]/10 px-4 py-1 text-xs font-semibold text-[#D4AF37]">
            أحدث المنتجات
          </span>
        </div>

        <div className="animate-marquee gap-6" dir="ltr">
          {marqueeItems.map((product, index) => (
            <div
              key={`${product.id}-${index}`}
              dir="rtl"
              className="group w-72 shrink-0 overflow-hidden rounded-2xl border border-[#D4AF37]/20 bg-[#1a1a1a] transition hover:border-[#D4AF37]"
            >
              <div className="h-48 overflow-hidden bg-black">
                <img
                  src={product.image}
                  alt={product.name}
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-110"
                />
              </div>
              <div className="p-4">
                <span className="text-xs text-[#D4AF37]">{product.category}</span>
                <h3 className="mt-1 truncate text-lg font-semibold">
                  {product.name}
                </h3>
                <p className="mt-1 text-xl font-bold text-[#D4AF37]">
                  {product.price} ج.م
                </p>
                <a
                  href={getWhatsAppLink(product)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-green-600 py-2.5 text-sm font-semibold text-white transition hover:bg-green-500"
                >
                  <MessageCircle className="h-4 w-4" />
                  اطلب عبر واتساب
                </a>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Categories & Products Grid */}
      <section id="products" className="mx-auto w-full max-w-7xl flex-1 px-4 py-14">
        <div className="mb-8 flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
          <h3 className="text-2xl font-bold text-[#D4AF37]">تصفح حسب الفئة</h3>

          {/* Category Filter Buttons */}
          <div className="flex flex-wrap gap-2">
            {["الكل", ...CATEGORIES].map((category) => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`rounded-full px-5 py-2 text-sm font-medium transition ${
                  selectedCategory === category
                    ? "bg-[#D4AF37] text-black"
                    : "border border-white/15 bg-[#161616] text-gray-300 hover:border-[#D4AF37]/60"
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </div>

        {filteredProducts.length === 0 ? (
          <p className="py-12 text-center text-gray-400">
            لا توجد منتجات في هذه الفئة حالياً.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {filteredProducts.map((product) => (
              <div
                key={product.id}
                className="overflow-hidden rounded-2xl border border-white/10 bg-[#161616] transition hover:border-[#D4AF37]/60"
              >
                <img
                  src={product.image}
                  alt={product.name}
                  className="h-52 w-full object-cover"
                />
                <div className="p-4">
                  <span className="text-xs text-[#D4AF37]">{product.category}</span>
                  <h4 className="mt-1 font-semibold">{product.name}</h4>
                  <p className="mt-2 text-lg font-bold text-[#D4AF37]">
                    {product.price} ج.م
                  </p>
                  <a
                    href={getWhatsAppLink(product)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-[#D4AF37] py-2 text-sm font-bold text-black transition hover:bg-[#e5c458]"
                  >
                    <MessageCircle className="h-4 w-4" />
                    تواصل واتساب
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Footer */}
      <Footer />
    </div>
  );
}