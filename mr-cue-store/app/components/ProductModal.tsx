"use client";

import { useEffect, useRef, useState } from "react";
import {
  X,
  Plus,
  Minus,
  ShoppingCart,
  MessageCircle,
  ShieldCheck,
  Truck,
  Check,
} from "lucide-react";
import { type Product, getWhatsAppLink } from "../lib/store";

interface ProductModalProps {
  product: Product | null;
  currency: string;
  accentColor: string;
  surfaceColor: string;
  onClose: () => void;
  onAddToCart: (product: Product, quantity: number) => void;
}

export default function ProductModal({
  product,
  currency,
  accentColor,
  surfaceColor,
  onClose,
  onAddToCart,
}: ProductModalProps) {
  const [quantity, setQuantity] = useState<number>(1);
  const [addedFeedback, setAddedFeedback] = useState<boolean>(false);
  const feedbackTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setQuantity(1);
    setAddedFeedback(false);
    if (feedbackTimerRef.current) {
      clearTimeout(feedbackTimerRef.current);
    }
  }, [product?.id]);

  useEffect(() => {
    return () => {
      if (feedbackTimerRef.current) {
        clearTimeout(feedbackTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!product) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [product, onClose]);

  if (!product) return null;

  const imgSrc = product.image_url || product.image || "";
  const descriptionText =
    product.description?.trim() ||
    "منتج بلياردو احترافي مختار بعناية لضمان أعلى ثبات ودقة في اللعب. يمكنك طلب معاينة الصور الإضافية أو استشارة فريقنا لاختيار المقاس والوزن الأنسب لك عبر واتساب.";

  const handleAdd = () => {
    onAddToCart(product, quantity);
    setAddedFeedback(true);
    if (feedbackTimerRef.current) {
      clearTimeout(feedbackTimerRef.current);
    }
    feedbackTimerRef.current = setTimeout(() => setAddedFeedback(false), 1400);
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      dir="rtl"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={product.name}
    >
      <div
        className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl border shadow-2xl"
        style={{
          backgroundColor: surfaceColor,
          borderColor: `${accentColor}4d`,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="إغلاق"
          className="absolute top-4 left-4 z-10 flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-black/70 text-gray-200 transition hover:bg-black hover:text-white"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2">
          {/* Image */}
          <div className="flex min-h-[280px] items-center justify-center bg-black md:min-h-[420px]">
            {imgSrc ? (
              <img
                src={imgSrc}
                alt={product.name}
                className="h-full max-h-[460px] w-full object-cover"
              />
            ) : (
              <span className="text-sm text-gray-500">لا توجد صورة متاحة</span>
            )}
          </div>

          {/* Details */}
          <div className="flex flex-col justify-between p-6">
            <div>
              <span
                className="inline-block rounded-full px-3 py-1 text-xs font-bold"
                style={{
                  backgroundColor: `${accentColor}1f`,
                  color: accentColor,
                }}
              >
                {product.category}
              </span>

              <h3 className="mt-3 text-2xl font-extrabold text-white">
                {product.name}
              </h3>

              <p
                className="mt-3 text-2xl font-black"
                style={{ color: accentColor }}
              >
                {product.price} {currency}
              </p>

              <p className="mt-4 text-sm leading-relaxed text-gray-300">
                {descriptionText}
              </p>

              <div className="mt-5 space-y-2 rounded-2xl border border-white/10 bg-black/30 p-3.5 text-xs text-gray-300">
                <div className="flex items-center gap-2">
                  <ShieldCheck
                    className="h-4 w-4 shrink-0"
                    style={{ color: accentColor }}
                  />
                  <span>فحص ومعاينة كاملة للمنتج قبل الاستلام</span>
                </div>
                <div className="flex items-center gap-2">
                  <Truck
                    className="h-4 w-4 shrink-0"
                    style={{ color: accentColor }}
                  />
                  <span>شحن سريع ومؤمّن لجميع محافظات مصر</span>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="mt-6 space-y-3 border-t border-white/10 pt-5">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-300">
                  الكمية:
                </span>
                <div className="flex items-center gap-3 rounded-xl border border-white/15 bg-black/40 px-2 py-1">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-300 transition hover:bg-white/10 hover:text-white"
                    aria-label="تقليل الكمية"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="min-w-[24px] text-center text-sm font-bold text-white">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => q + 1)}
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-300 transition hover:bg-white/10 hover:text-white"
                    aria-label="زيادة الكمية"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={handleAdd}
                className="flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-extrabold text-black transition hover:opacity-90"
                style={{ backgroundColor: accentColor }}
              >
                {addedFeedback ? (
                  <>
                    <Check className="h-4 w-4" />
                    تمت الإضافة للسلة
                  </>
                ) : (
                  <>
                    <ShoppingCart className="h-4 w-4" />
                    أضف إلى سلة الطلبات
                  </>
                )}
              </button>

              <a
                href={getWhatsAppLink(product, quantity)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-green-600 py-3 text-sm font-bold text-white transition hover:bg-green-500"
              >
                <MessageCircle className="h-4 w-4" />
                اطلب هذا المنتج مباشرة عبر واتساب
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}