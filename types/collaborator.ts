export interface Collaborator {
  id: string;
  email: string;
  /** Clerk display name; null when no Clerk user has this email. */
  name: string | null;
  /** Clerk avatar URL; null when no Clerk user has this email. */
  imageUrl: string | null;
}
