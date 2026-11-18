// Keep recently opened screens usable without repeating every read on tab focus.
export const queryPolicy = {
  staleTime: 60_000,
  gcTime: 10 * 60_000,
  refetchOnWindowFocus: false,
  retry: 1,
} as const;