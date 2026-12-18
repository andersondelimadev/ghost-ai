"use client";

import { useMemo, useState, type ReactNode } from "react";

import { EditorActionsProvider } from "@/components/editor/editor-context";
import { EditorNavbar } from "@/components/editor/editor-navbar";
import { ProjectDialogs } from "@/components/editor/project-dialogs";
import { ProjectSidebar } from "@/components/editor/project-sidebar";
import { useProjectActions } from "@/hooks/use-project-actions";
import type { Project } from "@/types/project";

interface EditorShellProps {
  ownedProjects: Project[];
  sharedProjects: Project[];
  children: ReactNode;
}

/** Editor chrome: owns the sidebar and project dialog state shared by its children. */
export function EditorShell({
  ownedProjects,
  sharedProjects,
  children,
}: EditorShellProps) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const projectDialogs = useProjectActions();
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
          ownedProjects={ownedProjects}
          sharedProjects={sharedProjects}
          onCreate={projectDialogs.openCreate}
          onRename={projectDialogs.openRename}
          onDelete={projectDialogs.openDelete}
        />
        <ProjectDialogs state={projectDialogs} />
      </div>
    </EditorActionsProvider>
  );
}
