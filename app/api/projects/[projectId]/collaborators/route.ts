import type { NextRequest } from "next/server";

import { enrichCollaborators } from "@/lib/collaborators";
import { prisma } from "@/lib/prisma";
import { getIdentity, getProjectRole } from "@/lib/project-access";
import { errorResponse, readJson } from "@/lib/project-api";

const MAX_COLLABORATORS = 50;
const MAX_EMAIL_LENGTH = 254;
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

/** Owners and collaborators can read the list. */
export async function GET(
  _request: NextRequest,
  ctx: RouteContext<"/api/projects/[projectId]/collaborators">
) {
  const identity = await getIdentity();
  if (!identity) return errorResponse("Unauthorized", 401);

  const { projectId } = await ctx.params;
  const role = await getProjectRole(identity, projectId);
  if (role === "missing") return errorResponse("Project not found", 404);
  if (role === "none") return errorResponse("Forbidden", 403);

  const rows = await prisma.projectCollaborator.findMany({
    where: { projectId },
    orderBy: { createdAt: "asc" },
    select: { id: true, email: true },
  });
  return Response.json({
    isOwner: role === "owner",
    collaborators: await enrichCollaborators(rows),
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
  const role = await getProjectRole(identity, projectId);
  if (role === "missing") return errorResponse("Project not found", 404);
  if (role !== "owner") return errorResponse("Forbidden", 403);

  const body = await readJson(request);
  const email = body === null ? null : parseEmail(body);
  if (!email) return errorResponse("`email` must be a valid email address", 400);
  if (email === identity.email) {
    return errorResponse("You already own this project", 400);
  }

  const count = await prisma.projectCollaborator.count({ where: { projectId } });
  if (count >= MAX_COLLABORATORS) {
    return errorResponse(
      `A project can have at most ${MAX_COLLABORATORS} collaborators`,
      400
    );
  }

  const existing = await prisma.projectCollaborator.findUnique({
    where: { projectId_email: { projectId, email } },
    select: { id: true },
  });
  if (existing) return errorResponse("Already a collaborator", 409);

  const row = await prisma.projectCollaborator.create({
    data: { projectId, email },
    select: { id: true, email: true },
  });
  const [collaborator] = await enrichCollaborators([row]);
  return Response.json({ collaborator }, { status: 201 });
}
