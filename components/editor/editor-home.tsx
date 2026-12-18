"use client";

import { Plus } from "lucide-react";

import { useEditorActions } from "@/components/editor/editor-context";
import { Button } from "@/components/ui/button";

export function EditorHome() {
  const { openCreateProject } = useEditorActions();

  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-6 px-6 text-center">
      <div className="flex max-w-md flex-col gap-2">
        <h1 className="text-2xl font-semibold text-copy-primary">
          Create a project or open an existing one
        </h1>
        <p className="text-sm text-copy-muted">
          Start a new architecture workspace, or choose a project from the
          sidebar.
        </p>
      </div>
      <Button size="lg" className="rounded-xl" onClick={openCreateProject}>
        <Plus data-icon="inline-start" />
        New Project
      </Button>
    </div>
  );
}
