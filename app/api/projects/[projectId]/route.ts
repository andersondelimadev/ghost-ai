import type { NextRequest } from "next/server";

import { prisma } from "@/lib/prisma";
import {
  errorResponse,
  findOwnedProject,
  getUserId,
  MAX_NAME_LENGTH,
  parseName,
  readJson,
} from "@/lib/project-api";

export async function PATCH(
  request: NextRequest,
  ctx: RouteContext<"/api/projects/[projectId]">
) {
  const userId = await getUserId();
  if (!userId) return errorResponse("Unauthorized", 401);

  const { projectId } = await ctx.params;
  const { error } = await findOwnedProject(projectId, userId);
  if (error) return error;

  const body = await readJson(request);
  if (body === null) return errorResponse("Invalid JSON body", 400);

  const { name, invalid } = parseName(body);
  if (!name || invalid) {
    return errorResponse(
      `\`name\` must be a non-empty string of at most ${MAX_NAME_LENGTH} characters`,
      400
    );
  }

  // Scoped by owner as well, so a race can never touch someone else's project.
  const project = await prisma.project.update({
    where: { id: projectId, ownerId: userId },
    data: { name },
  });
  return Response.json({ project });
}

export async function DELETE(
  _request: NextRequest,
  ctx: RouteContext<"/api/projects/[projectId]">
) {
  const userId = await getUserId();
  if (!userId) return errorResponse("Unauthorized", 401);

  const { projectId } = await ctx.params;
  const { error } = await findOwnedProject(projectId, userId);
  if (error) return error;

  await prisma.project.delete({ where: { id: projectId, ownerId: userId } });
  return Response.json({ id: projectId });
}
