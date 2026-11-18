import { Link } from "@tanstack/react-router";
export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link to="/" className="flex items-center gap-2" aria-label="Bihar Board Exam Saathi home">
      <span className="grid h-9 w-9 place-items-center rounded-xl bg-saffron-gradient font-display text-lg font-extrabold text-saffron-foreground shadow-card">ब</span>
      <span className={`font-display text-lg font-bold leading-none ${light ? "text-navy-foreground" : "text-navy"}`}>
        Bihar Board <span className="text-saffron">Exam Saathi</span>
      </span>
    </Link>
  );
}
