"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Upload,
  ArrowRight,
  Trash2,
  Package,
  Tags,
  TrendingUp,
} from "lucide-react";
import {
  Product,
  CATEGORIES,
  loadProducts,
  saveProducts,
  parsePrice,
} from "../lib/store";

export default function AdminDashboardPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [image, setImage] = useState<string>("");

  useEffect(() => {
    setProducts(loadProducts());
  }, []);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      setImage(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleAddProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !price || !image) return;

    const newProduct: Product = {
      id: Date.now().toString(),
      name,
      price,
      category,
      image,
    };

    const updated = [newProduct, ...products];
    setProducts(updated);
    saveProducts(updated);

    setName("");
    setPrice("");
    setImage("");
  };

  const handleDelete = (id: string) => {
    const updated = products.filter((p) => p.id !== id);
    setProducts(updated);
    saveProducts(updated);
  };

  const totalProducts = products.length;
  const averagePrice =
    totalProducts > 0
      ? Math.round(
          products.reduce((acc, p) => acc + parsePrice(p.price), 0) / totalProducts
        )
      : 0;

  return (
    <div className="min-h-screen bg-[#0d0d0d] px-4 py-10 text-white" dir="rtl">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 flex items-center justify-between border-b border-white/10 pb-4">
          <div>
            <h1 className="text-2xl font-bold text-[#D4AF37]">
              لوحة التحكم (MR CUE Dashboard)
            </h1>
            <p className="text-sm text-gray-400">
              إدارة المنتجات، الفئات، ومتابعة إحصائيات المتجر
            </p>
          </div>
          <Link
            href="/"
            className="flex items-center gap-2 rounded-lg border border-white/15 px-4 py-2 text-sm text-gray-300 transition hover:border-[#D4AF37] hover:text-[#D4AF37]"
          >
            <ArrowRight className="h-4 w-4" />
            العودة للمتجر
          </Link>
        </div>

        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="flex items-center gap-4 rounded-2xl border border-[#D4AF37]/20 bg-[#161616] p-5">
            <div className="rounded-xl bg-[#D4AF37]/10 p-3 text-[#D4AF37]">
              <Package className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm text-gray-400">إجمالي المنتجات</p>
              <p className="text-2xl font-bold">{totalProducts}</p>
            </div>
          </div>

          <div className="flex items-center gap-4 rounded-2xl border border-[#D4AF37]/20 bg-[#161616] p-5">
            <div className="rounded-xl bg-[#D4AF37]/10 p-3 text-[#D4AF37]">
              <Tags className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm text-gray-400">عدد الفئات</p>
              <p className="text-2xl font-bold">{CATEGORIES.length}</p>
            </div>
          </div>

          <div className="flex items-center gap-4 rounded-2xl border border-[#D4AF37]/20 bg-[#161616] p-5">
            <div className="rounded-xl bg-[#D4AF37]/10 p-3 text-[#D4AF37]">
              <TrendingUp className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm text-gray-400">متوسط سعر المنتج</p>
              <p className="text-2xl font-bold">
                {averagePrice.toLocaleString()} ج.م
              </p>
            </div>
          </div>
        </div>

        <form
          onSubmit={handleAddProduct}
          className="mb-10 rounded-2xl border border-[#D4AF37]/30 bg-[#161616] p-6"
        >
          <h2 className="mb-4 text-lg font-semibold text-[#D4AF37]">
            إضافة منتج وصورة جديدة
          </h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm text-gray-300">اسم المنتج</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="مثال: عصا بلياردو فوري"
                className="w-full rounded-xl border border-white/10 bg-[#0d0d0d] px-4 py-2.5 outline-none focus:border-[#D4AF37]"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm text-gray-300">السعر (ج.م)</label>
              <input
                type="text"
                required
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="مثال: 2,500"
                className="w-full rounded-xl border border-white/10 bg-[#0d0d0d] px-4 py-2.5 outline-none focus:border-[#D4AF37]"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm text-gray-300">الفئة</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-[#0d0d0d] px-4 py-2.5 outline-none focus:border-[#D4AF37]"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-sm text-gray-300">صورة المنتج</label>
              <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-[#D4AF37]/60 bg-[#0d0d0d] py-2.5 text-sm text-[#D4AF37] hover:bg-[#D4AF37]/10">
                <Upload className="h-4 w-4" />
                {image ? "تم اختيار الصورة ✓" : "اختر صورة من الجهاز"}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          {image && (
            <div className="mt-4">
              <img
                src={image}
                alt="Preview"
                className="h-32 w-32 rounded-xl border border-[#D4AF37]/40 object-cover"
              />
            </div>
          )}

          <button
            type="submit"
            className="mt-6 w-full rounded-xl bg-[#D4AF37] py-3 font-bold text-black transition hover:bg-[#e5c458]"
          >
            إضافة المنتج للمتجر
          </button>
        </form>

        <h2 className="mb-4 text-lg font-semibold">
          المنتجات الحالية ({products.length})
        </h2>
        <div className="space-y-3">
          {products.map((p) => (
            <div
              key={p.id}
              className="flex items-center justify-between rounded-xl border border-white/10 bg-[#161616] p-3"
            >
              <div className="flex items-center gap-3">
                <img
                  src={p.image}
                  alt={p.name}
                  className="h-14 w-14 rounded-lg object-cover"
                />
                <div>
                  <p className="font-semibold">{p.name}</p>
                  <p className="text-xs text-gray-400">{p.category}</p>
                  <p className="text-sm font-bold text-[#D4AF37]">{p.price} ج.م</p>
                </div>
              </div>
              <button
                onClick={() => handleDelete(p.id)}
                className="rounded-lg p-2 text-red-400 transition hover:bg-red-500/10"
                title="حذف المنتج"
              >
                <Trash2 className="h-5 w-5" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}