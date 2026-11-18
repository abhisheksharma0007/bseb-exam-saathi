import { QueryClient, QueryObserver } from "@tanstack/react-query";
import { describe, expect, it, vi } from "vitest";
import { queryPolicy } from "@/lib/query-policy";

describe("Screen read caching", () => {
  it("reuses fresh data on screen revisit and reads again after invalidation", async () => {
    const client = new QueryClient({ defaultOptions: { queries: queryPolicy } });
    const read = vi.fn().mockResolvedValue(["chapter-1"]);
    const options = { queryKey: ["chapters", "subject-1"], queryFn: read };
    await client.fetchQuery(options);
    const observer = new QueryObserver(client, options);
    const stop = observer.subscribe(() => {});
    expect(read).toHaveBeenCalledTimes(1);
    await client.invalidateQueries({ queryKey: options.queryKey });
    expect(read).toHaveBeenCalledTimes(2);
    stop(); client.clear();
  });
});