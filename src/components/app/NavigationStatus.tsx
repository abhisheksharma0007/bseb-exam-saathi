import { useRouterState } from "@tanstack/react-router";
import { LoaderCircle } from "lucide-react";

export function NavigationStatus() {
  const pending = useRouterState({ select: (state) => state.isLoading });
  if (!pending) return null;
  return <div role="status" aria-live="polite" className="navigation-status"><LoaderCircle className="h-4 w-4 animate-spin" /><span>पेज खुल रहा है…</span></div>;
}