import { Lock } from "lucide-react";
import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** Shown for projects that are missing or that the user cannot open. */
export function AccessDenied() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
      <Lock className="size-8 text-copy-muted" aria-hidden="true" />
      <div className="flex max-w-sm flex-col gap-1">
        <h1 className="text-lg font-semibold text-copy-primary">
          Access denied
        </h1>
        <p className="text-sm text-copy-muted">
          This project doesn&apos;t exist or you don&apos;t have access to it.
        </p>
      </div>
      <Link
        href="/editor"
        className={cn(buttonVariants({ variant: "outline" }), "rounded-xl")}
      >
        Back to editor
      </Link>
    </div>
  );
}
