"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { MessageCircle, MapPin, Phone, Clock } from "lucide-react";
import { CATEGORIES, getGeneralWhatsAppLink } from "../lib/store";

export default function Footer() {
  const [year, setYear] = useState<number>(2026);

  useEffect(() => {
    setYear(new Date().getFullYear());
  }, []);

  return (
    <footer className="border-t border-[#D4AF37]/20 bg-[#080808] pt-14 pb-8 text-gray-300" dir="rtl">
      <div className="mx-auto max-w-7xl px-4">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-4">
          {/* Brand */}
          <div>
            <div className="mb-4 flex items-center gap-3">
              <img
                src="/logo.webp"
                alt="MR CUE"
                className="h-12 w-12 rounded-lg border border-[#D4AF37]/40 object-cover"
              />
              <div>
                <h3 className="text-xl font-bold tracking-widest text-[#D4AF37]">
                  MR CUE
                </h3>
                <p className="text-xs text-gray-400">أدوات بلياردو احترافية</p>
              </div>
            </div>
            <p className="text-sm leading-relaxed text-gray-400">
              وجهتك الأولى لعصي البلياردو، الكرات الأصلية، والطاولات والإكسسوارات الاحترافية بأعلى جودة وأفضل سعر.
            </p>
          </div>

          {/* Categories */}
          <div>
            <h4 className="mb-4 font-bold text-[#D4AF37]">الأقسام والفئات</h4>
            <ul className="space-y-2 text-sm">
              {CATEGORIES.map((cat) => (
                <li key={cat}>
                  <Link
                    href="/#products"
                    className="text-gray-400 transition hover:text-[#D4AF37]"
                  >
                    {cat}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="mb-4 font-bold text-[#D4AF37]">روابط سريعة</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/" className="text-gray-400 transition hover:text-[#D4AF37]">
                  الرئيسية
                </Link>
              </li>
              <li>
                <Link href="/#products" className="text-gray-400 transition hover:text-[#D4AF37]">
                  كل المنتجات
                </Link>
              </li>
              <li>
                <Link href="/admin" className="text-gray-400 transition hover:text-[#D4AF37]">
                  لوحة التحكم (Dashboard)
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="mb-4 font-bold text-[#D4AF37]">تواصل معنا</h4>
            <ul className="space-y-3 text-sm text-gray-400">
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-[#D4AF37]" />
                <span dir="ltr">+20 100 000 0000</span>
              </li>
              <li className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-[#D4AF37]" />
                <span>مصر - شحن لجميع المحافظات</span>
              </li>
              <li className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-[#D4AF37]" />
                <span>يومياً من 12 ظهراً حتى 12 منتصف الليل</span>
              </li>
            </ul>
            <a
              href={getGeneralWhatsAppLink()}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-green-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-green-500"
            >
              <MessageCircle className="h-4 w-4" />
              تواصل واتساب الآن
            </a>
          </div>
        </div>

        <div className="mt-12 border-t border-white/10 pt-6 text-center text-xs text-gray-500">
          © {year} MR CUE. جميع الحقوق محفوظة.
        </div>
      </div>
    </footer>
  );
}