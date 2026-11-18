import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, PageHeader } from "@/components/app/ui";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authenticated/admin/audit")({ head: () => ({ meta: [{"title": "एडमिन ऑडिट लॉग — Bihar Board Exam Saathi Admin"}, {"name": "description", "content": "एडमिन गतिविधियों का सुरक्षित रिकॉर्ड।"}, {"property": "og:title", "content": "एडमिन ऑडिट लॉग — Bihar Board Exam Saathi Admin"}, {"property": "og:description", "content": "एडमिन गतिविधियों का सुरक्षित रिकॉर्ड।"}, {"property": "og:type", "content": "website"}, {"name": "twitter:card", "content": "summary_large_image"}, {"name": "robots", "content": "noindex"}] }), component: Audit });

function Audit() {
  const [page, setPage] = useState(0);
  const q = useQuery({ queryKey: ["audit", page], queryFn: async () => { const { data, error } = await supabase.from("admin_audit_logs").select("*").order("created_at", { ascending: false }).range(page * 50, page * 50 + 49); if (error) throw error; return data; } });
  return (
    <div>
      <PageHeader title="ऑडिट लॉग" subtitle="सभी एडमिन कार्रवाइयाँ (केवल Super Admin देख सकते हैं)" />
      {q.error ? <p className="text-sm text-destructive">केवल Super Admin के लिए।</p> : (
        <Card className="overflow-x-auto p-0"><table className="w-full text-xs"><thead className="bg-muted text-left"><tr><th className="p-2">समय</th><th>कार्रवाई</th><th>इकाई</th><th>विवरण</th><th>एडमिन</th></tr></thead>
          <tbody>{q.data?.map((r) => <tr key={r.id} className="border-t"><td className="p-2 whitespace-nowrap">{new Date(r.created_at).toLocaleString("hi-IN")}</td><td>{r.action}</td><td>{r.entity}</td><td className="max-w-xs truncate">{r.details ? JSON.stringify(r.details) : ""}</td><td>{r.actor_id.slice(0, 8)}</td></tr>)}</tbody></table></Card>
      )}
      <div className="mt-3 flex gap-2"><Button size="sm" variant="outline" disabled={page === 0} onClick={() => setPage(page - 1)}>पिछला</Button><Button size="sm" variant="outline" disabled={(q.data?.length ?? 0) < 50} onClick={() => setPage(page + 1)}>अगला</Button></div>
    </div>
  );
}
