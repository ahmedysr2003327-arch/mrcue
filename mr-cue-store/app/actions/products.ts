"use server";

import crypto from "crypto";
import { revalidatePath } from "next/cache";
import { getAdminSupabase } from "../lib/supabase";
import {
  createAdminSession,
  clearAdminSession,
  isAdminAuthenticated,
} from "../lib/auth";

export async function loginAdmin(email: string, password: string) {
  if (
    email.trim() === process.env.ADMIN_EMAIL &&
    password === process.env.ADMIN_PASSWORD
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
  const file = formData.get("image") as File | null;

  if (!name || !price || !category || !file || file.size === 0) {
    return { ok: false, error: "أكمل جميع البيانات واختر صورة" };
  }

  const ext = file.name.split(".").pop()?.toLowerCase() || "webp";
  const filePath = `${Date.now()}-${crypto.randomUUID()}.${ext}`;
  const buffer = Buffer.from(await file.arrayBuffer());

  const supabase = getAdminSupabase();

  const { error: uploadError } = await supabase.storage
    .from("products")
    .upload(filePath, buffer, {
      contentType: file.type || "image/webp",
      upsert: false,
    });

  if (uploadError) {
    console.error("Supabase Upload Error:", uploadError);
    return { ok: false, error: `فشل رفع الصورة: ${uploadError.message}` };
  }

  const { data: publicUrlData } = supabase.storage
    .from("products")
    .getPublicUrl(filePath);

  const { error: insertError } = await supabase.from("products").insert({
    name,
    price,
    category,
    image: publicUrlData.publicUrl,
    image_url: publicUrlData.publicUrl,
  });

  if (insertError) {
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

  const supabase = getAdminSupabase();
  const { error } = await supabase.from("products").delete().eq("id", id);

  if (error) {
    return { ok: false, error: "فشل حذف المنتج" };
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

  if (logoFile && logoFile.size > 0) {
    const ext = logoFile.name.split(".").pop()?.toLowerCase() || "png";
    const filePath = `branding/logo-${Date.now()}-${crypto.randomUUID()}.${ext}`;
    const buffer = Buffer.from(await logoFile.arrayBuffer());

    const { error: uploadError } = await supabase.storage
      .from("products")
      .upload(filePath, buffer, {
        contentType: logoFile.type || "image/png",
        upsert: false,
      });

    if (uploadError) {
      console.error("Supabase Logo Upload Error:", uploadError);
      return { ok: false, error: `فشل رفع اللوجو: ${uploadError.message}` };
    }

    const { data: publicUrlData } = supabase.storage
      .from("products")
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
    console.error("Supabase Settings Upsert Error:", upsertError);
    return { ok: false, error: `فشل حفظ الإعدادات: ${upsertError.message}` };
  }

  revalidatePath("/");
  revalidatePath("/admin");
  return { ok: true, logoUrl };
}