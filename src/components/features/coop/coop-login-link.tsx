"use client";

import { useState } from "react";
import { Copy, Link2, Loader2, Pencil } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ShortCodeField } from "@/components/features/coop/short-code-field";
import { coopLoginLink, shortCodeProblem } from "@/lib/coop-identity";
import { cooperativeService } from "@/services/cooperative.service";
import type { CooperativeSummary } from "@/types/cooperative";

async function copyLink(link: string) {
  try {
    await navigator.clipboard.writeText(link);
    toast.success("Link copied", { description: link });
  } catch {
    toast.error("Couldn't copy it. Please select the link and copy it.");
  }
}

/** A small copy button for a co-op's login link, e.g. in the co-op list. */
export function CopyCoopLinkButton({ coop }: { coop: CooperativeSummary }) {
  return (
    <Button
      size="icon-sm"
      variant="ghost"
      aria-label={`Copy the login link for ${coop.name}`}
      title="Copy link"
      onClick={(event) => {
        event.stopPropagation();
        void copyLink(coopLoginLink(coop));
      }}
    >
      <Copy className="size-3.5" aria-hidden="true" />
    </Button>
  );
}

/** On a co-op's page: its login link, with Copy and Change. */
export function CoopLoginLinkCard({ coop }: { coop: CooperativeSummary }) {
  const [editing, setEditing] = useState(false);
  const link = coopLoginLink(coop);

  return (
    <Card>
      <CardContent className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-start gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary dark:text-primary-soft">
            <Link2 className="size-5" aria-hidden="true" />
          </span>
          <div className="min-w-0 space-y-1">
            <p className="text-sm font-semibold text-foreground">Login link</p>
            <p className="text-sm break-all text-muted-foreground">{link}</p>
            <p className="text-xs text-muted-foreground">
              Share this with the co-operative&apos;s members. It opens their
              own login page.
            </p>
          </div>
        </div>
        <div className="flex shrink-0 gap-2">
          <Button size="sm" onClick={() => void copyLink(link)}>
            <Copy className="size-3.5" aria-hidden="true" />
            Copy link
          </Button>
          <Button size="sm" variant="outline" onClick={() => setEditing(true)}>
            <Pencil className="size-3.5" aria-hidden="true" />
            Change
          </Button>
        </div>
      </CardContent>
      {editing ? (
        <ChangeLinkDialog coop={coop} onClose={() => setEditing(false)} />
      ) : null}
    </Card>
  );
}

function ChangeLinkDialog({
  coop,
  onClose,
}: {
  coop: CooperativeSummary;
  onClose: () => void;
}) {
  const queryClient = useQueryClient();
  const [code, setCode] = useState(coop.shortCode ?? "");
  const [serverError, setServerError] = useState<string>();

  const save = useMutation({
    mutationFn: () =>
      cooperativeService.updateIdentity(coop.id, {
        shortCode: code,
        // Keep the co-op's own colour as it is.
        brandColor: coop.brandColor ?? "",
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["cooperatives"] });
      toast.success("Login link changed");
      onClose();
    },
    onError: (error) => setServerError(error.message),
  });

  const unchanged = code === (coop.shortCode ?? "");

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Change the login link</DialogTitle>
          <DialogDescription>
            The old link stops working once you save, so tell the
            co-operative&apos;s members about the new one. Leave it empty to use
            the co-op ID ({coop.id}) instead.
          </DialogDescription>
        </DialogHeader>
        <ShortCodeField
          name={coop.name}
          value={code}
          onChange={(next) => {
            setCode(next);
            setServerError(undefined);
          }}
          autoFill={false}
          cooperativeId={coop.id}
          disabled={save.isPending}
          serverError={serverError}
        />
        <DialogFooter>
          <Button variant="ghost" onClick={onClose} disabled={save.isPending}>
            Cancel
          </Button>
          <Button
            onClick={() => save.mutate()}
            disabled={save.isPending || unchanged || !!shortCodeProblem(code)}
          >
            {save.isPending ? (
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            ) : null}
            Save
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
