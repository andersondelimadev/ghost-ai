"use client";

import { useCallback, useEffect, useRef, useState } from "react";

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
  const [reloadKey, setReloadKey] = useState(0);
  // Bumped when a mutation starts and when it settles; a load that began before
  // either must not overwrite the list, because a fresh reload follows.
  const mutationVersion = useRef(0);
  const base = `/api/projects/${projectId}/collaborators`;

  useEffect(() => {
    if (!enabled) return;
    const controller = new AbortController();
    const version = mutationVersion.current;

    async function load() {
      setIsLoading(true);
      setError(null);
      try {
        const response = await fetch(base, { signal: controller.signal });
        if (!response.ok) throw new Error(await readError(response));
        const data: { isOwner: boolean; collaborators: Collaborator[] } =
          await response.json();
        if (version !== mutationVersion.current) return;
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
  }, [base, enabled, reloadKey]);

  const mutate = useCallback(
    async (run: () => Promise<boolean>) => {
      mutationVersion.current += 1;
      setIsBusy(true);
      setError(null);
      try {
        return await run();
      } catch (caught) {
        setError(caught instanceof Error ? caught.message : GENERIC_ERROR);
        return false;
      } finally {
        mutationVersion.current += 1;
        setIsBusy(false);
        // The server is the source of truth once a change has settled.
        setReloadKey((key) => key + 1);
      }
    },
    []
  );

  const invite = useCallback(
    (email: string) =>
      mutate(async () => {
        const response = await fetch(base, {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ email }),
        });
        if (!response.ok) throw new Error(await readError(response));
        return true;
      }),
    [base, mutate]
  );

  const remove = useCallback(
    (collaboratorId: string) =>
      mutate(async () => {
        const response = await fetch(`${base}/${collaboratorId}`, {
          method: "DELETE",
        });
        if (!response.ok) throw new Error(await readError(response));
        return true;
      }),
    [base, mutate]
  );

  return { collaborators, isOwner, isLoading, isBusy, error, invite, remove };
}
