"use client";

import { useEffect, useState } from "react";
import { X, Plus, Minus, Trash2, ShoppingBag, MessageCircle } from "lucide-react";
import {
  type Product,
  getGeneralWhatsAppLink,
  parsePrice,
} from "../lib/store";

export interface CartItem {
  product: Product;
  quantity: number;
}

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  storeName: string;
  currency: string;
  accentColor: string;
  surfaceColor: string;
  onClose: () => void;
  onUpdateQty: (productId: Product["id"], delta: number) => void;
  onRemoveItem: (productId: Product["id"]) => void;
  onClearCart: () => void;
}

export default function CartDrawer({
  isOpen,
  items,
  storeName,
  currency,
  accentColor,
  surfaceColor,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
}: CartDrawerProps) {
  const [customerName, setCustomerName] = useState("");
  const [customerCity, setCustomerCity] = useState("");

  useEffect(() => {
    if (!isOpen) return;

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
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const totalCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = items.reduce(
    (sum, item) => sum + parsePrice(item.product.price) * item.quantity,
    0
  );

  const generateWhatsAppHref = () => {
    const lines = [
      `مرحباً ${storeName}، أريد إتمام الطلب التالي:`,
      "",
      ...items.map((item, idx) => {
        const unitPrice = parsePrice(item.product.price);
        const subtotal = unitPrice * item.quantity;
        return `${idx + 1}. ${item.product.name} (${item.product.category}) — الكمية: ${item.quantity} — السعر: ${subtotal.toLocaleString("en-US")} ${currency}`;
      }),
      "",
      `إجمالي القطع: ${totalCount}`,
      `الإجمالي التقديري: ${totalPrice.toLocaleString("en-US")} ${currency}`,
    ];

    if (customerName.trim()) {
      lines.push(`الاسم: ${customerName.trim()}`);
    }
    if (customerCity.trim()) {
      lines.push(`المحافظة / العنوان: ${customerCity.trim()}`);
    }

    return getGeneralWhatsAppLink(lines.join("\n"));
  };

  return (
    <div
      className="fixed inset-0 z-[110] flex justify-end bg-black/75 backdrop-blur-sm"
      dir="rtl"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="سلة الطلبات"
    >
      <div
        className="flex h-full w-full max-w-md flex-col border-r shadow-2xl"
        style={{
          backgroundColor: "#0f0f0f",
          borderColor: `${accentColor}40`,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between border-b px-5 py-4"
          style={{ borderColor: `${accentColor}33` }}
        >
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5" style={{ color: accentColor }} />
            <h3 className="text-lg font-extrabold text-white">
              سلة الطلبات ({totalCount})
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق السلة"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 text-gray-300 transition hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div
                className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border"
                style={{
                  backgroundColor: `${accentColor}12`,
                  borderColor: `${accentColor}40`,
                }}
              >
                <ShoppingBag
                  className="h-8 w-8"
                  style={{ color: accentColor }}
                />
              </div>
              <p className="text-base font-bold text-white">
                السلة فارغة حالياً
              </p>
              <p className="mt-1 text-sm text-gray-400">
                أضف العصي أو الإكسسوارات التي تحتاجها وأرسل طلبك دفعة واحدة عبر
                واتساب.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {items.map(({ product, quantity }) => {
                const imgSrc = product.image_url || product.image || "";
                const lineTotal = parsePrice(product.price) * quantity;

                return (
                  <div
                    key={product.id}
                    className="flex gap-3 rounded-2xl border border-white/10 p-3"
                    style={{ backgroundColor: surfaceColor }}
                  >
                    <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-black">
                      {imgSrc ? (
                        <img
                          src={imgSrc}
                          alt={product.name}
                          className="h-full w-full object-cover"
                        />
                      ) : null}
                    </div>

                    <div className="flex min-w-0 flex-1 flex-col justify-between">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h4 className="truncate text-sm font-bold text-white">
                            {product.name}
                          </h4>
                          <p className="text-xs text-gray-400">
                            {product.category}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(product.id)}
                          aria-label="حذف المنتج"
                          className="text-gray-500 transition hover:text-red-400"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="mt-2 flex items-center justify-between">
                        <span
                          className="text-sm font-extrabold"
                          style={{ color: accentColor }}
                        >
                          {lineTotal.toLocaleString("en-US")} {currency}
                        </span>

                        <div className="flex items-center gap-2 rounded-lg border border-white/10 bg-black/50 px-1.5 py-0.5">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(product.id, -1)}
                            className="flex h-6 w-6 items-center justify-center rounded text-gray-300 hover:bg-white/10 hover:text-white"
                            aria-label="تقليل"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="min-w-[18px] text-center text-xs font-bold text-white">
                            {quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(product.id, 1)}
                            className="flex h-6 w-6 items-center justify-center rounded text-gray-300 hover:bg-white/10 hover:text-white"
                            aria-label="زيادة"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}

              <button
                type="button"
                onClick={onClearCart}
                className="w-full pt-1 text-center text-xs text-gray-500 transition hover:text-red-400"
              >
                إفراغ السلة بالكامل
              </button>
            </div>
          )}
        </div>

        {/* Footer / Checkout */}
        {items.length > 0 && (
          <div
            className="space-y-3 border-t p-5"
            style={{
              backgroundColor: "#121212",
              borderColor: `${accentColor}33`,
            }}
          >
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="اسمك (اختياري)"
                className="rounded-xl border border-white/15 bg-black/50 px-3 py-2 text-xs text-white placeholder-gray-500 outline-none focus:border-white/40"
              />
              <input
                type="text"
                value={customerCity}
                onChange={(e) => setCustomerCity(e.target.value)}
                placeholder="المحافظة (اختياري)"
                className="rounded-xl border border-white/15 bg-black/50 px-3 py-2 text-xs text-white placeholder-gray-500 outline-none focus:border-white/40"
              />
            </div>

            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-400">الإجمالي التقديري:</span>
              <span
                className="text-xl font-black"
                style={{ color: accentColor }}
              >
                {totalPrice.toLocaleString("en-US")} {currency}
              </span>
            </div>

            <a
              href={generateWhatsAppHref()}
              target="_blank"
              rel="noopener noreferrer"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-green-600 py-3 text-sm font-extrabold text-white transition hover:bg-green-500"
            >
              <MessageCircle className="h-4 w-4" />
              إتمام الطلب عبر واتساب
            </a>
          </div>
        )}
      </div>
    </div>
  );
}