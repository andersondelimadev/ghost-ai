import { FolderOpen, Plus, Users, X, type LucideIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";

interface ProjectSidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ProjectSidebar({ isOpen, onClose }: ProjectSidebarProps) {
  return (
    <aside
      aria-label="Projects"
      // Keeps the off-screen panel out of the tab order and screen readers.
      inert={!isOpen}
      className={cn(
        // Fixed below the h-14 navbar, so opening it never moves the canvas.
        "fixed top-16 bottom-2 left-2 z-40 flex w-72 flex-col rounded-2xl border border-surface-border bg-surface shadow-2xl transition-transform duration-200 ease-out motion-reduce:transition-none",
        isOpen ? "translate-x-0" : "-translate-x-[calc(100%+1rem)]"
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
            <EmptyState icon={FolderOpen} message="No projects yet" />
          </ScrollArea>
        </TabsContent>
        <TabsContent value="shared" className="min-h-0">
          <ScrollArea className="h-full">
            <EmptyState icon={Users} message="No shared projects yet" />
          </ScrollArea>
        </TabsContent>
      </Tabs>

      <div className="border-t border-surface-border p-3">
        <Button size="lg" className="w-full rounded-xl">
          <Plus data-icon="inline-start" />
          New Project
        </Button>
      </div>
    </aside>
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
