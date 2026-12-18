import type { NextRequest } from "next/server";

import { prisma } from "@/lib/prisma";
import { getIdentity, getProjectRole } from "@/lib/project-access";
import { errorResponse } from "@/lib/project-api";

/** Only the owner can remove a collaborator. */
export async function DELETE(
  _request: NextRequest,
  ctx: RouteContext<"/api/projects/[projectId]/collaborators/[collaboratorId]">
) {
  const identity = await getIdentity();
  if (!identity) return errorResponse("Unauthorized", 401);

  const { projectId, collaboratorId } = await ctx.params;
  const role = await getProjectRole(identity, projectId);
  if (role === "missing") return errorResponse("Project not found", 404);
  if (role !== "owner") return errorResponse("Forbidden", 403);

  // Scoped by project so an ID from another project can never be removed here.
  const { count } = await prisma.projectCollaborator.deleteMany({
    where: { id: collaboratorId, projectId },
  });
  if (count === 0) return errorResponse("Collaborator not found", 404);
  return Response.json({ id: collaboratorId });
}
