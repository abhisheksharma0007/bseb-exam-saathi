import { act, render, waitFor, cleanup } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AuthProvider, useAuth } from "@/lib/auth";

const mock = vi.hoisted(() => ({ callback: undefined as undefined | ((event: string, session: unknown) => void), from: vi.fn(), getSession: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: {
  from: mock.from,
  auth: { getSession: mock.getSession, onAuthStateChange: (cb: typeof mock.callback) => { mock.callback = cb; return { data: { subscription: { unsubscribe: vi.fn() } } }; } },
} }));
const session = { user: { id: "student-a" } };
function Student() { const state = useAuth(); return <span>{state.loading ? "loading" : state.profile?.full_name ?? "signed-out"}</span>; }
describe("Auth profile read deduplication", () => {
  beforeEach(() => {
    mock.from.mockReset(); mock.getSession.mockReset();
    mock.getSession.mockResolvedValue({ data: { session } });
    mock.from.mockImplementation((table: string) => {
      const data = table === "profiles" ? { full_name: "Student A" } : [{ role: "student" }];
      const result = Promise.resolve({ data, error: null });
      return { select: () => ({ eq: () => table === "profiles" ? { maybeSingle: () => result } : result }) };
    });
  });
  afterEach(cleanup);
  it("does not reload profile or roles when the same session is refreshed", async () => {
    const screen = render(<AuthProvider><Student /></AuthProvider>);
    await waitFor(() => expect(screen.getByText("Student A")).toBeInTheDocument());
    await act(async () => { mock.callback?.("SIGNED_IN", session); mock.callback?.("TOKEN_REFRESHED", session); await new Promise(resolve => setTimeout(resolve, 10)); });
    expect(mock.from.mock.calls.map(([table]) => table)).toEqual(["profiles", "user_roles"]);
  });
  it("discards a delayed profile response after signing out", async () => {
    let finish: ((value: unknown) => void) | undefined;
    const delayed = new Promise(resolve => { finish = resolve; });
    mock.from.mockImplementation((table: string) => ({ select: () => ({ eq: () => table === "profiles" ? { maybeSingle: () => delayed } : Promise.resolve({ data: [], error: null }) }) }));
    const screen = render(<AuthProvider><Student /></AuthProvider>);
    await waitFor(() => expect(mock.from).toHaveBeenCalledTimes(2));
    await act(async () => { mock.callback?.("SIGNED_OUT", null); await new Promise(resolve => setTimeout(resolve, 10)); });
    await act(async () => { finish?.({ data: { full_name: "Student A" }, error: null }); });
    expect(screen.getByText("signed-out")).toBeInTheDocument();
  });
});