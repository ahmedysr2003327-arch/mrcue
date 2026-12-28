"use client";

import { useEffect, useState } from "react";

import { useRouter } from "next/navigation";
import {
  Upload,
  Trash2,
  Package,
  Tags,
  TrendingUp,
  LogOut,
  Lock,
  Palette,
  Save,
  ImageIcon,
  LayoutGrid,
} from "lucide-react";
import { CATEGORIES, Product, parsePrice } from "../lib/store";
import {
  loginAdmin,
  logoutAdmin,
  createProductWithImage,
  deleteProductById,
  updateSiteSettings,
} from "../actions/products";

export type SiteSettings = {
  store_name: string;
  logo_url: string;
  currency: string;
  accent_color: string;
  surface_color: string;
  banner_text: string;
};

const DEFAULT_SETTINGS: SiteSettings = {
  store_name: "MR CUE",
  logo_url: "",
  currency: "ج.م",
  accent_color: "#D4AF37",
  surface_color: "#161616",
  banner_text: "",
};

export default function AdminClient({
  isAuthenticated,
  initialProducts,
  initialSettings,
}: {
  isAuthenticated: boolean;
  initialProducts: Product[];
  initialSettings?: Partial<SiteSettings> | null;
}) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"products" | "settings">(
    "products"
  );

  // Auth states
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);

  // Products states
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState<string>(CATEGORIES[0]);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [statusMsg, setStatusMsg] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Settings states
  const [storeName, setStoreName] = useState(
    initialSettings?.store_name || DEFAULT_SETTINGS.store_name
  );
  const [currency, setCurrency] = useState(
    initialSettings?.currency || DEFAULT_SETTINGS.currency
  );
  const [accentColor, setAccentColor] = useState(
    initialSettings?.accent_color || DEFAULT_SETTINGS.accent_color
  );
  const [surfaceColor, setSurfaceColor] = useState(
    initialSettings?.surface_color || DEFAULT_SETTINGS.surface_color
  );
  const [bannerText, setBannerText] = useState(
    initialSettings?.banner_text || DEFAULT_SETTINGS.banner_text
  );
  const [existingLogoUrl, setExistingLogoUrl] = useState(
    initialSettings?.logo_url || DEFAULT_SETTINGS.logo_url
  );
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState("");
  const [settingsMsg, setSettingsMsg] = useState("");
  const [settingsError, setSettingsError] = useState("");
  const [savingSettings, setSavingSettings] = useState(false);

  useEffect(() => {
    setProducts(initialProducts);
  }, [initialProducts]);

  useEffect(() => {
    if (!initialSettings) return;
    setStoreName(initialSettings.store_name || DEFAULT_SETTINGS.store_name);
    setCurrency(initialSettings.currency || DEFAULT_SETTINGS.currency);
    setAccentColor(
      initialSettings.accent_color || DEFAULT_SETTINGS.accent_color
    );
    setSurfaceColor(
      initialSettings.surface_color || DEFAULT_SETTINGS.surface_color
    );
    setBannerText(initialSettings.banner_text || DEFAULT_SETTINGS.banner_text);
    setExistingLogoUrl(initialSettings.logo_url || DEFAULT_SETTINGS.logo_url);
  }, [initialSettings]);
  const activeLogoSrc = logoPreview || existingLogoUrl;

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
          className="w-full max-w-md rounded-2xl border p-8"
          style={{
            backgroundColor: surfaceColor,
            borderColor: `${accentColor}4d`,
          }}
        >
          <div className="mb-6 flex items-center gap-3">
            {activeLogoSrc ? (
              <img
                src={activeLogoSrc}
                alt={storeName}
                className="h-12 w-12 rounded-xl border border-white/10 object-contain p-1"
              />
            ) : (
              <div
                className="rounded-xl p-3"
                style={{
                  backgroundColor: `${accentColor}26`,
                  color: accentColor,
                }}
              >
                <Lock className="h-6 w-6" />
              </div>
            )}
            <div>
              <h1 className="text-xl font-bold" style={{ color: accentColor }}>
                دخول الإدارة
              </h1>
              <p className="text-xs text-gray-400">{storeName} Dashboard</p>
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
            className="mt-6 w-full rounded-xl py-3 font-bold text-black transition hover:opacity-90 disabled:opacity-60"
            style={{ backgroundColor: accentColor }}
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

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0] || null;
    setLogoFile(selected);
    if (!selected) {
      setLogoPreview("");
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => setLogoPreview(reader.result as string);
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

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    setSettingsMsg("");
    setSettingsError("");

    const fd = new FormData();
    fd.append("storeName", storeName);
    fd.append("currency", currency);
    fd.append("accentColor", accentColor);
    fd.append("surfaceColor", surfaceColor);
    fd.append("bannerText", bannerText);
    fd.append("existingLogoUrl", existingLogoUrl);
    if (logoFile) {
      fd.append("logo", logoFile);
    }

    const res = await updateSiteSettings(fd);
    setSavingSettings(false);

    if (!res.ok) {
      setSettingsError(res.error || "فشل حفظ الإعدادات");
      return;
    }

    if (res.logoUrl) {
      setExistingLogoUrl(res.logoUrl);
    }
    setLogoFile(null);
    setLogoPreview("");
    setSettingsMsg("تم حفظ اللوجو وإعدادات المتجر بنجاح ✓");
    router.refresh();
  };

  const handleResetColors = () => {
    setAccentColor(DEFAULT_SETTINGS.accent_color);
    setSurfaceColor(DEFAULT_SETTINGS.surface_color);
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
        {/* Header */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
          <div className="flex items-center gap-3">
            {activeLogoSrc ? (
              <img
                src={activeLogoSrc}
                alt={storeName}
                className="h-12 w-12 rounded-xl border border-white/10 bg-black/40 object-contain p-1"
              />
            ) : (
              <div
                className="flex h-12 w-12 items-center justify-center rounded-xl border border-white/10"
                style={{
                  backgroundColor: `${accentColor}1f`,
                  color: accentColor,
                }}
              >
                <ImageIcon className="h-6 w-6" />
              </div>
            )}
            <div>
              <h1 className="text-2xl font-bold" style={{ color: accentColor }}>
                لوحة تحكم {storeName}
              </h1>
              <p className="text-xs text-gray-400">
                إدارة المنتجات واللوجو وإعدادات الهوية
              </p>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="flex items-center gap-2 rounded-lg border border-red-500/40 px-4 py-2 text-sm text-red-300 transition hover:bg-red-500/10"
          >
            <LogOut className="h-4 w-4" />
            تسجيل الخروج
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="mb-8 flex gap-3">
          <button
            onClick={() => setActiveTab("products")}
            className="flex items-center gap-2 rounded-xl border px-5 py-2.5 text-sm font-semibold transition"
            style={
              activeTab === "products"
                ? {
                    backgroundColor: accentColor,
                    borderColor: accentColor,
                    color: "#000",
                  }
                : {
                    backgroundColor: surfaceColor,
                    borderColor: "rgba(255,255,255,0.1)",
                    color: "#d1d5db",
                  }
            }
          >
            <LayoutGrid className="h-4 w-4" />
            المنتجات ({totalProducts})
          </button>

          <button
            onClick={() => setActiveTab("settings")}
            className="flex items-center gap-2 rounded-xl border px-5 py-2.5 text-sm font-semibold transition"
            style={
              activeTab === "settings"
                ? {
                    backgroundColor: accentColor,
                    borderColor: accentColor,
                    color: "#000",
                  }
                : {
                    backgroundColor: surfaceColor,
                    borderColor: "rgba(255,255,255,0.1)",
                    color: "#d1d5db",
                  }
            }
          >
            <Palette className="h-4 w-4" />
            اللوجو وإعدادات المتجر
          </button>
        </div>

        {/* Products Tab */}
        {activeTab === "products" && (
          <>
            <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div
                className="flex items-center gap-4 rounded-2xl border p-5"
                style={{
                  backgroundColor: surfaceColor,
                  borderColor: `${accentColor}33`,
                }}
              >
                <Package className="h-6 w-6" style={{ color: accentColor }} />
                <div>
                  <p className="text-sm text-gray-400">إجمالي المنتجات</p>
                  <p className="text-2xl font-bold">{totalProducts}</p>
                </div>
              </div>

              <div
                className="flex items-center gap-4 rounded-2xl border p-5"
                style={{
                  backgroundColor: surfaceColor,
                  borderColor: `${accentColor}33`,
                }}
              >
                <Tags className="h-6 w-6" style={{ color: accentColor }} />
                <div>
                  <p className="text-sm text-gray-400">عدد الفئات</p>
                  <p className="text-2xl font-bold">{CATEGORIES.length}</p>
                </div>
              </div>

              <div
                className="flex items-center gap-4 rounded-2xl border p-5"
                style={{
                  backgroundColor: surfaceColor,
                  borderColor: `${accentColor}33`,
                }}
              >
                <TrendingUp
                  className="h-6 w-6"
                  style={{ color: accentColor }}
                />
                <div>
                  <p className="text-sm text-gray-400">متوسط السعر</p>
                  <p className="text-2xl font-bold">
                    {averagePrice.toLocaleString()} {currency}
                  </p>
                </div>
              </div>
            </div>

            <form
              onSubmit={handleAdd}
              className="mb-10 rounded-2xl border p-6"
              style={{
                backgroundColor: surfaceColor,
                borderColor: `${accentColor}4d`,
              }}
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
                <label
                  className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed bg-[#0d0d0d] py-2.5 text-sm"
                  style={{
                    borderColor: `${accentColor}99`,
                    color: accentColor,
                  }}
                >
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
                <p className="mt-3 text-sm" style={{ color: accentColor }}>
                  {statusMsg}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="mt-6 w-full rounded-xl py-3 font-bold text-black transition hover:opacity-90 disabled:opacity-60"
                style={{ backgroundColor: accentColor }}
              >
                {submitting ? "جاري الرفع والحفظ..." : "إضافة المنتج"}
              </button>
            </form>

            <div className="space-y-3">
              {products.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between rounded-xl border border-white/10 p-3"
                  style={{ backgroundColor: surfaceColor }}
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
                      <p
                        className="text-sm font-bold"
                        style={{ color: accentColor }}
                      >
                        {p.price} {currency}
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
          </>
        )}

        {/* Settings Tab */}
        {activeTab === "settings" && (
          <form
            onSubmit={handleSaveSettings}
            className="rounded-2xl border p-6"
            style={{
              backgroundColor: surfaceColor,
              borderColor: `${accentColor}4d`,
            }}
          >
            <h2
              className="mb-6 text-lg font-bold"
              style={{ color: accentColor }}
            >
              إعدادات الهوية واللوجو
            </h2>

            {/* Logo Upload */}
            <div className="mb-6 flex flex-wrap items-center gap-6 rounded-xl border border-white/10 bg-[#0d0d0d] p-4">
              <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-xl border border-white/10 bg-black/40 p-2">
                {activeLogoSrc ? (
                  <img
                    src={activeLogoSrc}
                    alt="Store Logo Preview"
                    className="h-full w-full object-contain"
                  />
                ) : (
                  <ImageIcon className="h-8 w-8 text-gray-500" />
                )}
              </div>

              <div className="flex-1 space-y-2">
                <p className="font-semibold">شعار المتجر (Logo)</p>
                <p className="text-xs text-gray-400">
                  يفضّل صورة PNG أو WebP بخلفية شفافة لدقة أفضل على الوضع
                  المظلم.
                </p>
                <div className="flex flex-wrap gap-3 pt-1">
                  <label
                    className="flex cursor-pointer items-center gap-2 rounded-lg border border-dashed px-4 py-2 text-sm"
                    style={{
                      borderColor: `${accentColor}99`,
                      color: accentColor,
                    }}
                  >
                    <Upload className="h-4 w-4" />
                    {logoFile ? logoFile.name : "رفع لوجو جديد"}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleLogoChange}
                      className="hidden"
                    />
                  </label>
                  {existingLogoUrl && (
                    <button
                      type="button"
                      onClick={() => {
                        setExistingLogoUrl("");
                        setLogoFile(null);
                        setLogoPreview("");
                      }}
                      className="rounded-lg border border-red-500/40 px-3 py-2 text-xs text-red-300 hover:bg-red-500/10"
                    >
                      إزالة اللوجو
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Store Info & Colors */}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="space-y-1.5">
                <label className="text-sm text-gray-300">اسم المتجر</label>
                <input
                  type="text"
                  required
                  value={storeName}
                  onChange={(e) => setStoreName(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-[#0d0d0d] px-4 py-2.5 outline-none focus:border-[#D4AF37]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-sm text-gray-300">العملة</label>
                <input
                  type="text"
                  required
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                  placeholder="مثال: ج.م أو $"
                  className="w-full rounded-xl border border-white/10 bg-[#0d0d0d] px-4 py-2.5 outline-none focus:border-[#D4AF37]"
                />
              </div>

              <div className="space-y-1.5 md:col-span-2">
                <label className="text-sm text-gray-300">
                  نص شريط الإعلانات العلوي (اختياري)
                </label>
                <input
                  type="text"
                  value={bannerText}
                  onChange={(e) => setBannerText(e.target.value)}
                  placeholder="مثال: شحن مجاني للطلبات فوق 5,000 ج.م"
                  className="w-full rounded-xl border border-white/10 bg-[#0d0d0d] px-4 py-2.5 outline-none focus:border-[#D4AF37]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-sm text-gray-300">
                  اللون الأساسي (الذهبي / Accent)
                </label>
                <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#0d0d0d] px-3 py-2">
                  <input
                    type="color"
                    value={accentColor}
                    onChange={(e) => setAccentColor(e.target.value)}
                    className="h-8 w-10 cursor-pointer rounded bg-transparent"
                  />
                  <input
                    type="text"
                    value={accentColor}
                    onChange={(e) => setAccentColor(e.target.value)}
                    className="w-full bg-transparent text-sm outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-sm text-gray-300">
                  لون خلفية البطاقات (Surface)
                </label>
                <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#0d0d0d] px-3 py-2">
                  <input
                    type="color"
                    value={surfaceColor}
                    onChange={(e) => setSurfaceColor(e.target.value)}
                    className="h-8 w-10 cursor-pointer rounded bg-transparent"
                  />
                  <input
                    type="text"
                    value={surfaceColor}
                    onChange={(e) => setSurfaceColor(e.target.value)}
                    className="w-full bg-transparent text-sm outline-none"
                  />
                </div>
              </div>
            </div>

            {settingsError && (
              <p className="mt-4 text-sm text-red-400">{settingsError}</p>
            )}
            {settingsMsg && (
              <p className="mt-4 text-sm" style={{ color: accentColor }}>
                {settingsMsg}
              </p>
            )}

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="submit"
                disabled={savingSettings}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl py-3 font-bold text-black transition hover:opacity-90 disabled:opacity-60"
                style={{ backgroundColor: accentColor }}
              >
                <Save className="h-4 w-4" />
                {savingSettings
                  ? "جاري حفظ الإعدادات..."
                  : "حفظ اللوجو والإعدادات"}
              </button>

              <button
                type="button"
                onClick={handleResetColors}
                className="rounded-xl border border-white/15 px-5 py-3 text-sm text-gray-300 hover:bg-white/5"
              >
                استعادة الألوان الافتراضية
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}