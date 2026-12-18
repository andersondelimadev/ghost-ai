"use client";

import { useCallback, useEffect, useState } from "react";

import type { Collaborator } from "@/types/collaborator";

const GENERIC_ERROR = "Something went wrong. Please try again.";

async function readError(response: Response) {
  const body: unknown = await response.json().catch(() => null);
  if (body && typeof body === "object" && "error" in body) {
    if (typeof body.error === "string") return body.error;
  }
  return GENERIC_ERROR;
}

/** Loads a project's collaborators while `enabled` and exposes invite and remove. */
export function useCollaborators(projectId: string, enabled: boolean) {
  const [collaborators, setCollaborators] = useState<Collaborator[]>([]);
  const [isOwner, setIsOwner] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const base = `/api/projects/${projectId}/collaborators`;

  useEffect(() => {
    if (!enabled) return;
    const controller = new AbortController();

    async function load() {
      setIsLoading(true);
      setError(null);
      try {
        const response = await fetch(base, { signal: controller.signal });
        if (!response.ok) throw new Error(await readError(response));
        const data: { isOwner: boolean; collaborators: Collaborator[] } =
          await response.json();
        setIsOwner(data.isOwner);
        setCollaborators(data.collaborators);
      } catch (caught) {
        if (controller.signal.aborted) return;
        setError(caught instanceof Error ? caught.message : GENERIC_ERROR);
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    }

    void load();
    return () => controller.abort();
  }, [base, enabled]);

  const invite = useCallback(
    async (email: string) => {
      setIsBusy(true);
      setError(null);
      try {
        const response = await fetch(base, {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ email }),
        });
        if (!response.ok) throw new Error(await readError(response));
        const data: { collaborator: Collaborator } = await response.json();
        setCollaborators((current) => [...current, data.collaborator]);
        return true;
      } catch (caught) {
        setError(caught instanceof Error ? caught.message : GENERIC_ERROR);
        return false;
      } finally {
        setIsBusy(false);
      }
    },
    [base]
  );

  const remove = useCallback(
    async (collaboratorId: string) => {
      setIsBusy(true);
      setError(null);
      try {
        const response = await fetch(`${base}/${collaboratorId}`, {
          method: "DELETE",
        });
        if (!response.ok) throw new Error(await readError(response));
        setCollaborators((current) =>
          current.filter((collaborator) => collaborator.id !== collaboratorId)
        );
      } catch (caught) {
        setError(caught instanceof Error ? caught.message : GENERIC_ERROR);
      } finally {
        setIsBusy(false);
      }
    },
    [base]
  );

  return { collaborators, isOwner, isLoading, isBusy, error, invite, remove };
}
