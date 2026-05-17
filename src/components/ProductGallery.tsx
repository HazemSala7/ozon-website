"use client";
import { useState } from "react";

export default function ProductGallery({
  images,
  alt,
  noImageLabel,
}: {
  images: string[];
  alt: string;
  noImageLabel: string;
}) {
  const [active, setActive] = useState(0);
  if (!images.length) {
    return (
      <div className="aspect-square bg-gray-50 rounded-xl border border-gray-200 flex items-center justify-center text-gray-300 text-sm">
        {noImageLabel}
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-3">
      <div className="aspect-square bg-white rounded-xl border border-gray-200 overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={images[active]}
          alt={alt}
          className="w-full h-full object-contain"
        />
      </div>
      {images.length > 1 && (
        <div className="flex gap-2 overflow-x-auto no-scrollbar">
          {images.map((src, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setActive(i)}
              className={`w-20 h-20 shrink-0 rounded-lg border-2 overflow-hidden bg-white ${
                i === active
                  ? "border-[var(--brand-purple-700)]"
                  : "border-gray-200 hover:border-gray-300"
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt={`${alt} ${i + 1}`} className="w-full h-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
