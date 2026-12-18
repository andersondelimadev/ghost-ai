import type { NextRequest } from "next/server";

import { Prisma } from "@/app/generated/prisma/client";
import { enrichCollaborators } from "@/lib/collaborators";
import { prisma } from "@/lib/prisma";
import { getIdentity } from "@/lib/project-access";
import { errorResponse, readJson } from "@/lib/project-api";

const MAX_COLLABORATORS = 50;
const MAX_EMAIL_LENGTH = 254;
const MAX_ATTEMPTS = 6;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function parseEmail(body: unknown): string | null {
  if (body === null || typeof body !== "object" || !("email" in body)) {
    return null;
  }
  if (typeof body.email !== "string") return null;
  const email = body.email.trim().toLowerCase();
  if (email.length > MAX_EMAIL_LENGTH || !EMAIL_PATTERN.test(email)) {
    return null;
  }
  return email;
}

/** Matches both Prisma error codes and the driver adapter's error kinds. */
function hasErrorKind(error: unknown, code: string, kind: string) {
  if (typeof error !== "object" || error === null) return false;
  if ("code" in error && error.code === code) return true;
  const cause = "cause" in error ? error.cause : undefined;
  if (typeof cause === "object" && cause !== null && "kind" in cause) {
    if (cause.kind === kind) return true;
  }
  return error instanceof Error && error.message.includes(kind);
}

const isUniqueViolation = (error: unknown) =>
  hasErrorKind(error, "P2002", "UniqueConstraintViolation");
const isSerializationConflict = (error: unknown) =>
  hasErrorKind(error, "P2034", "TransactionWriteConflict");

type InviteResult =
  | { kind: "missing" | "forbidden" | "full" | "exists" | "busy" }
  | { kind: "created"; row: { id: string; email: string } };

/**
 * Checks ownership, the cap and duplicates, and inserts, all in one
 * serializable transaction. That ties the grant to the very project row that
 * was authorized (a deleted and re-created ID cannot receive it) and keeps the
 * cap exact under concurrent invites.
 */
async function inviteCollaborator(
  userId: string,
  projectId: string,
  email: string
): Promise<InviteResult> {
  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt += 1) {
    try {
      return await prisma.$transaction(
        async (tx): Promise<InviteResult> => {
          const project = await tx.project.findUnique({
            where: { id: projectId },
            select: { ownerId: true },
          });
          if (!project) return { kind: "missing" };
          if (project.ownerId !== userId) return { kind: "forbidden" };

          const count = await tx.projectCollaborator.count({
            where: { projectId },
          });
          if (count >= MAX_COLLABORATORS) return { kind: "full" };

          const existing = await tx.projectCollaborator.findUnique({
            where: { projectId_email: { projectId, email } },
            select: { id: true },
          });
          if (existing) return { kind: "exists" };

          const row = await tx.projectCollaborator.create({
            data: { projectId, email },
            select: { id: true, email: true },
          });
          return { kind: "created", row };
        },
        { isolationLevel: Prisma.TransactionIsolationLevel.Serializable }
      );
    } catch (error) {
      if (isUniqueViolation(error)) return { kind: "exists" };
      // A concurrent write conflicted with this transaction: back off and retry.
      if (!isSerializationConflict(error)) throw error;
      await new Promise((resolve) => setTimeout(resolve, 20 + Math.random() * 80));
    }
  }
  return { kind: "busy" };
}

/** Owners and collaborators can read the list. */
export async function GET(
  _request: NextRequest,
  ctx: RouteContext<"/api/projects/[projectId]/collaborators">
) {
  const identity = await getIdentity();
  if (!identity) return errorResponse("Unauthorized", 401);

  const { projectId } = await ctx.params;
  // One snapshot: the roster that is returned is the roster that was authorized.
  const project = await prisma.$transaction(
    (tx) =>
      tx.project.findUnique({
        where: { id: projectId },
        select: {
          ownerId: true,
          collaborators: {
            orderBy: { createdAt: "asc" },
            select: { id: true, email: true },
          },
        },
      }),
    { isolationLevel: Prisma.TransactionIsolationLevel.RepeatableRead }
  );
  if (!project) return errorResponse("Project not found", 404);

  const isOwner = project.ownerId === identity.userId;
  const isCollaborator =
    identity.email !== null &&
    project.collaborators.some(
      (collaborator) => collaborator.email === identity.email
    );
  if (!isOwner && !isCollaborator) return errorResponse("Forbidden", 403);

  return Response.json({
    isOwner,
    collaborators: await enrichCollaborators(project.collaborators),
  });
}

/** Only the owner can invite. */
export async function POST(
  request: NextRequest,
  ctx: RouteContext<"/api/projects/[projectId]/collaborators">
) {
  const identity = await getIdentity();
  if (!identity) return errorResponse("Unauthorized", 401);

  const { projectId } = await ctx.params;

  const body = await readJson(request);
  const email = body === null ? null : parseEmail(body);
  if (!email) return errorResponse("`email` must be a valid email address", 400);
  if (email === identity.email) {
    return errorResponse("You already own this project", 400);
  }

  const result = await inviteCollaborator(identity.userId, projectId, email);
  switch (result.kind) {
    case "missing":
      return errorResponse("Project not found", 404);
    case "forbidden":
      return errorResponse("Forbidden", 403);
    case "full":
      return errorResponse(
        `A project can have at most ${MAX_COLLABORATORS} collaborators`,
        400
      );
    case "exists":
      return errorResponse("Already a collaborator", 409);
    case "busy":
      return errorResponse("Too many concurrent changes, please retry", 409);
    case "created": {
      const [collaborator] = await enrichCollaborators([result.row]);
      return Response.json({ collaborator }, { status: 201 });
    }
  }
}
