"use client";

import { Flame, MessageCircle } from "lucide-react";
import { getGeneralWhatsAppLink } from "../lib/store";

export interface OfferItem {
  id: string;
  title: string;
  badge: string;
  oldPrice: string;
  newPrice: string;
  image: string;
}

interface OffersMarqueeProps {
  offers: OfferItem[];
  accentColor?: string;
  surfaceColor?: string;
  currency?: string;
}

export default function OffersMarquee({
  offers,
  accentColor = "#D4AF37",
  surfaceColor = "#161616",
  currency = "ج.م",
}: OffersMarqueeProps) {
  if (!offers || offers.length === 0) return null;

  const repeatedOffers =
    offers.length < 4 ? [...offers, ...offers, ...offers] : offers;

  return (
    <section
      id="offers"
      className="relative overflow-hidden border-y bg-[#111111] py-10"
      style={{ borderColor: `${accentColor}40` }}
      dir="rtl"
    >
      <div className="mb-6 flex flex-col items-center justify-center gap-2 px-4 text-center">
        <span
          className="inline-flex items-center gap-1.5 rounded-full px-4 py-1 text-xs font-bold text-black"
          style={{ backgroundColor: accentColor }}
        >
          <Flame className="h-3.5 w-3.5" />
          عروض محدودة لفترة قصيرة
        </span>
        <h3 className="text-2xl font-extrabold md:text-3xl">
          أقوى <span style={{ color: accentColor }}>العروض والخصومات</span>
        </h3>
      </div>

      <div className="marquee-wrapper marquee-fade overflow-hidden" dir="ltr">
        <div className="marquee-track hover:[animation-play-state:paused]">
          {[0, 1].map((groupIndex) => (
            <div key={`offers-group-${groupIndex}`} className="flex shrink-0">
              {repeatedOffers.map((offer, idx) => {
                const whatsappHref = getGeneralWhatsAppLink(
                  `مرحباً، أريد حجز عرض: ${offer.title} بسعر ${offer.newPrice} ${currency}`
                );

                return (
                  <div
                    key={`g${groupIndex}-${offer.id}-${idx}`}
                    className="shrink-0 pr-5"
                  >
                    <div
                      dir="rtl"
                      className="group relative w-72 overflow-hidden rounded-2xl border transition duration-300 hover:-translate-y-1"
                      style={{
                        backgroundColor: surfaceColor,
                        borderColor: `${accentColor}4d`,
                        boxShadow: `0 0 25px ${accentColor}12`,
                      }}
                    >
                      <span
                        className="absolute top-3 right-3 z-10 rounded-full px-3 py-1 text-xs font-extrabold text-black shadow-lg"
                        style={{ backgroundColor: accentColor }}
                      >
                        {offer.badge}
                      </span>

                      <div className="flex h-44 items-center justify-center overflow-hidden bg-black">
                        {offer.image ? (
                          <img
                            src={offer.image}
                            alt={offer.title}
                            loading="lazy"
                            className="h-full w-full object-cover transition duration-500 group-hover:scale-110"
                          />
                        ) : (
                          <span
                            className="text-xs font-semibold opacity-60"
                            style={{ color: accentColor }}
                          >
                            عرض خاص
                          </span>
                        )}
                      </div>

                      <div className="p-4">
                        <h4 className="truncate text-base font-bold text-white">
                          {offer.title}
                        </h4>

                        <div className="mt-2 flex items-baseline gap-2">
                          <span
                            className="text-xl font-extrabold"
                            style={{ color: accentColor }}
                          >
                            {offer.newPrice} {currency}
                          </span>
                          <span className="text-xs text-gray-500 line-through">
                            {offer.oldPrice} {currency}
                          </span>
                        </div>

                        <a
                          href={whatsappHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-bold text-black transition hover:opacity-90"
                          style={{ backgroundColor: accentColor }}
                        >
                          <MessageCircle className="h-4 w-4" />
                          اطلب العرض الآن
                        </a>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}