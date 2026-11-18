import { createFileRoute } from "@tanstack/react-router";
import { handleTeacher } from "@/lib/ai/teacher.server";

export const Route = createFileRoute("/api/ai-teacher")({
  server: { handlers: { POST: ({ request }) => handleTeacher(request) } },
});
