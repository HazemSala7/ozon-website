"use client";

import { useEffect, useState } from "react";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";
import { resolveImageUrl } from "@/lib/api";
import type { Slider } from "@/lib/types";

export default function HeroSlider({ slides }: { slides: Slider[] }) {
  const [idx, setIdx] = useState(0);
  const valid = slides.filter((s) => !!s.image);

  useEffect(() => {
    if (valid.length <= 1) return;
    const t = setInterval(() => setIdx((i) => (i + 1) % valid.length), 4500);
    return () => clearInterval(t);
  }, [valid.length]);

  if (valid.length === 0) return null;

  const go = (delta: number) =>
    setIdx((i) => (i + delta + valid.length) % valid.length);

  return (
    <div className="relative w-full h-48 sm:h-72 md:h-[420px] overflow-hidden rounded-2xl bg-gray-100 shadow-lg group animate-fade-in">
      {valid.map((s, i) => (
        <div
          key={s.id ?? i}
          className={`absolute inset-0 transition-opacity duration-1000 ease-out ${
            i === idx ? "opacity-100" : "opacity-0"
          }`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={resolveImageUrl(s.image)}
            alt=""
            className={`w-full h-full object-cover ${
              i === idx ? "animate-ken-burns" : ""
            }`}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-black/10 to-transparent" />
        </div>
      ))}

      {valid.length > 1 && (
        <>
          <button
            type="button"
            aria-label="Previous"
            onClick={() => go(-1)}
            className="absolute top-1/2 -translate-y-1/2 start-3 w-10 h-10 grid place-items-center rounded-full bg-white/85 text-[var(--brand-purple-800)] backdrop-blur shadow-md opacity-0 group-hover:opacity-100 transition hover:bg-white"
          >
            <FiChevronLeft size={22} />
          </button>
          <button
            type="button"
            aria-label="Next"
            onClick={() => go(1)}
            className="absolute top-1/2 -translate-y-1/2 end-3 w-10 h-10 grid place-items-center rounded-full bg-white/85 text-[var(--brand-purple-800)] backdrop-blur shadow-md opacity-0 group-hover:opacity-100 transition hover:bg-white"
          >
            <FiChevronRight size={22} />
          </button>

          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-1.5">
            {valid.map((_, i) => (
              <button
                key={i}
                onClick={() => setIdx(i)}
                aria-label={`Slide ${i + 1}`}
                className={`h-2 rounded-full transition-all duration-300 ${
                  i === idx
                    ? "w-8 bg-[var(--brand-yellow)] shadow"
                    : "w-2 bg-white/70 hover:bg-white"
                }`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

