"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { EditorDialog } from "@/components/editor/editor-dialog";
import type { ProjectActions } from "@/hooks/use-project-actions";

interface ProjectDialogsProps {
  state: ProjectActions;
}

/** Create, rename and delete project dialogs, driven by `useProjectDialogs`. */
export function ProjectDialogs({ state }: ProjectDialogsProps) {
  const { dialog, isLoading, close } = state;

  function handleOpenChange(open: boolean) {
    if (!open) close();
  }

  if (dialog.type === "delete") {
    return (
      <EditorDialog
        open
        onOpenChange={handleOpenChange}
        title="Delete project"
        description={`Are you sure you want to delete "${dialog.project.name}"? This action cannot be undone.`}
        footer={
          <>
            <Button
              variant="ghost"
              className="rounded-xl"
              onClick={close}
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              className="rounded-xl"
              onClick={() => state.submit()}
              disabled={isLoading}
            >
              {isLoading ? "Deleting..." : "Delete"}
            </Button>
          </>
        }
      />
    );
  }

  if (dialog.type === "closed") return null;

  const isCreate = dialog.type === "create";
  const formId = "project-name-form";

  return (
    <EditorDialog
      open
      onOpenChange={handleOpenChange}
      title={isCreate ? "Create project" : "Rename project"}
      description={
        isCreate
          ? "Give your new architecture workspace a name."
          : `Renaming "${dialog.project.name}".`
      }
      footer={
        <>
          <Button
            variant="ghost"
            className="rounded-xl"
            onClick={close}
            disabled={isLoading}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            form={formId}
            className="rounded-xl"
            disabled={isLoading || !state.canSubmit}
          >
            {isCreate
              ? isLoading
                ? "Creating..."
                : "Create"
              : isLoading
                ? "Saving..."
                : "Save"}
          </Button>
        </>
      }
    >
      <form id={formId} onSubmit={state.submit} className="flex flex-col gap-2">
        <label htmlFor="project-name" className="text-sm text-copy-secondary">
          Project name
        </label>
        <Input
          id="project-name"
          autoFocus
          autoComplete="off"
          maxLength={100}
          value={state.name}
          onChange={(event) => state.setName(event.target.value)}
          placeholder="My architecture"
          disabled={isLoading}
          className="rounded-xl"
        />
        {isCreate && (
          <p className="text-xs text-copy-muted">
            Room ID:{" "}
            <span className="font-mono text-copy-secondary">
              {state.roomId}
            </span>
          </p>
        )}
        {state.error && (
          <p role="alert" className="text-xs text-error">
            {state.error}
          </p>
        )}
      </form>
    </EditorDialog>
  );
}
