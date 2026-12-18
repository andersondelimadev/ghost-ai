"use client";

import { useCallback, useState, type FormEvent } from "react";

import { MOCK_PROJECTS } from "@/lib/mock-projects";
import { slugify } from "@/lib/slugify";
import type { Project } from "@/types/project";

export type ProjectDialogState =
  | { type: "closed" }
  | { type: "create" }
  | { type: "rename"; project: Project }
  | { type: "delete"; project: Project };

/** Simulated latency so the loading state is visible without an API. */
const MOCK_DELAY_MS = 400;

function wait(ms: number) {
  return new Promise<void>((resolve) => setTimeout(resolve, ms));
}

let nextProjectId = 0;

/** Local id; `crypto.randomUUID` is unavailable on non-secure origins. */
function createProjectId() {
  nextProjectId += 1;
  return `project-${Date.now()}-${nextProjectId}`;
}

/** Slugifies `name`, falling back to "project" and suffixing -2, -3... on collisions. */
function uniqueSlug(name: string, projects: Project[]) {
  const base = slugify(name) || "project";
  const taken = new Set(projects.map((project) => project.slug));
  let candidate = base;
  for (let suffix = 2; taken.has(candidate); suffix += 1) {
    candidate = `${base}-${suffix}`;
  }
  return candidate;
}

/** Dialog, form and loading state for creating, renaming and deleting projects. */
export function useProjectDialogs() {
  const [projects, setProjects] = useState<Project[]>(MOCK_PROJECTS);
  const [dialog, setDialog] = useState<ProjectDialogState>({ type: "closed" });
  const [name, setName] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const trimmedName = name.trim();
  const slug = uniqueSlug(name, projects);

  const openCreate = useCallback(() => {
    setName("");
    setError(null);
    setDialog({ type: "create" });
  }, []);

  function openRename(project: Project) {
    setName(project.name);
    setError(null);
    setDialog({ type: "rename", project });
  }

  function openDelete(project: Project) {
    setError(null);
    setDialog({ type: "delete", project });
  }

  function close() {
    // Keep the dialog open while a request is pending.
    if (!isLoading) setDialog({ type: "closed" });
  }

  async function submit(event?: FormEvent) {
    event?.preventDefault();
    if (isLoading || dialog.type === "closed") return;
    if (dialog.type !== "delete" && !trimmedName) return;

    setIsLoading(true);
    setError(null);
    try {
      await wait(MOCK_DELAY_MS);

      if (dialog.type === "create") {
        setProjects((current) => [
          {
            id: createProjectId(),
            name: trimmedName,
            slug: uniqueSlug(trimmedName, current),
            isOwned: true,
          },
          ...current,
        ]);
      } else if (dialog.type === "rename") {
        // The slug is kept on rename so URLs built from it stay stable.
        const { id } = dialog.project;
        setProjects((current) =>
          current.map((project) =>
            project.id === id ? { ...project, name: trimmedName } : project
          )
        );
      } else {
        const { id } = dialog.project;
        setProjects((current) =>
          current.filter((project) => project.id !== id)
        );
      }

      setDialog({ type: "closed" });
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }

  return {
    projects,
    dialog,
    name,
    setName,
    slug,
    canSubmit: Boolean(trimmedName),
    error,
    isLoading,
    openCreate,
    openRename,
    openDelete,
    close,
    submit,
  };
}

export type ProjectDialogs = ReturnType<typeof useProjectDialogs>;
