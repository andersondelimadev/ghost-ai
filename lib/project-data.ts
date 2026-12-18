import { auth, currentUser } from "@clerk/nextjs/server";

import { prisma } from "@/lib/prisma";
import type { Project } from "@/types/project";

/**
 * Lowercased, verified email addresses of the signed-in user. Unverified
 * addresses are ignored so nobody can claim a shared project by adding
 * someone else's email to their account.
 */
async function getUserEmails() {
  const user = await currentUser();
  return (user?.emailAddresses ?? [])
    .filter((address) => address.verification?.status === "verified")
    .map((address) => address.emailAddress.toLowerCase());
}

/** Projects the signed-in user owns and projects shared with them as a collaborator. */
export async function getSidebarProjects(): Promise<{
  owned: Project[];
  shared: Project[];
}> {
  const { userId } = await auth.protect();
  const emails = await getUserEmails();

  const [owned, shared] = await Promise.all([
    prisma.project.findMany({
      where: { ownerId: userId },
      orderBy: { createdAt: "desc" },
      select: { id: true, name: true },
    }),
    prisma.project.findMany({
      where: {
        ownerId: { not: userId },
        collaborators: { some: { email: { in: emails } } },
      },
      orderBy: { createdAt: "desc" },
      select: { id: true, name: true },
    }),
  ]);

  return {
    owned: owned.map((project) => ({ ...project, isOwned: true })),
    shared: shared.map((project) => ({ ...project, isOwned: false })),
  };
}

/** A project the signed-in user owns or collaborates on, or null. */
export async function getAccessibleProject(projectId: string) {
  const { userId } = await auth.protect();
  const emails = await getUserEmails();

  return prisma.project.findFirst({
    where: {
      id: projectId,
      OR: [
        { ownerId: userId },
        { collaborators: { some: { email: { in: emails } } } },
      ],
    },
    select: { id: true, name: true },
  });
}
