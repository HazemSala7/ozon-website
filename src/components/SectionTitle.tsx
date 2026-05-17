import Link from "next/link";
import { FiArrowRight } from "react-icons/fi";

export default function SectionTitle({
  title,
  href,
  seeAllLabel,
}: {
  title: string;
  href?: string;
  seeAllLabel?: string;
}) {
  return (
    <div className="flex items-center justify-between mb-5 mt-10 animate-fade-up">
      <h2 className="section-accent text-xl md:text-2xl font-extrabold text-[var(--brand-purple-900)] tracking-tight">
        {title}
      </h2>
      {href && (
        <Link
          href={href}
          className="group inline-flex items-center gap-1.5 text-sm font-bold text-[var(--brand-purple-700)] hover:text-[var(--brand-purple-900)] transition"
        >
          <span>{seeAllLabel ?? "See all"}</span>
          <FiArrowRight
            className="transition-transform group-hover:translate-x-1 rtl:group-hover:-translate-x-1 rtl:rotate-180"
            size={16}
          />
        </Link>
      )}
    </div>
  );
}

