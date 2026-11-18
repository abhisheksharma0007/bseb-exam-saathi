import type { ReactNode } from "react";
import { Inbox } from "lucide-react";
import { SOURCE_LABEL } from "@/lib/labels";

export function PageHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) {
  return (
    <div className="app-page-header mb-5 flex flex-wrap items-center justify-between gap-3 pb-3">
      <div className="min-w-0">
        <h1 className="text-2xl font-bold text-navy md:text-3xl">{title}</h1>
        {subtitle && <p className="mt-1 max-w-2xl break-words text-sm text-muted-foreground">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function Empty({ title, hint }: { title: string; hint?: string }) {
  return (
    <div className="app-empty flex min-h-48 flex-col items-center justify-center px-5 py-8 text-center">
      <span className="grid h-12 w-12 place-items-center rounded-full bg-muted"><Inbox className="h-6 w-6 text-muted-foreground" /></span>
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
  return <div className={`app-card min-w-0 rounded-lg border bg-card p-4 sm:p-5 ${className}`}>{children}</div>;
}
