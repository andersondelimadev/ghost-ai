import { Suspense, type ReactNode } from "react";

import { EditorShell } from "@/components/editor/editor-shell";
import { getSidebarProjects } from "@/lib/project-data";

export default function EditorLayout({ children }: LayoutProps<"/editor">) {
  // Projects are per-user runtime data, so they stream in behind Suspense.
  return (
    <Suspense fallback={<div className="h-dvh" />}>
      <EditorShellWithProjects>{children}</EditorShellWithProjects>
    </Suspense>
  );
}

async function EditorShellWithProjects({ children }: { children: ReactNode }) {
  const { owned, shared } = await getSidebarProjects();

  return (
    <EditorShell ownedProjects={owned} sharedProjects={shared}>
      {children}
    </EditorShell>
  );
}
