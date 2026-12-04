"use client";

import { useEffect } from "react";
import Link from "next/link";
import { rememberCoopLoginPage } from "@/lib/login-page";
import { useQuery } from "@tanstack/react-query";
import { Building2 } from "lucide-react";

import { LoginForm } from "@/components/features/auth/login-form";
import { useBrandColor } from "@/hooks/use-brand-color";
import { authService } from "@/services/auth.service";

/** A co-op's own login page, in its name, logo and colour. Only its own people can log in here. */
export function CoopLogin({ code }: { code: string }) {
  const {
    data: coop,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["coop-identity", code],
    queryFn: () => authService.findCooperative(code),
    retry: false,
  });
  useBrandColor(coop?.brandColor);
  // Logging out later brings this person back here, not to the main login page.
  const linkCode = coop ? coop.shortCode || coop.id : null;
  useEffect(() => {
    if (linkCode) rememberCoopLoginPage(linkCode);
  }, [linkCode]);

  if (isLoading) {
    return <div className="h-96 animate-pulse rounded-2xl bg-muted" />;
  }
  if (!coop) {
    return (
      <div className="space-y-4 text-center">
        <Building2
          className="mx-auto size-8 text-muted-foreground"
          aria-hidden="true"
        />
        <p className="text-sm text-muted-foreground">
          {error?.message ?? "We couldn't find that co-operative."}
        </p>
        <Link
          href="/login"
          className="text-sm font-medium text-primary hover:underline"
        >
          Go to the main login page
        </Link>
      </div>
    );
  }
  return (
    <div className="space-y-8">
      <div className="space-y-3 text-center">
        {coop.logoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element -- arbitrary Cloudinary URL
          <img
            src={coop.logoUrl}
            alt=""
            className="mx-auto size-16 rounded-2xl bg-white object-cover ring-1 ring-border"
          />
        ) : (
          <span className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
            <Building2 className="size-7" aria-hidden="true" />
          </span>
        )}
        <div className="space-y-1.5">
          <h2 className="text-2xl font-semibold tracking-tight text-balance text-foreground">
            {coop.name}
          </h2>
          <p className="text-sm text-muted-foreground">
            Sign in to your account
          </p>
        </div>
      </div>
      <LoginForm cooperativeId={coop.id} />
    </div>
  );
}
