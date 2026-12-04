"use client";

import { useState } from "react";
import { Loader2, Smartphone } from "lucide-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { apiClient } from "@/lib/axios";

interface Phone {
  id: string;
  name: string;
  addedAt: string;
  lastUsedAt: string;
}

/** The server's times are UTC without saying so. */
const when = (utc: string) =>
  new Date(`${utc}Z`).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });

/** Settings: the phone that logs in with a PIN, and removing it if it's lost. */
export function MyPhoneCard() {
  const queryClient = useQueryClient();
  const [confirming, setConfirming] = useState(false);
  const {
    data: phones = [],
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["my-phones"],
    queryFn: async () => (await apiClient.get<Phone[]>("/profile/phones")).data,
  });
  const remove = useMutation({
    mutationFn: (id: string) => apiClient.delete(`/profile/phones/${id}`),
    onSuccess: () => {
      setConfirming(false);
      void queryClient.invalidateQueries({ queryKey: ["my-phones"] });
      toast.success("Phone removed", {
        description: "It has been signed out and can't log in with the PIN.",
      });
    },
    onError: (error) =>
      toast.error("Couldn't remove the phone", { description: error.message }),
  });
  const phone = phones[0];

  return (
    <section className="max-w-xl space-y-3">
      <div className="space-y-1">
        <p className="text-sm font-medium text-foreground">Your phone</p>
        <p className="text-xs text-muted-foreground">
          The phone you log in on with a PIN, fingerprint or face. You can use
          one at a time. If it&apos;s lost or stolen, remove it here.
        </p>
      </div>
      {isLoading ? (
        <div className="h-16 animate-pulse rounded-xl bg-muted" />
      ) : isError ? (
        <p className="text-sm text-destructive">
          We couldn&apos;t load your phone. Please refresh the page.
        </p>
      ) : phone ? (
        <div className="flex flex-wrap items-center gap-3 rounded-xl border border-border p-4">
          <Smartphone
            className="size-5 text-primary dark:text-primary-soft"
            aria-hidden="true"
          />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-foreground">
              {phone.name}
            </p>
            <p className="text-xs text-muted-foreground">
              Last used {when(phone.lastUsedAt)}
            </p>
          </div>
          {confirming ? (
            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={remove.isPending}
                onClick={() => setConfirming(false)}
              >
                Keep it
              </Button>
              <Button
                type="button"
                variant="destructive"
                size="sm"
                disabled={remove.isPending}
                onClick={() => remove.mutate(phone.id)}
              >
                {remove.isPending ? (
                  <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                ) : null}
                Yes, remove it
              </Button>
            </div>
          ) : (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setConfirming(true)}
            >
              Remove
            </Button>
          )}
        </div>
      ) : (
        <p className="rounded-xl border border-dashed border-border p-4 text-sm text-muted-foreground">
          No phone is set up yet. Open the T-Coop app on your phone to set it
          up.
        </p>
      )}
    </section>
  );
}
