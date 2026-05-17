"use client";
import { FaWhatsapp } from "react-icons/fa";

const PHONE = "972598981345"; // +972 59-898-1345

export default function WhatsAppFab() {
  const href = `https://wa.me/${PHONE}`;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="WhatsApp"
      title="WhatsApp"
      className="wa-fab fixed bottom-24 md:bottom-5 end-5 z-[55] group"
    >
      {/* pulse rings */}
      <span className="wa-pulse" />
      <span className="wa-pulse wa-pulse-2" />

      <span className="relative grid place-items-center w-14 h-14 rounded-full bg-gradient-to-br from-[#25D366] to-[#128C7E] text-white shadow-xl shadow-emerald-500/30 transition-transform duration-300 group-hover:scale-110 group-active:scale-95">
        <FaWhatsapp size={30} className="wa-icon drop-shadow" />
      </span>

      {/* tooltip */}
      <span className="hidden sm:block absolute bottom-1/2 translate-y-1/2 end-[68px] whitespace-nowrap bg-gray-900 text-white text-xs font-semibold px-3 py-1.5 rounded-lg shadow-lg opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition pointer-events-none">
        WhatsApp: +972 59-898-1345
      </span>

      <style jsx>{`
        .wa-fab {
          animation: wa-float 3s ease-in-out infinite;
        }
        .wa-pulse {
          position: absolute;
          inset: 0;
          border-radius: 9999px;
          background: rgba(37, 211, 102, 0.55);
          animation: wa-ping 2s cubic-bezier(0, 0, 0.2, 1) infinite;
        }
        .wa-pulse-2 {
          animation-delay: 1s;
        }
        .wa-icon {
          animation: wa-wiggle 2.6s ease-in-out infinite;
          transform-origin: 50% 60%;
        }
        @keyframes wa-ping {
          0% {
            transform: scale(1);
            opacity: 0.65;
          }
          80%,
          100% {
            transform: scale(1.9);
            opacity: 0;
          }
        }
        @keyframes wa-float {
          0%,
          100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-6px);
          }
        }
        @keyframes wa-wiggle {
          0%,
          70%,
          100% {
            transform: rotate(0deg);
          }
          78% {
            transform: rotate(-14deg);
          }
          86% {
            transform: rotate(12deg);
          }
          94% {
            transform: rotate(-6deg);
          }
        }
      `}</style>
    </a>
  );
}
