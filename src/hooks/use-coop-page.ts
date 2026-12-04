"use client";

import { usePathname } from "next/navigation";
import { useQuery } from "@tanstack/react-query";

import { authService } from "@/services/auth.service";

/**
 * On a co-op's own login page (/c/<code>), that co-op; anywhere else, null. Shares its cache
 * with CoopLogin, so the co-op is fetched only once.
 */
export function useCoopPage() {
  const pathname = usePathname();
  const match = pathname?.match(/^\/c\/([^/]+)/);
  const code = match ? decodeURIComponent(match[1]) : null;
  const { data } = useQuery({
    queryKey: ["coop-identity", code],
    queryFn: () => authService.findCooperative(code as string),
    enabled: Boolean(code),
    retry: false,
  });
  return code ? (data ?? null) : null;
}
