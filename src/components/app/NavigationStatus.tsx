import { useRouterState } from "@tanstack/react-router";

/** Slim top progress bar; appears only if a navigation takes longer than ~250ms. */
export function NavigationStatus() {
  const pending = useRouterState({ select: (state) => state.isLoading });
  if (!pending) return null;
  return <div role="progressbar" aria-label="लोड हो रहा है" className="navigation-status" />;
}
