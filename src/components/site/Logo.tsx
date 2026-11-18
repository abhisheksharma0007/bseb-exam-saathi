import { Link } from "@tanstack/react-router";
export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link to="/" className="flex min-w-0 items-center gap-2.5" aria-label="Bihar Board Exam Saathi home">
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-saffron font-display text-xl font-bold text-saffron-foreground">ब</span>
      <span className={`font-display text-base font-bold leading-tight ${light ? "text-navy-foreground" : "text-navy"}`}>
        <span className="block text-[11px] font-medium opacity-80">BIHAR BOARD</span><span className="block">Exam Saathi</span>
      </span>
    </Link>
  );
}
