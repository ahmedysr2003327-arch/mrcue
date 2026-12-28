import { Suspense } from "react";
import { isAdminAuthenticated } from "../lib/auth";
import { fetchProductsFromDB } from "../lib/store";
import AdminClient from "./AdminClient";

async function AdminLoader() {
  const authed = await isAdminAuthenticated();
  const initialProducts = authed ? await fetchProductsFromDB() : [];
  return (
    <AdminClient
      isAuthenticated={authed}
      initialProducts={initialProducts}
    />
  );
}

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#0d0d0d] text-[#D4AF37]">
          جاري التحقق من الجلسة...
        </div>
      }
    >
      <AdminLoader />
    </Suspense>
  );
}