import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export const resourcesQuery = (board: string, classLevel: number | null) => queryOptions({
  queryKey: ["academic-resources", board, classLevel],
  enabled: classLevel !== null,
  queryFn: async () => {
    if (classLevel === null) return [];
    const { data, error } = await supabase.from("academic_resources").select("*").eq("board_code", board).eq("class_level", classLevel).eq("status", "published").order("subject_name").order("session_label", { ascending: false }).order("kind");
    if (error) throw error;
    return data;
  },
});