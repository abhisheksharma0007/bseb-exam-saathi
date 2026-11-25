import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Clock, FileText } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { Card, Empty, ErrorBox, PageHeader } from "@/components/app/ui";
import { Skeleton } from "@/components/ui/skeleton";

export const Route = createFileRoute("/_authenticated/mock-tests/")({
  head: () => ({ meta: [{"title": "मॉक टेस्ट — Bihar Board Exam Saathi"}, {"name": "description", "content": "फुल, विषय, अध्याय और मॉडल पेपर टेस्ट"}, {"property": "og:title", "content": "मॉक टेस्ट — Bihar Board Exam Saathi"}, {"property": "og:description", "content": "फुल, विषय, अध्याय और मॉडल पेपर टेस्ट"}, {"property": "og:type", "content": "website"}, {"name": "twitter:card", "content": "summary_large_image"}] }),
  component: MockTests,
});

const TYPE: Record<string, string> = { full: "फुल टेस्ट", subject: "विषय टेस्ट", chapter: "अध्याय टेस्ट", model: "मॉडल पेपर", pyq: "PYQ पेपर", custom: "कस्टम" };

function MockTests() {
  const { profile, user } = useAuth();
  const tests = useQuery({
    queryKey: ["tests", profile?.board_code, profile?.class_level, profile?.stream],
    enabled: !!profile?.class_level,
    queryFn: async () => {
      if (!profile?.class_level) return [];
      let q = supabase.from("tests").select("*, subjects(name_hi), test_questions(count)").eq("board_code", profile.board_code).eq("class_level", profile.class_level).eq("status", "published").order("created_at", { ascending: false });
      if (profile.class_level === 12) q = q.or(`stream.is.null,stream.eq.${profile.stream}`);
      const { data, error } = await q; if (error) throw error; return data;
    },
  });
  const attempts = useQuery({ queryKey: ["my-attempts", user?.id], queryFn: async () => (await supabase.from("test_attempts").select("id,test_id,score,total,submitted_at,tests(title)").eq("user_id", user!.id).not("submitted_at", "is", null).order("submitted_at", { ascending: false }).limit(10)).data ?? [] });
  return (
    <div className="space-y-6">
      <PageHeader title="मॉक टेस्ट" subtitle={`${profile?.board_code ?? "BSEB"} · आपकी कक्षा के मॉक टेस्ट`} />
      {tests.isPending ? <Skeleton className="h-32" /> : tests.error ? <ErrorBox error={tests.error} /> : tests.data!.length === 0 ? <Empty title="अभी कोई टेस्ट नहीं" hint="इस बोर्ड और कक्षा के सत्यापित टेस्ट अभी प्रकाशित नहीं हैं।" /> : (
        <div className="grid gap-3 md:grid-cols-2">
          {tests.data!.map((t) => (
            <Link key={t.id} to="/mock-tests/$id" params={{ id: t.id }} className="rounded-2xl border bg-card p-4 shadow-card hover:shadow-lift">
              <div className="flex items-center gap-2 text-xs"><span className="rounded-full bg-primary-soft px-2 py-0.5 font-semibold text-primary">{TYPE[t.test_type]}</span>{t.is_demo && <span className="rounded-full bg-muted px-2 py-0.5">डेमो</span>}</div>
              <p className="mt-2 font-bold">{t.title}</p>
              <p className="mt-1 flex gap-3 text-xs text-muted-foreground"><span className="flex items-center gap-1"><Clock className="h-3 w-3" />{t.duration_minutes} मिनट</span><span className="flex items-center gap-1"><FileText className="h-3 w-3" />{(t.test_questions as unknown as { count: number }[])?.[0]?.count ?? 0} प्रश्न</span>{t.negative_marks > 0 && <span>−{t.negative_marks} नेगेटिव</span>}</p>
            </Link>
          ))}
        </div>
      )}
      <Card>
        <h2 className="font-bold">मेरे टेस्ट इतिहास</h2>
        <div className="mt-2 divide-y text-sm">{(attempts.data ?? []).length === 0 ? <p className="py-2 text-muted-foreground">अभी कोई टेस्ट नहीं दिया।</p> : attempts.data!.map((a) => (
          <Link key={a.id} to="/results/$id" params={{ id: a.id }} className="flex justify-between py-2"><span>{(a.tests as { title: string } | null)?.title}</span><span className="font-semibold">{a.score}/{a.total}</span></Link>
        ))}</div>
      </Card>
    </div>
  );
}
