"use server";

import crypto from "crypto";
import { revalidatePath } from "next/cache";
import { getAdminSupabase } from "../lib/supabase";
import {
  createAdminSession,
  clearAdminSession,
  isAdminAuthenticated,
} from "../lib/auth";

const STORAGE_BUCKET = "products";

export async function loginAdmin(email: string, password: string) {
  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPassword = process.env.ADMIN_PASSWORD;

  if (
    adminEmail &&
    adminPassword &&
    email.trim() === adminEmail &&
    password === adminPassword
  ) {
    await createAdminSession();
    return { ok: true };
  }
  return { ok: false, error: "بيانات الدخول غير صحيحة" };
}

export async function logoutAdmin() {
  await clearAdminSession();
  revalidatePath("/admin");
}

export async function createProductWithImage(formData: FormData) {
  if (!(await isAdminAuthenticated())) {
    return { ok: false, error: "غير مصرح لك" };
  }

  const name = String(formData.get("name") || "").trim();
  const price = String(formData.get("price") || "").trim();
  const category = String(formData.get("category") || "").trim();
  const description = String(formData.get("description") || "").trim() || null;
  const file = formData.get("image") as File | null;

  if (!name || !price || !category || !file || file.size === 0) {
    return { ok: false, error: "أكمل جميع البيانات واختر صورة" };
  }

  const ext = file.name.split(".").pop()?.toLowerCase() || "webp";
  const filePath = `${Date.now()}-${crypto.randomUUID()}.${ext}`;
  const buffer = Buffer.from(await file.arrayBuffer());

  const supabase = getAdminSupabase();

  const { error: uploadError } = await supabase.storage
    .from(STORAGE_BUCKET)
    .upload(filePath, buffer, {
      contentType: file.type || "image/webp",
      upsert: false,
    });

  if (uploadError) {
    console.error("Supabase Upload Error:", uploadError);
    return { ok: false, error: `فشل رفع الصورة: ${uploadError.message}` };
  }

  const { data: publicUrlData } = supabase.storage
    .from(STORAGE_BUCKET)
    .getPublicUrl(filePath);

  const { error: insertError } = await supabase.from("products").insert({
    name,
    price,
    category,
    description,
    image: publicUrlData.publicUrl,
    image_url: publicUrlData.publicUrl,
  });

  if (insertError) {
    await supabase.storage.from(STORAGE_BUCKET).remove([filePath]);
    console.error("Supabase Insert Error:", insertError);
    return {
      ok: false,
      error: `فشل حفظ المنتج في قاعدة البيانات: ${insertError.message}`,
    };
  }

  revalidatePath("/");
  revalidatePath("/admin");
  return { ok: true };
}

export async function deleteProductById(id: string) {
  if (!(await isAdminAuthenticated())) {
    return { ok: false, error: "غير مصرح لك" };
  }

  if (!id) {
    return { ok: false, error: "معرّف المنتج غير صالح" };
  }

  const supabase = getAdminSupabase();
  const { error } = await supabase.from("products").delete().eq("id", id);

  if (error) {
    console.error("Supabase Delete Product Error:", error);
    return { ok: false, error: "فشل حذف المنتج" };
  }

  revalidatePath("/");
  revalidatePath("/admin");
  return { ok: true };
}

export async function createOfferWithImage(formData: FormData) {
  if (!(await isAdminAuthenticated())) {
    return { ok: false, error: "غير مصرح لك" };
  }

  const title = String(formData.get("title") || "").trim();
  const badge = String(formData.get("badge") || "").trim() || "عرض خاص";
  const oldPrice = String(formData.get("oldPrice") || "").trim();
  const newPrice = String(formData.get("newPrice") || "").trim();
  const sortOrderRaw = Number(formData.get("sortOrder") ?? 0);
  const sortOrder = Number.isFinite(sortOrderRaw)
    ? Math.max(0, Math.floor(sortOrderRaw))
    : 0;
  const isActive = String(formData.get("isActive") ?? "true") === "true";
  const imageFile = formData.get("image") as File | null;

  if (!title || !oldPrice || !newPrice) {
    return {
      ok: false,
      error: "أكمل عنوان العرض والسعر قبل الخصم وبعد الخصم",
    };
  }

  const supabase = getAdminSupabase();
  let imageUrl = "";
  let uploadedFilePath: string | null = null;

  if (imageFile && imageFile.size > 0) {
    const ext = imageFile.name.split(".").pop()?.toLowerCase() || "webp";
    const filePath = `offers/${Date.now()}-${crypto.randomUUID()}.${ext}`;
    const buffer = Buffer.from(await imageFile.arrayBuffer());

    const { error: uploadError } = await supabase.storage
      .from(STORAGE_BUCKET)
      .upload(filePath, buffer, {
        contentType: imageFile.type || "image/webp",
        upsert: false,
      });

    if (uploadError) {
      console.error("Supabase Offer Upload Error:", uploadError);
      return {
        ok: false,
        error: `فشل رفع صورة العرض: ${uploadError.message}`,
      };
    }

    uploadedFilePath = filePath;
    const { data: publicUrlData } = supabase.storage
      .from(STORAGE_BUCKET)
      .getPublicUrl(filePath);
    imageUrl = publicUrlData.publicUrl;
  }

  const { error: insertError } = await supabase.from("offers").insert({
    title,
    badge,
    old_price: oldPrice,
    new_price: newPrice,
    image_url: imageUrl,
    is_active: isActive,
    sort_order: sortOrder,
  });

  if (insertError) {
    if (uploadedFilePath) {
      await supabase.storage.from(STORAGE_BUCKET).remove([uploadedFilePath]);
    }
    console.error("Supabase Insert Offer Error:", insertError);
    return {
      ok: false,
      error: `فشل حفظ العرض في قاعدة البيانات: ${insertError.message}`,
    };
  }

  revalidatePath("/");
  revalidatePath("/admin");
  return { ok: true };
}

export async function toggleOfferActive(id: string, isActive: boolean) {
  if (!(await isAdminAuthenticated())) {
    return { ok: false, error: "غير مصرح لك" };
  }

  if (!id) {
    return { ok: false, error: "معرّف العرض غير صالح" };
  }

  const supabase = getAdminSupabase();
  const { error } = await supabase
    .from("offers")
    .update({ is_active: Boolean(isActive) })
    .eq("id", id);

  if (error) {
    console.error("Supabase Toggle Offer Error:", error);
    return { ok: false, error: "فشل تحديث حالة العرض" };
  }

  revalidatePath("/");
  revalidatePath("/admin");
  return { ok: true };
}

export async function deleteOfferById(id: string) {
  if (!(await isAdminAuthenticated())) {
    return { ok: false, error: "غير مصرح لك" };
  }

  if (!id) {
    return { ok: false, error: "معرّف العرض غير صالح" };
  }

  const supabase = getAdminSupabase();
  const { error } = await supabase.from("offers").delete().eq("id", id);

  if (error) {
    console.error("Supabase Delete Offer Error:", error);
    return { ok: false, error: "فشل حذف العرض" };
  }

  revalidatePath("/");
  revalidatePath("/admin");
  return { ok: true };
}

export async function updateSiteSettings(formData: FormData) {
  if (!(await isAdminAuthenticated())) {
    return { ok: false, error: "غير مصرح لك" };
  }

  const storeName = String(formData.get("storeName") || "MR CUE").trim();
  const currency = String(formData.get("currency") || "ج.م").trim();
  const accentColor = String(formData.get("accentColor") || "#D4AF37").trim();
  const surfaceColor = String(formData.get("surfaceColor") || "#161616").trim();
  const bannerText = String(formData.get("bannerText") || "").trim();
  const existingLogoUrl = String(formData.get("existingLogoUrl") || "").trim();
  const logoFile = formData.get("logo") as File | null;

  const supabase = getAdminSupabase();
  let logoUrl = existingLogoUrl;
  let uploadedLogoPath: string | null = null;

  if (logoFile && logoFile.size > 0) {
    const ext = logoFile.name.split(".").pop()?.toLowerCase() || "png";
    const filePath = `branding/logo-${Date.now()}-${crypto.randomUUID()}.${ext}`;
    const buffer = Buffer.from(await logoFile.arrayBuffer());

    const { error: uploadError } = await supabase.storage
      .from(STORAGE_BUCKET)
      .upload(filePath, buffer, {
        contentType: logoFile.type || "image/png",
        upsert: false,
      });

    if (uploadError) {
      console.error("Supabase Logo Upload Error:", uploadError);
      return { ok: false, error: `فشل رفع اللوجو: ${uploadError.message}` };
    }

    uploadedLogoPath = filePath;
    const { data: publicUrlData } = supabase.storage
      .from(STORAGE_BUCKET)
      .getPublicUrl(filePath);
    logoUrl = publicUrlData.publicUrl;
  }

  const { error: upsertError } = await supabase.from("site_settings").upsert(
    {
      id: 1,
      store_name: storeName || "MR CUE",
      logo_url: logoUrl,
      currency: currency || "ج.م",
      accent_color: accentColor || "#D4AF37",
      surface_color: surfaceColor || "#161616",
      banner_text: bannerText,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "id" }
  );

  if (upsertError) {
    if (uploadedLogoPath) {
      await supabase.storage.from(STORAGE_BUCKET).remove([uploadedLogoPath]);
    }
    console.error("Supabase Settings Upsert Error:", upsertError);
    return { ok: false, error: `فشل حفظ الإعدادات: ${upsertError.message}` };
  }

  revalidatePath("/");
  revalidatePath("/admin");
  return { ok: true, logoUrl };
}