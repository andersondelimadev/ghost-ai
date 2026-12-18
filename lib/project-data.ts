import { auth } from "@clerk/nextjs/server";

import { prisma } from "@/lib/prisma";
import { getIdentity } from "@/lib/project-access";
import type { Project } from "@/types/project";

/** Projects the signed-in user owns and projects shared with them as a collaborator. */
export async function getSidebarProjects(): Promise<{
  owned: Project[];
  shared: Project[];
}> {
  await auth.protect();
  const identity = await getIdentity();
  if (!identity) return { owned: [], shared: [] };
  const { userId, email } = identity;

  const [owned, shared] = await Promise.all([
    prisma.project.findMany({
      where: { ownerId: userId },
      orderBy: { createdAt: "desc" },
      select: { id: true, name: true },
    }),
    email
      ? prisma.project.findMany({
          where: {
            ownerId: { not: userId },
            collaborators: { some: { email } },
          },
          orderBy: { createdAt: "desc" },
          select: { id: true, name: true },
        })
      : [],
  ]);

  return {
    owned: owned.map((project) => ({ ...project, isOwned: true })),
    shared: shared.map((project) => ({ ...project, isOwned: false })),
  };
}
