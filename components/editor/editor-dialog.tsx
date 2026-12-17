import type { ComponentProps, ReactNode } from "react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface EditorDialogProps
  extends Omit<ComponentProps<typeof Dialog>, "children"> {
  title: ReactNode;
  description?: ReactNode;
  /** Action buttons, rendered in the dialog footer. */
  footer?: ReactNode;
  children?: ReactNode;
}

/** Shared layout for editor dialogs. Build concrete dialogs on top of this. */
export function EditorDialog({
  title,
  description,
  footer,
  children,
  ...dialogProps
}: EditorDialogProps) {
  return (
    <Dialog {...dialogProps}>
      <DialogContent className="rounded-3xl bg-elevated text-copy-primary ring-surface-border">
        <DialogHeader className="pr-8">
          <DialogTitle className="text-copy-primary">{title}</DialogTitle>
          {description && (
            <DialogDescription className="text-copy-muted">
              {description}
            </DialogDescription>
          )}
        </DialogHeader>
        {children}
        {footer && (
          <DialogFooter className="rounded-b-3xl border-surface-border bg-subtle/50">
            {footer}
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  );
}
