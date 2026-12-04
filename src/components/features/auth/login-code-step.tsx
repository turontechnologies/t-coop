"use client";

import { useEffect, useId, useState } from "react";
import { Loader2, MailCheck } from "lucide-react";
import { useMutation } from "@tanstack/react-query";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authService } from "@/services/auth.service";
import type { LoginCodeRequired, LoginResponse } from "@/types/auth";

const RESEND_SECONDS = 60;

interface LoginCodeStepProps {
  challenge: LoginCodeRequired;
  /** Logs in again with the same details, which sends a new code. */
  onResend: () => Promise<void>;
  onVerified: (response: LoginResponse) => void;
  onBack: () => void;
}

/** The second step of logging in: the code sent to the person's email. */
export function LoginCodeStep({
  challenge,
  onResend,
  onVerified,
  onBack,
}: LoginCodeStepProps) {
  const codeId = useId();
  const rememberId = useId();
  const [code, setCode] = useState("");
  const [remember, setRemember] = useState(false);
  const [wait, setWait] = useState(RESEND_SECONDS);
  const verify = useMutation({
    mutationFn: () =>
      authService.verifyLoginCode({
        challengeId: challenge.challengeId,
        code,
        rememberDevice: remember,
      }),
    onSuccess: onVerified,
  });
  const resend = useMutation({
    mutationFn: onResend,
    onSuccess: () => {
      setCode("");
      setWait(RESEND_SECONDS);
      verify.reset();
    },
  });

  useEffect(() => {
    if (wait <= 0) return;
    const timer = setTimeout(() => setWait((seconds) => seconds - 1), 1000);
    return () => clearTimeout(timer);
  }, [wait]);

  const busy = verify.isPending || resend.isPending;
  const problem = verify.error ?? resend.error;

  return (
    <form
      noValidate
      className="space-y-5"
      onSubmit={(event) => {
        event.preventDefault();
        if (code.length === 6 && !busy) verify.mutate();
      }}
    >
      <div className="space-y-2 text-center">
        <span className="mx-auto flex size-11 items-center justify-center rounded-full bg-primary/10 text-primary dark:text-primary-soft">
          <MailCheck className="size-5" aria-hidden="true" />
        </span>
        <p className="font-semibold text-foreground">Check your email</p>
        <p className="text-sm text-muted-foreground">
          We sent a 6-digit code to{" "}
          <span className="font-semibold text-foreground">
            {challenge.email}
          </span>
          . It works for 10 minutes. Check your spam folder too.
        </p>
      </div>

      <div className="space-y-2">
        <Label htmlFor={codeId}>Code</Label>
        <Input
          id={codeId}
          autoFocus
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={6}
          value={code}
          disabled={busy}
          aria-invalid={!!problem}
          aria-describedby={problem ? `${codeId}-error` : undefined}
          onChange={(event) => setCode(event.target.value.replace(/\D/g, ""))}
          className="h-11 text-center text-lg tracking-[0.5em]"
        />
        {problem ? (
          <p
            id={`${codeId}-error`}
            role="alert"
            className="text-sm text-destructive"
          >
            {problem.message}
          </p>
        ) : null}
      </div>

      <div className="flex items-start gap-2">
        <Checkbox
          id={rememberId}
          checked={remember}
          disabled={busy}
          onCheckedChange={(checked) => setRemember(checked === true)}
        />
        <Label
          htmlFor={rememberId}
          className="font-normal text-muted-foreground"
        >
          Don&apos;t ask for a code on this computer for 30 days
        </Label>
      </div>

      <Button
        type="submit"
        size="lg"
        className="h-11 w-full text-base"
        disabled={busy || code.length !== 6}
      >
        {verify.isPending ? (
          <Loader2 className="size-4 animate-spin" aria-hidden="true" />
        ) : null}
        Continue
      </Button>

      <div className="flex items-center justify-between text-sm">
        <button
          type="button"
          onClick={onBack}
          disabled={busy}
          className="font-medium text-muted-foreground hover:underline"
        >
          Back
        </button>
        <button
          type="button"
          onClick={() => resend.mutate()}
          disabled={busy || wait > 0}
          className="font-medium text-primary hover:underline disabled:text-muted-foreground disabled:no-underline"
        >
          {wait > 0 ? `Send a new code in ${wait}s` : "Send a new code"}
        </button>
      </div>
    </form>
  );
}
