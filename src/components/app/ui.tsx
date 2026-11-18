import type { ReactNode } from "react";
import { Inbox } from "lucide-react";
import { SOURCE_LABEL } from "@/lib/labels";

export function PageHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-2xl font-bold text-navy md:text-3xl">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function Empty({ title, hint }: { title: string; hint?: string }) {
  return (
    <div className="rounded-2xl border border-dashed bg-card p-8 text-center">
      <Inbox className="mx-auto h-8 w-8 text-muted-foreground" />
      <p className="mt-2 font-semibold">{title}</p>
      {hint && <p className="mt-1 text-sm text-muted-foreground">{hint}</p>}
    </div>
  );
}

export function ErrorBox({ error }: { error: unknown }) {
  return <div className="rounded-2xl border border-destructive/30 bg-card p-4 text-sm text-destructive">लोड नहीं हुआ: {(error as Error)?.message ?? "नेटवर्क समस्या"}</div>;
}

export function SourceBadge({ type, year, reference }: { type: string; year?: number | null; reference?: string | null }) {
  const s = SOURCE_LABEL[type] ?? SOURCE_LABEL.practice;
  return (
    <span title={reference ?? undefined} className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold ${s.tone}`}>
      {s.label}{year ? ` · ${year}` : ""}
    </span>
  );
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-2xl border bg-card p-5 shadow-card ${className}`}>{children}</div>;
}
