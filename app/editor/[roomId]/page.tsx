import { redirect } from "next/navigation";

import { AccessDenied } from "@/components/editor/access-denied";
import { WorkspaceCanvas } from "@/components/editor/workspace-canvas";
import { getAccessibleProject, getIdentity } from "@/lib/project-access";

export default async function WorkspacePage({
  params,
}: PageProps<"/editor/[roomId]">) {
  const { roomId } = await params;

  const identity = await getIdentity();
  if (!identity) redirect("/sign-in");

  // Missing and unauthorized projects look the same to the user.
  const project = await getAccessibleProject(identity, roomId);
  if (!project) return <AccessDenied />;

  return <WorkspaceCanvas projectName={project.name} />;
}
