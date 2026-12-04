"use client";

import { useId, useState } from "react";
import { KeyRound, Loader2 } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { PasswordInput } from "@/components/ui/password-input";
import { apiClient } from "@/lib/axios";
import { authService } from "@/services/auth.service";
import { useAuthStore } from "@/store/auth.store";

/** The same rules the backend checks, so the problem shows while typing. */
export function choosePasswordProblem(password: string): string | null {
  if (password.length < 8) return "Use at least 8 characters";
  if (password.includes(" ")) return "The password can't have spaces in it";
  if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    return "Use at least one letter and one number";
  }
  return null;
}

/**
 * Shown instead of the dashboard to someone still using a password they were given, until they
 * choose their own.
 */
export function ChoosePassword({ onLogout }: { onLogout: () => void }) {
  const setMember = useAuthStore((state) => state.setMember);
  const passwordId = useId();
  const confirmId = useId();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [tried, setTried] = useState(false);
  const problem = choosePasswordProblem(password);
  const mismatch =
    confirm !== password ? "The two passwords aren't the same" : null;

  const save = useMutation({
    mutationFn: async () => {
      await apiClient.post("/profile/first-password", {
        newPassword: password,
      });
      return authService.me();
    },
    onSuccess: (fresh) => {
      setMember(fresh);
      toast.success("Password saved", {
        description: "Use it the next time you log in.",
      });
    },
  });

  return (
    <div className="flex min-h-dvh items-center justify-center bg-background px-4 py-10">
      <form
        noValidate
        className="w-full max-w-md space-y-5 rounded-3xl bg-card p-7 shadow-raised ring-1 ring-border/70 sm:p-9"
        onSubmit={(event) => {
          event.preventDefault();
          setTried(true);
          if (!problem && !mismatch && !save.isPending) save.mutate();
        }}
      >
        <div className="space-y-2 text-center">
          <span className="mx-auto flex size-11 items-center justify-center rounded-full bg-primary/10 text-primary dark:text-primary-soft">
            <KeyRound className="size-5" aria-hidden="true" />
          </span>
          <h1 className="text-xl font-semibold text-foreground">
            Choose your own password
          </h1>
          <p className="text-sm text-muted-foreground">
            You logged in with a password you were given. Other people may know
            it, so please choose one only you know.
          </p>
        </div>

        <div className="space-y-2">
          <Label htmlFor={passwordId}>New password</Label>
          <PasswordInput
            id={passwordId}
            value={password}
            maxLength={100}
            autoComplete="new-password"
            aria-invalid={tried && !!problem}
            onChange={(event) => setPassword(event.target.value)}
            className="h-11"
          />
          <p
            className={
              tried && problem
                ? "text-xs text-destructive"
                : "text-xs text-muted-foreground"
            }
          >
            {tried && problem
              ? problem
              : "At least 8 characters, with a letter and a number."}
          </p>
        </div>

        <div className="space-y-2">
          <Label htmlFor={confirmId}>Type it again</Label>
          <PasswordInput
            id={confirmId}
            value={confirm}
            maxLength={100}
            autoComplete="new-password"
            aria-invalid={tried && !!mismatch}
            onChange={(event) => setConfirm(event.target.value)}
            className="h-11"
          />
          {tried && mismatch ? (
            <p className="text-xs text-destructive">{mismatch}</p>
          ) : null}
        </div>

        {save.error ? (
          <p role="alert" className="text-sm text-destructive">
            {save.error.message}
          </p>
        ) : null}

        <Button
          type="submit"
          size="lg"
          className="h-11 w-full text-base"
          disabled={save.isPending}
        >
          {save.isPending ? (
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          ) : null}
          Save password
        </Button>
        <button
          type="button"
          onClick={onLogout}
          className="w-full text-center text-sm font-medium text-muted-foreground hover:underline"
        >
          Log out
        </button>
      </form>
    </div>
  );
}
