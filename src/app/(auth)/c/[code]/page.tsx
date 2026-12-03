import type { Metadata } from "next";
import { CoopLogin } from "@/components/features/auth/coop-login";

export const metadata: Metadata = {
  title: "Sign in | T-Cooperative",
  description: "Sign in to your co-operative.",
};

export default async function CoopLoginPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  return <CoopLogin code={decodeURIComponent(code)} />;
}
