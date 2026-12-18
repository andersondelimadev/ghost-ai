import { auth, currentUser } from "@clerk/nextjs/server";

import { prisma } from "@/lib/prisma";

export interface Identity {
  userId: string;
  /** Lowercased primary email, only when Clerk has verified it. */
  email: string | null;
}

/** Current Clerk identity, or null when signed out. */
export async function getIdentity(): Promise<Identity | null> {
  const { userId } = await auth();
  if (!userId) return null;

  const user = await currentUser();
  const primary = user?.primaryEmailAddress;
  // Unverified addresses never grant access to shared projects.
  const email =
    primary?.verification?.status === "verified"
      ? primary.emailAddress.toLowerCase()
      : null;
  return { userId, email };
}

/** Prisma filter matching projects the identity owns or collaborates on. */
export function accessFilter({ userId, email }: Identity) {
  return {
    OR: [
      { ownerId: userId },
      ...(email ? [{ collaborators: { some: { email } } }] : []),
    ],
  };
}

/** The project when the identity owns it or is a collaborator, otherwise null. */
export async function getAccessibleProject(
  identity: Identity,
  projectId: string
) {
  return prisma.project.findFirst({
    where: { id: projectId, ...accessFilter(identity) },
    select: { id: true, name: true },
  });
}

export type ProjectRole = "owner" | "collaborator" | "none" | "missing";

/** How the identity relates to a project: owner, collaborator, no access, or no such project. */
export async function getProjectRole(
  identity: Identity,
  projectId: string
): Promise<ProjectRole> {
  const project = await prisma.project.findUnique({
    where: { id: projectId },
    select: {
      ownerId: true,
      // An empty email never matches, so unverified users get no collaborator access.
      collaborators: {
        where: { email: identity.email ?? "" },
        select: { id: true },
      },
    },
  });
  if (!project) return "missing";
  if (project.ownerId === identity.userId) return "owner";
  return project.collaborators.length > 0 ? "collaborator" : "none";
}
