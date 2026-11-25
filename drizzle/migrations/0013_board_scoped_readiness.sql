CREATE OR REPLACE FUNCTION public.chapter_mastery(_uid uuid DEFAULT NULL::uuid)
RETURNS TABLE(chapter_id uuid,subject_id uuid,answered integer,correct integer,mastery integer)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
WITH u AS (SELECT coalesce(_uid,auth.uid()) id),
r AS (SELECT pa.chapter_id,pa.subject_id,pa.is_correct,row_number() OVER (PARTITION BY pa.chapter_id ORDER BY pa.created_at DESC) rn
FROM public.practice_answers pa JOIN public.subjects s ON s.id=pa.subject_id JOIN public.profiles p ON p.id=pa.user_id, u
WHERE pa.user_id=u.id AND pa.chapter_id IS NOT NULL AND (u.id=auth.uid() OR public.is_staff(auth.uid())) AND s.board_code=p.board_code AND s.class_level=p.class_level AND (s.stream IS NULL OR s.stream=p.stream))
SELECT chapter_id,max(subject_id::text)::uuid,count(*)::int,count(*) FILTER (WHERE is_correct)::int,
CASE WHEN count(*)<5 THEN NULL ELSE round(100.0*sum(CASE WHEN is_correct THEN 1.0/rn^0.3 ELSE 0 END)/sum(1.0/rn^0.3))::int END
FROM r WHERE rn<=30 GROUP BY chapter_id $$;
DO $$ DECLARE def text; BEGIN
SELECT pg_get_functiondef('public.readiness(uuid)'::regprocedure) INTO def;
def:=replace(def,'s.class_level=p.class_level and','s.board_code=p.board_code and s.class_level=p.class_level and');
def:=replace(def,'from public.practice_answers pa where pa.user_id=uid','from public.practice_answers pa join public.subjects s on s.id=pa.subject_id where s.board_code=p.board_code and s.class_level=p.class_level and (s.stream is null or s.stream=p.stream) and pa.user_id=uid');
def:=replace(def,'where ta.user_id=uid and ta.submitted_at','where t.board_code=p.board_code and t.class_level=p.class_level and (t.stream is null or t.stream=p.stream) and ta.user_id=uid and ta.submitted_at');
def:=replace(def,'from public.revision_items ri where ri.user_id=uid','from public.revision_items ri join public.questions q on q.id=ri.question_id join public.subjects s on s.id=q.subject_id where s.board_code=p.board_code and s.class_level=p.class_level and (s.stream is null or s.stream=p.stream) and ri.user_id=uid');
EXECUTE def;
END $$;