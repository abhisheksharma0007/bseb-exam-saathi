import { Link } from "@tanstack/react-router";
import logo from "@/assets/exam-saathi-logo.png";

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link to="/" className={`brand-logo ${light ? "brand-logo-light" : ""}`} aria-label="बिहार बोर्ड Exam Saathi — होम">
      <span className="brand-logo-symbol">
        <img src={logo} alt="" width={192} height={192} className="h-full w-full object-contain" />
      </span>
      <span className="brand-logo-name">
        <span className="brand-logo-board">बिहार बोर्ड</span>
        <span className="brand-logo-title">Exam <span className="brand-logo-companion">Saathi</span></span>
      </span>
    </Link>
  );
}
