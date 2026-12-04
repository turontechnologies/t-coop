import { LogoMark } from "@/components/brand/logo-mark";
import { cn } from "@/lib/utils";

/** "Powered by Turon Technologies" with its mark, for pages that carry a co-op's own name. */
export function PoweredByTuron({ className }: { className?: string }) {
  return (
    <p className={cn("flex items-center gap-2 text-sm", className)}>
      <span>Powered by</span>
      <LogoMark className="h-5 w-auto text-current" />
      <span className="font-semibold">Turon Technologies</span>
    </p>
  );
}
