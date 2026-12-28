"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Upload,
  Trash2,
  Package,
  Tags,
  TrendingUp,
  LogOut,
  Lock,
} from "lucide-react";
import { CATEGORIES, Product, parsePrice } from "../lib/store";
import {
  loginAdmin,
  logoutAdmin,
  createProductWithImage,
  deleteProductById,
} from "../actions/products";

export default function AdminClient({
  isAuthenticated,
  initialProducts,
}: {
  isAuthenticated: boolean;
  initialProducts: Product[];
}) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);

  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [statusMsg, setStatusMsg] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    setLoggingIn(true);
    const res = await loginAdmin(email, password);
    setLoggingIn(false);

    if (!res.ok) {
      setAuthError(res.error || "خطأ في تسجيل الدخول");
      return;
    }
    router.refresh();
  };

  const handleLogout = async () => {
    await logoutAdmin();
    router.refresh();
  };

  if (!isAuthenticated) {
    return (
      <div
        className="flex min-h-screen items-center justify-center bg-[#0d0d0d] px-4 text-white"
        dir="rtl"
      >
        <form
          onSubmit={handleLogin}
          className="w-full max-w-md rounded-2xl border border-[#D4AF37]/30 bg-[#161616] p-8"
        >
          <div className="mb-6 flex items-center gap-3">
            <div className="rounded-xl bg-[#D4AF37]/15 p-3 text-[#D4AF37]">
              <Lock className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-[#D4AF37]">دخول الإدارة</h1>
              <p className="text-xs text-gray-400">MR CUE Dashboard</p>
            </div>
          </div>

          <div className="space-y-4">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="البريد الإلكتروني"
              className="w-full rounded-xl border border-white/10 bg-[#0d0d0d] px-4 py-3 outline-none focus:border-[#D4AF37]"
            />
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="كلمة المرور"
              className="w-full rounded-xl border border-white/10 bg-[#0d0d0d] px-4 py-3 outline-none focus:border-[#D4AF37]"
            />
          </div>

          {authError && (
            <p className="mt-3 text-sm text-red-400">{authError}</p>
          )}

          <button
            type="submit"
            disabled={loggingIn}
            className="mt-6 w-full rounded-xl bg-[#D4AF37] py-3 font-bold text-black transition hover:bg-[#e5c458] disabled:opacity-60"
          >
            {loggingIn ? "جاري التحقق..." : "تسجيل الدخول"}
          </button>
        </form>
      </div>
    );
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0] || null;
    setFile(selected);
    if (!selected) {
      setPreview("");
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => setPreview(reader.result as string);
    reader.readAsDataURL(selected);
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return;
    setSubmitting(true);
    setStatusMsg("");

    const fd = new FormData();
    fd.append("name", name);
    fd.append("price", price);
    fd.append("category", category);
    fd.append("image", file);

    const res = await createProductWithImage(fd);
    setSubmitting(false);

    if (!res.ok) {
      setStatusMsg(res.error || "حدث خطأ");
      return;
    }

    setName("");
    setPrice("");
    setFile(null);
    setPreview("");
    setStatusMsg("تمت إضافة المنتج ورفع الصورة بنجاح ✓");
    router.refresh();
  };

  const handleDelete = async (id: string) => {
    const res = await deleteProductById(id);
    if (res.ok) {
      setProducts((prev) => prev.filter((p) => p.id !== id));
      router.refresh();
    }
  };

  const totalProducts = products.length;
  const averagePrice =
    totalProducts > 0
      ? Math.round(
          products.reduce((acc, p) => acc + parsePrice(p.price), 0) /
            totalProducts
        )
      : 0;

  return (
    <div className="min-h-screen bg-[#0d0d0d] px-4 py-10 text-white" dir="rtl">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 flex items-center justify-between border-b border-white/10 pb-4">
          <h1 className="text-2xl font-bold text-[#D4AF37]">لوحة تحكم MR CUE</h1>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 rounded-lg border border-red-500/40 px-4 py-2 text-sm text-red-300 hover:bg-red-500/10"
          >
            <LogOut className="h-4 w-4" />
            تسجيل الخروج
          </button>
        </div>

        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="flex items-center gap-4 rounded-2xl border border-[#D4AF37]/20 bg-[#161616] p-5">
            <Package className="h-6 w-6 text-[#D4AF37]" />
            <div>
              <p className="text-sm text-gray-400">إجمالي المنتجات</p>
              <p className="text-2xl font-bold">{totalProducts}</p>
            </div>
          </div>
          <div className="flex items-center gap-4 rounded-2xl border border-[#D4AF37]/20 bg-[#161616] p-5">
            <Tags className="h-6 w-6 text-[#D4AF37]" />
            <div>
              <p className="text-sm text-gray-400">عدد الفئات</p>
              <p className="text-2xl font-bold">{CATEGORIES.length}</p>
            </div>
          </div>
          <div className="flex items-center gap-4 rounded-2xl border border-[#D4AF37]/20 bg-[#161616] p-5">
            <TrendingUp className="h-6 w-6 text-[#D4AF37]" />
            <div>
              <p className="text-sm text-gray-400">متوسط السعر</p>
              <p className="text-2xl font-bold">
                {averagePrice.toLocaleString()} ج.م
              </p>
            </div>
          </div>
        </div>

        <form
          onSubmit={handleAdd}
          className="mb-10 rounded-2xl border border-[#D4AF37]/30 bg-[#161616] p-6"
        >
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="اسم المنتج"
              className="rounded-xl border border-white/10 bg-[#0d0d0d] px-4 py-2.5 outline-none focus:border-[#D4AF37]"
            />
            <input
              type="text"
              required
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="السعر (مثال: 2,500)"
              className="rounded-xl border border-white/10 bg-[#0d0d0d] px-4 py-2.5 outline-none focus:border-[#D4AF37]"
            />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="rounded-xl border border-white/10 bg-[#0d0d0d] px-4 py-2.5 outline-none focus:border-[#D4AF37]"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
            <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-[#D4AF37]/60 bg-[#0d0d0d] py-2.5 text-sm text-[#D4AF37]">
              <Upload className="h-4 w-4" />
              {file ? file.name : "اختر صورة من الجهاز"}
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />
            </label>
          </div>

          {preview && (
            <img
              src={preview}
              alt="Preview"
              className="mt-4 h-28 w-28 rounded-xl object-cover"
            />
          )}

          {statusMsg && (
            <p className="mt-3 text-sm text-[#D4AF37]">{statusMsg}</p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="mt-6 w-full rounded-xl bg-[#D4AF37] py-3 font-bold text-black hover:bg-[#e5c458] disabled:opacity-60"
          >
            {submitting ? "جاري الرفع والحفظ..." : "إضافة المنتج"}
          </button>
        </form>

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
                  <p className="text-sm font-bold text-[#D4AF37]">
                    {p.price} ج.م
                  </p>
                </div>
              </div>
              <button
                onClick={() => handleDelete(p.id)}
                className="rounded-lg p-2 text-red-400 hover:bg-red-500/10"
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