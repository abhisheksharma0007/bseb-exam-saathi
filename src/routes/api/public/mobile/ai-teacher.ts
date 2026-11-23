import { createFileRoute } from "@tanstack/react-router";
import { handleTeacher } from "@/lib/ai/teacher.server";

// No site cookies or external checkout. handleTeacher verifies the bearer with Auth.
export const Route = createFileRoute("/api/public/mobile/ai-teacher")({
  server: { handlers: { POST: ({ request }) => handleTeacher(request, { mobile: true }) } },
});