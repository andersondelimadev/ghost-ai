"use client";

import { usePathname, useRouter } from "next/navigation";
import { useCallback, useState, type FormEvent } from "react";

import { slugify } from "@/lib/slugify";
import type { Project } from "@/types/project";

export type ProjectDialogState =
  | { type: "closed" }
  | { type: "create" }
  | { type: "rename"; project: Project }
  | { type: "delete"; project: Project };

const GENERIC_ERROR = "Something went wrong. Please try again.";

/** Short random suffix that keeps room IDs unique across projects with the same name. */
function createSuffix() {
  // `crypto.getRandomValues` works on non-secure origins, unlike `randomUUID`.
  const bytes = crypto.getRandomValues(new Uint8Array(8));
  return Array.from(bytes, (byte) => (byte % 36).toString(36)).join("");
}

async function request(url: string, method: string, body?: unknown) {
  const response = await fetch(url, {
    method,
    headers: body ? { "content-type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!response.ok) throw new Error(GENERIC_ERROR);
}

/** Dialog state, form state and API mutations for creating, renaming and deleting projects. */
export function useProjectActions() {
  const router = useRouter();
  const pathname = usePathname();
  const [dialog, setDialog] = useState<ProjectDialogState>({ type: "closed" });
  const [name, setName] = useState("");
  const [suffix, setSuffix] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const trimmedName = name.trim();
  /** Doubles as the project ID and the Liveblocks room ID. */
  const roomId = `${slugify(name) || "project"}-${suffix}`;

  const openCreate = useCallback(() => {
    setName("");
    setSuffix(createSuffix());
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
      if (dialog.type === "create") {
        await request("/api/projects", "POST", { id: roomId, name: trimmedName });
        setDialog({ type: "closed" });
        router.push(`/editor/${roomId}`);
        router.refresh();
      } else if (dialog.type === "rename") {
        await request(`/api/projects/${dialog.project.id}`, "PATCH", {
          name: trimmedName,
        });
        setDialog({ type: "closed" });
        router.refresh();
      } else {
        await request(`/api/projects/${dialog.project.id}`, "DELETE");
        setDialog({ type: "closed" });
        if (pathname === `/editor/${dialog.project.id}`) router.push("/editor");
        router.refresh();
      }
    } catch {
      setError(GENERIC_ERROR);
    } finally {
      setIsLoading(false);
    }
  }

  return {
    dialog,
    name,
    setName,
    roomId,
    canSubmit: Boolean(trimmedName),
    isLoading,
    error,
    openCreate,
    openRename,
    openDelete,
    close,
    submit,
  };
}

export type ProjectActions = ReturnType<typeof useProjectActions>;
