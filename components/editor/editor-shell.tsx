"use client";

import { usePathname } from "next/navigation";
import { useMemo, useState, type ReactNode } from "react";

import { AiSidebar } from "@/components/editor/ai-sidebar";
import { EditorActionsProvider } from "@/components/editor/editor-context";
import { EditorNavbar } from "@/components/editor/editor-navbar";
import { ShareDialog } from "@/components/editor/share-dialog";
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
  const [isAiSidebarOpen, setIsAiSidebarOpen] = useState(true);
  const [isShareOpen, setIsShareOpen] = useState(false);
  const pathname = usePathname();
  // Only projects the user can open are listed, so this never leaks a name.
  const activeRoomId = /^\/editor\/([^/]+)/.exec(pathname)?.[1];
  const activeProject = [...ownedProjects, ...sharedProjects].find(
    (project) => project.id === activeRoomId
  );
  const projectDialogs = useProjectActions();
  const { openCreate } = projectDialogs;
  const actions = useMemo(() => ({ openCreateProject: openCreate }), [openCreate]);

  return (
    <EditorActionsProvider value={actions}>
      <div className="flex h-dvh flex-col">
        <EditorNavbar
          isSidebarOpen={isSidebarOpen}
          onToggleSidebar={() => setIsSidebarOpen((isOpen) => !isOpen)}
          projectName={activeProject?.name}
          isAiSidebarOpen={isAiSidebarOpen}
          onToggleAiSidebar={() => setIsAiSidebarOpen((isOpen) => !isOpen)}
          onShare={() => setIsShareOpen(true)}
        />
        <div className="flex min-h-0 flex-1">
          <main className="relative flex min-w-0 flex-1 flex-col">
            {children}
          </main>
          {activeProject && isAiSidebarOpen && <AiSidebar />}
        </div>
        <ProjectSidebar
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
          activeProjectId={activeProject?.id}
          ownedProjects={ownedProjects}
          sharedProjects={sharedProjects}
          onCreate={projectDialogs.openCreate}
          onRename={projectDialogs.openRename}
          onDelete={projectDialogs.openDelete}
        />
        <ProjectDialogs state={projectDialogs} />
        {activeProject && (
          <ShareDialog
            key={activeProject.id}
            projectId={activeProject.id}
            open={isShareOpen}
            onOpenChange={setIsShareOpen}
          />
        )}
      </div>
    </EditorActionsProvider>
  );
}
