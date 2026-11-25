import { useQuery } from "@tanstack/react-query";
import { boardsQuery } from "@/lib/academics";

export function BoardSelect({ value, onChange, all = false }: { value: string; onChange: (value: string) => void; all?: boolean }) {
  const boards = useQuery(boardsQuery);
  return <select aria-label="बोर्ड" className="h-10 max-w-full rounded-md border bg-card px-3 text-sm" value={value} disabled={boards.isPending} onChange={(e) => onChange(e.target.value)}>
    {all && <option value="">सभी बोर्ड</option>}
    {boards.data?.map((b) => <option key={b.code} value={b.code}>{b.code} · {b.name_hi}</option>)}
  </select>;
}