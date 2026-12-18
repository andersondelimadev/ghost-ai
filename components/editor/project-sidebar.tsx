import Link from "next/link";
import {
  FolderOpen,
  Pencil,
  Plus,
  Trash2,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import type { Project } from "@/types/project";

interface ProjectSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  ownedProjects: Project[];
  sharedProjects: Project[];
  /** Highlighted in the lists. */
  activeProjectId?: string;
  onCreate: () => void;
  onRename: (project: Project) => void;
  onDelete: (project: Project) => void;
}

export function ProjectSidebar({
  isOpen,
  onClose,
  ownedProjects,
  sharedProjects,
  activeProjectId,
  onCreate,
  onRename,
  onDelete,
}: ProjectSidebarProps) {
  return (
    <>
      {/* Mobile only: tapping the scrim closes the sidebar. */}
      <div
        aria-hidden="true"
        onClick={onClose}
        className={cn(
          "fixed inset-x-0 top-14 bottom-0 z-30 bg-base/70 transition-opacity duration-200 md:hidden motion-reduce:transition-none",
          isOpen ? "opacity-100" : "pointer-events-none opacity-0",
        )}
      />
      <aside
        aria-label="Projects"
        // Keeps the off-screen panel out of the tab order and screen readers.
        inert={!isOpen}
        className={cn(
          // Fixed below the h-14 navbar, so opening it never moves the canvas.
          "fixed top-16 bottom-2 left-2 z-40 flex w-72 flex-col rounded-2xl border border-surface-border bg-surface shadow-2xl transition-transform duration-200 ease-out motion-reduce:transition-none",
          isOpen ? "translate-x-0" : "-translate-x-[calc(100%+1rem)]",
        )}
      >
        <div className="flex items-center justify-between border-b border-surface-border py-2 pr-2 pl-4">
          <h2 className="text-sm font-medium text-copy-primary">Projects</h2>
          <Button
            variant="ghost"
            size="icon-sm"
            className="rounded-xl"
            onClick={onClose}
            aria-label="Close sidebar"
          >
            <X />
          </Button>
        </div>

        <Tabs defaultValue="my-projects" className="min-h-0 flex-1 p-3">
          <TabsList className="w-full rounded-xl">
            <TabsTrigger value="my-projects">My Projects</TabsTrigger>
            <TabsTrigger value="shared">Shared</TabsTrigger>
          </TabsList>
          <TabsContent value="my-projects" className="min-h-0">
            <ScrollArea className="h-full">
              <ProjectList
                projects={ownedProjects}
              activeProjectId={activeProjectId}
                emptyIcon={FolderOpen}
                emptyMessage="No projects yet"
                onRename={onRename}
                onDelete={onDelete}
              />
            </ScrollArea>
          </TabsContent>
          <TabsContent value="shared" className="min-h-0">
            <ScrollArea className="h-full">
              <ProjectList
                projects={sharedProjects}
              activeProjectId={activeProjectId}
                emptyIcon={Users}
                emptyMessage="No shared projects yet"
              />
            </ScrollArea>
          </TabsContent>
        </Tabs>

        <div className="border-t border-surface-border p-3">
          <Button size="lg" className="w-full rounded-xl" onClick={onCreate}>
            <Plus data-icon="inline-start" />
            New Project
          </Button>
        </div>
      </aside>
    </>
  );
}

interface ProjectListProps {
  projects: Project[];
  emptyIcon: LucideIcon;
  emptyMessage: string;
  activeProjectId?: string;
  /** Rename and delete actions are shown only when both handlers are given. */
  onRename?: (project: Project) => void;
  onDelete?: (project: Project) => void;
}

function ProjectList({
  projects,
  emptyIcon,
  emptyMessage,
  activeProjectId,
  onRename,
  onDelete,
}: ProjectListProps) {
  if (projects.length === 0) {
    return <EmptyState icon={emptyIcon} message={emptyMessage} />;
  }

  return (
    <ul className="flex flex-col gap-1">
      {projects.map((project) => (
        <li
          key={project.id}
          className={cn(
            "group flex items-center gap-1 rounded-xl py-1 pr-1 pl-3 hover:bg-subtle focus-within:bg-subtle",
            project.id === activeProjectId && "bg-accent-dim"
          )}
        >
          <Link
            href={`/editor/${project.id}`}
            aria-current={project.id === activeProjectId ? "page" : undefined}
            className="min-w-0 flex-1 truncate rounded-lg py-1 text-sm text-copy-secondary outline-none aria-[current=page]:text-brand focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            {project.name}
          </Link>
          {project.isOwned && onRename && onDelete && (
            <div className="flex shrink-0 md:opacity-0 md:group-focus-within:opacity-100 md:group-hover:opacity-100">
              <Button
                variant="ghost"
                size="icon-sm"
                className="rounded-xl"
                onClick={() => onRename(project)}
                aria-label={`Rename ${project.name}`}
              >
                <Pencil />
              </Button>
              <Button
                variant="ghost"
                size="icon-sm"
                className="rounded-xl text-destructive"
                onClick={() => onDelete(project)}
                aria-label={`Delete ${project.name}`}
              >
                <Trash2 />
              </Button>
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}

interface EmptyStateProps {
  icon: LucideIcon;
  message: string;
}

function EmptyState({ icon: Icon, message }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center gap-2 px-4 py-10 text-center text-copy-muted">
      <Icon className="size-6" aria-hidden="true" />
      <p className="text-sm">{message}</p>
    </div>
  );
}
