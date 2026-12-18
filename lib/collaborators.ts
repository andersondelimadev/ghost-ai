import { clerkClient } from "@clerk/nextjs/server";

import type { Collaborator } from "@/types/collaborator";

interface CollaboratorRow {
  id: string;
  email: string;
}

/**
 * Adds the Clerk display name and avatar to collaborator rows. Collaborators
 * are stored by email only, so anyone without a Clerk user (or when Clerk is
 * unreachable) falls back to the email alone.
 */
export async function enrichCollaborators(
  rows: CollaboratorRow[]
): Promise<Collaborator[]> {
  const bare = rows.map((row) => ({ ...row, name: null, imageUrl: null }));
  if (rows.length === 0) return bare;

  try {
    const client = await clerkClient();
    const { data: users } = await client.users.getUserList({
      emailAddress: rows.map((row) => row.email),
      limit: rows.length,
    });

    // Only verified addresses count, so an unverified claim cannot lend a name or avatar.
    const byEmail = new Map<string, (typeof users)[number]>();
    for (const user of users) {
      for (const address of user.emailAddresses) {
        if (address.verification?.status === "verified") {
          byEmail.set(address.emailAddress.toLowerCase(), user);
        }
      }
    }

    return rows.map((row) => {
      const user = byEmail.get(row.email);
      if (!user) return { ...row, name: null, imageUrl: null };
      const name = [user.firstName, user.lastName].filter(Boolean).join(" ");
      return { ...row, name: name || null, imageUrl: user.imageUrl || null };
    });
  } catch {
    return bare;
  }
}
