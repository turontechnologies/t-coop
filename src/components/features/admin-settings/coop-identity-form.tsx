"use client";

import { useId, useState } from "react";
import { Check, Loader2, Palette } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useCooperativeBranding } from "@/hooks/use-cooperative";
import {
  BRAND_COLORS,
  brandColorProblem,
  shortCodeProblem,
} from "@/lib/coop-identity";
import { cn } from "@/lib/utils";
import { cooperativeService } from "@/services/cooperative.service";
import { useAuthStore } from "@/store/auth.store";

const DEFAULT_COLOR = BRAND_COLORS[0].value;

/** Settings → Co-operative: the short code people find the co-op with, and its colour. */
export function CoopIdentityForm() {
  const member = useAuthStore((state) => state.member);
  const coopId = member?.cooperativeId ?? member?.id ?? "";
  const queryClient = useQueryClient();
  const codeId = useId();
  const colorId = useId();
  const { data, isLoading, isError, refetch } = useCooperativeBranding(coopId);
  // What the admin is changing; until they change it, the saved value.
  const [codeDraft, setCodeDraft] = useState<string | null>(null);
  const [colorDraft, setColorDraft] = useState<string | null>(null);
  const savedCode = data?.shortCode ?? "";
  const savedColor = data?.brandColor ?? DEFAULT_COLOR;
  const code = codeDraft ?? savedCode;
  const color = colorDraft ?? savedColor;
  const codeProblem = shortCodeProblem(code);
  const colorProblem = brandColorProblem(color);

  const save = useMutation({
    mutationFn: () =>
      cooperativeService.updateIdentity(coopId, {
        shortCode: code,
        brandColor: color === DEFAULT_COLOR ? "" : color,
      }),
    onSuccess: (result) => {
      queryClient.setQueryData(["cooperatives", coopId, "branding"], result);
      setCodeDraft(null);
      setColorDraft(null);
      toast.success("Short code and colour saved");
    },
    onError: (error) =>
      toast.error("Couldn't save your changes", { description: error.message }),
  });

  return (
    <Card>
      <CardContent className="space-y-5">
        <div className="flex items-start gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary dark:text-primary-soft">
            <Palette className="size-5" aria-hidden="true" />
          </span>
          <div>
            <p className="text-sm font-medium text-foreground">
              Short code and colour
            </p>
            <p className="text-sm text-muted-foreground">
              The short code is an easy name people can type to find your
              co-operative. Your colour shows on the website and the phone app
              for everyone in your co-operative.
            </p>
          </div>
        </div>
        {isLoading ? (
          <div className="h-32 animate-pulse rounded-lg bg-muted" />
        ) : isError ? (
          <div className="space-y-2">
            <p className="text-sm text-destructive">
              We couldn&apos;t load this. Please try again.
            </p>
            <Button variant="outline" onClick={() => void refetch()}>
              Try again
            </Button>
          </div>
        ) : (
          <>
            <div className="space-y-2 sm:max-w-md">
              <Label htmlFor={codeId}>Short code</Label>
              <Input
                id={codeId}
                value={code}
                maxLength={30}
                placeholder="e.g. unity"
                autoComplete="off"
                aria-invalid={!!codeProblem}
                onChange={(event) =>
                  setCodeDraft(event.target.value.trim().toLowerCase())
                }
              />
              <p
                className={cn(
                  "text-xs",
                  codeProblem ? "text-destructive" : "text-muted-foreground",
                )}
              >
                {codeProblem ??
                  `No other co-operative can use the same one. Your ID, ${coopId}, also works.`}
              </p>
            </div>
            {savedCode ? <CoopLink code={savedCode} /> : null}
            <div className="space-y-2">
              <Label htmlFor={colorId}>Colour</Label>
              <div className="flex flex-wrap items-center gap-2">
                {BRAND_COLORS.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    title={option.name}
                    aria-label={option.name}
                    aria-pressed={color === option.value}
                    onClick={() => setColorDraft(option.value)}
                    style={{ backgroundColor: option.value }}
                    className="flex size-9 items-center justify-center rounded-full text-white ring-offset-2 ring-offset-card focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                  >
                    {color === option.value ? (
                      <Check className="size-4" aria-hidden="true" />
                    ) : null}
                  </button>
                ))}
                <input
                  id={colorId}
                  type="color"
                  value={color}
                  onChange={(event) =>
                    setColorDraft(event.target.value.toLowerCase())
                  }
                  aria-label="Choose another colour"
                  className="h-9 w-14 cursor-pointer rounded-lg border border-input bg-transparent p-1"
                />
              </div>
              <p
                className={cn(
                  "text-xs",
                  colorProblem ? "text-destructive" : "text-muted-foreground",
                )}
              >
                {colorProblem ?? "Pick one, or use the last box for your own."}
              </p>
            </div>
            <Button
              disabled={
                save.isPending ||
                !!codeProblem ||
                !!colorProblem ||
                (code === savedCode && color === savedColor)
              }
              onClick={() => save.mutate()}
            >
              {save.isPending ? (
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              ) : null}
              Save
            </Button>
          </>
        )}
      </CardContent>
    </Card>
  );
}

/** The co-op's own login page, to share with its members. */
function CoopLink({ code }: { code: string }) {
  const link = `${window.location.origin}/c/${code}`;
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      toast.success("Link copied");
    } catch {
      toast.error("Couldn't copy it. Please select the link and copy it.");
    }
  };
  return (
    <div className="space-y-2 rounded-xl bg-muted/60 p-4 sm:max-w-md">
      <p className="text-sm font-medium text-foreground">
        Your co-operative&apos;s own login link
      </p>
      <p className="text-sm break-all text-muted-foreground">{link}</p>
      <Button variant="outline" size="sm" onClick={() => void copy()}>
        Copy link
      </Button>
      <p className="text-xs text-muted-foreground">
        If you change the short code, the old link stops working.
      </p>
    </div>
  );
}
