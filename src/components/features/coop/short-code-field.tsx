"use client";

import { useEffect, useId, useState } from "react";
import { Check, Loader2 } from "lucide-react";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { coopLinkStart, shortCodeProblem } from "@/lib/coop-identity";
import { cn } from "@/lib/utils";
import { cooperativeService } from "@/services/cooperative.service";

/** Waits until typing stops for a moment, so the server isn't asked on every key. */
function useSettled<T>(value: T, delay = 400): T {
  const [settled, setSettled] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setSettled(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return settled;
}

type Status =
  | { kind: "idle" }
  | { kind: "checking" }
  | { kind: "free" }
  | { kind: "problem"; message: string };

/**
 * The short code box for a new co-op. While the super admin hasn't typed their own, it fills
 * itself from the co-op's name. Shows the full link and whether the code is free.
 */
export function ShortCodeField({
  name,
  value,
  onChange,
  disabled,
  serverError,
  autoFill = true,
  cooperativeId,
}: {
  /** False when changing an existing co-op's code: then the box never fills itself. */
  autoFill?: boolean;
  /** The co-op being changed, so its own current code doesn't count as taken. */
  cooperativeId?: string;
  /** The co-op's name, to make a code from. */
  name: string;
  value: string;
  onChange: (code: string) => void;
  disabled?: boolean;
  /** A problem the server gave when saving. */
  serverError?: string;
}) {
  const inputId = useId();
  const [typedOwn, setTypedOwn] = useState(!autoFill);
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const settledName = useSettled(name.trim());
  const settledCode = useSettled(value);

  // Fill the box from the name until the super admin types their own.
  useEffect(() => {
    if (typedOwn || !settledName) return;
    let current = true;
    cooperativeService
      .checkShortCode({ name: settledName })
      .then((result) => {
        if (current && result.code) onChange(result.code);
      })
      .catch(() => {});
    return () => {
      current = false;
    };
    // onChange is a new function on each render; only the name matters here.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [settledName, typedOwn]);

  // Check the code once typing stops.
  useEffect(() => {
    if (!settledCode) {
      setStatus({ kind: "idle" });
      return;
    }
    const local = shortCodeProblem(settledCode);
    if (local) {
      setStatus({ kind: "problem", message: local });
      return;
    }
    let current = true;
    setStatus({ kind: "checking" });
    cooperativeService
      .checkShortCode({ code: settledCode, cooperativeId })
      .then((result) => {
        if (!current) return;
        setStatus(
          result.problem
            ? { kind: "problem", message: result.problem }
            : { kind: "free" },
        );
      })
      .catch(() => current && setStatus({ kind: "idle" }));
    return () => {
      current = false;
    };
  }, [settledCode, cooperativeId]);

  const problem =
    serverError ?? (status.kind === "problem" ? status.message : null);

  return (
    <div className="space-y-2 sm:col-span-2">
      <Label htmlFor={inputId}>Login link</Label>
      <div
        className={cn(
          "flex h-11 items-center overflow-hidden rounded-lg border border-input bg-transparent focus-within:ring-2 focus-within:ring-ring/50",
          problem && "border-destructive",
          disabled && "opacity-60",
        )}
      >
        <span className="hidden shrink-0 border-r border-input bg-muted px-3 py-2.5 text-sm text-muted-foreground sm:block">
          {coopLinkStart()}
        </span>
        <span className="shrink-0 border-r border-input bg-muted px-3 py-2.5 text-sm text-muted-foreground sm:hidden">
          /c/
        </span>
        <Input
          id={inputId}
          value={value}
          maxLength={30}
          disabled={disabled}
          placeholder="e.g. sams-coop"
          autoComplete="off"
          aria-invalid={!!problem}
          onChange={(event) => {
            setTypedOwn(true);
            onChange(event.target.value.trim().toLowerCase());
          }}
          className="h-full rounded-none border-0 shadow-none focus-visible:ring-0"
        />
        <span className="pr-3" aria-hidden="true">
          {status.kind === "checking" ? (
            <Loader2 className="size-4 animate-spin text-muted-foreground" />
          ) : status.kind === "free" && !serverError ? (
            <Check className="size-4 text-primary dark:text-primary-soft" />
          ) : null}
        </span>
      </div>
      <p
        role={problem ? "alert" : undefined}
        className={cn(
          "text-xs",
          problem ? "text-destructive" : "text-muted-foreground",
        )}
      >
        {problem ??
          (status.kind === "free"
            ? "This link is free. Members of this co-operative will use it to log in."
            : autoFill
              ? "Filled in from the name. You can change it. Use small letters, numbers and dashes."
              : "Use small letters, numbers and dashes.")}
      </p>
    </div>
  );
}
