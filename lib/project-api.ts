import { auth } from "@clerk/nextjs/server";

import { prisma } from "@/lib/prisma";

export function errorResponse(message: string, status: number) {
  return Response.json({ error: message }, { status });
}

/** Clerk user ID of the caller, or null when unauthenticated. */
export async function getUserId() {
  const { userId } = await auth();
  return userId;
}

export const MAX_NAME_LENGTH = 100;

/** Parses an optional string `name` from an unknown JSON body. */
export function parseName(body: unknown): { name?: string; invalid: boolean } {
  if (body === null || typeof body !== "object" || !("name" in body)) {
    return { invalid: false };
  }
  if (typeof body.name !== "string") return { invalid: true };
  const name = body.name.trim();
  if (name.length > MAX_NAME_LENGTH) return { invalid: true };
  return { name: name || undefined, invalid: false };
}

/** Reads a JSON body; undefined when empty, null when malformed or not sent as JSON. */
export async function readJson(request: Request): Promise<unknown> {
  const text = await request.text();
  if (!text) return undefined;
  // Rejecting other content types blocks cross-site "simple" requests (text/plain forms).
  const mediaType = request.headers.get("content-type")?.split(";")[0];
  if (mediaType?.trim().toLowerCase() !== "application/json") return null;
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

/** Loads a project and checks that `userId` owns it: 404 when missing, 403 otherwise. */
export async function findOwnedProject(projectId: string, userId: string) {
  const project = await prisma.project.findUnique({
    where: { id: projectId },
  });
  if (!project) return { error: errorResponse("Project not found", 404) };
  if (project.ownerId !== userId) {
    return { error: errorResponse("Forbidden", 403) };
  }
  return { project };
}

const PROJECT_ID_PATTERN = /^[a-z0-9-]{1,100}$/;

/** Reads an optional client-chosen project ID (the Liveblocks room ID). */
export function parseId(body: unknown): { id?: string; invalid: boolean } {
  if (body === null || typeof body !== "object" || !("id" in body)) {
    return { invalid: false };
  }
  if (typeof body.id !== "string" || !PROJECT_ID_PATTERN.test(body.id)) {
    return { invalid: true };
  }
  return { id: body.id, invalid: false };
}
