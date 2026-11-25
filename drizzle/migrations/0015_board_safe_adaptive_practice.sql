CREATE OR REPLACE FUNCTION public.adaptive_questions(_subject_ids uuid[], _chapter_id uuid DEFAULT NULL, _n int DEFAULT 10)
RETURNS TABLE(id uuid, reason text) LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
DECLARE acc numeric; target text; uid uuid := auth.uid(); allowed_ids uuid[];
BEGIN
 IF uid IS NULL THEN RAISE EXCEPTION 'not authenticated'; END IF;
 SELECT coalesce(array_agg(s.id), ARRAY[]::uuid[]) INTO allowed_ids
 FROM public.subjects s JOIN public.profiles pr ON pr.id=uid
 WHERE s.id=ANY(coalesce(_subject_ids,ARRAY[]::uuid[])) AND s.is_active
 AND s.board_code=pr.board_code AND s.class_level=pr.class_level
 AND (pr.class_level=10 OR s.stream IS NOT DISTINCT FROM pr.stream);
 SELECT avg(CASE WHEN x.is_correct THEN 1 ELSE 0 END) INTO acc FROM (
 SELECT pa.is_correct FROM public.practice_answers pa JOIN public.questions q ON q.id=pa.question_id
 JOIN public.subjects s ON s.id=q.subject_id JOIN public.profiles pr ON pr.id=uid
 WHERE pa.user_id=uid AND s.board_code=pr.board_code AND s.class_level=pr.class_level
 AND (pr.class_level=10 OR s.stream IS NOT DISTINCT FROM pr.stream)
 ORDER BY pa.created_at DESC LIMIT 10) x;
 target := CASE WHEN acc IS NULL THEN 'easy' WHEN acc>=0.8 THEN 'hard' WHEN acc>=0.5 THEN 'medium' ELSE 'easy' END;
 RETURN QUERY WITH weak AS (SELECT m.chapter_id FROM public.chapter_mastery(uid) m WHERE m.mastery IS NOT NULL AND m.mastery<60),
 pool AS (SELECT q.id,q.difficulty,q.chapter_id,
 EXISTS(SELECT 1 FROM public.mistakes mi WHERE mi.user_id=uid AND mi.question_id=q.id AND NOT mi.resolved) AS wrong,
 EXISTS(SELECT 1 FROM public.practice_answers pa WHERE pa.user_id=uid AND pa.question_id=q.id) AS seen
 FROM public.questions q WHERE q.status='published' AND q.deleted_at IS NULL AND q.qtype='mcq'
 AND q.subject_id=ANY(allowed_ids) AND (_chapter_id IS NULL OR q.chapter_id=_chapter_id))
 SELECT p.id,CASE WHEN p.wrong THEN 'पहले गलत हुआ' WHEN p.chapter_id IN (SELECT w.chapter_id FROM weak w) THEN 'कमज़ोर अध्याय' WHEN NOT p.seen THEN 'नया प्रश्न' ELSE 'दोहराव' END
 FROM pool p ORDER BY (CASE WHEN p.wrong THEN 3 ELSE 0 END)+(CASE WHEN p.chapter_id IN (SELECT w.chapter_id FROM weak w) THEN 2 ELSE 0 END)+(CASE WHEN p.difficulty=target THEN 2 ELSE 0 END)+(CASE WHEN NOT p.seen THEN 1 ELSE 0 END)+random() DESC
 LIMIT greatest(1,least(coalesce(_n,10),30));
END $$;
REVOKE EXECUTE ON FUNCTION public.adaptive_questions(uuid[],uuid,int) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.adaptive_questions(uuid[],uuid,int) TO authenticated,service_role;