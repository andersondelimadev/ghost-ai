"use client";

import { useMemo, useState, type ReactNode } from "react";

import { EditorActionsProvider } from "@/components/editor/editor-context";
import { EditorNavbar } from "@/components/editor/editor-navbar";
import { ProjectDialogs } from "@/components/editor/project-dialogs";
import { ProjectSidebar } from "@/components/editor/project-sidebar";
import { useProjectDialogs } from "@/hooks/use-project-dialogs";

interface EditorShellProps {
  children: ReactNode;
}

/** Editor chrome: owns the sidebar and project dialog state shared by its children. */
export function EditorShell({ children }: EditorShellProps) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const projectDialogs = useProjectDialogs();
  const { openCreate } = projectDialogs;
  const actions = useMemo(() => ({ openCreateProject: openCreate }), [openCreate]);

  return (
    <EditorActionsProvider value={actions}>
      <div className="flex h-dvh flex-col">
        <EditorNavbar
          isSidebarOpen={isSidebarOpen}
          onToggleSidebar={() => setIsSidebarOpen((isOpen) => !isOpen)}
        />
        <main className="relative flex min-h-0 flex-1 flex-col">
          {children}
        </main>
        <ProjectSidebar
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
          projects={projectDialogs.projects}
          onCreate={projectDialogs.openCreate}
          onRename={projectDialogs.openRename}
          onDelete={projectDialogs.openDelete}
        />
        <ProjectDialogs state={projectDialogs} />
      </div>
    </EditorActionsProvider>
  );
}
