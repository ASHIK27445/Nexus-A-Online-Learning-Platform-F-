import { WRAP } from "./PostCollectionConfig";

export function PageHeading({ eyebrow, title, description, children, compact = false }) {
  return (
    <div className="relative overflow-hidden bg-[#6D28D9] text-white">
      <div className={`${WRAP} py-9 sm:py-11`}>
        <p className="m-0 text-xs font-semibold uppercase tracking-[.16em] text-[#d9ff70]">{eyebrow}</p>
        <h1 className={`mt-2 mb-0 leading-tight font-bold tracking-[-.025em] ${compact ? "text-[clamp(20px,2.4vw,28px)]" : "text-[clamp(25px,3vw,36px)]"}`}>{title}</h1>
        <p className="mt-3 mb-0 max-w-[76ch] text-sm leading-6 text-white/85">{description}</p>
        {children && <div className="mt-5">{children}</div>}
      </div>
    </div>
  );
}

export function ErrorNotice({ children }) {
  if (!children) return null;
  return <p role="alert" className="mt-4 mb-0 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{children}</p>;
}
