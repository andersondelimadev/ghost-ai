import { notFound } from "next/navigation";

import { getAccessibleProject } from "@/lib/project-data";

export default async function WorkspacePage({
  params,
}: PageProps<"/editor/[projectId]">) {
  const { projectId } = await params;
  const project = await getAccessibleProject(projectId);
  if (!project) notFound();

  return (
    <div className="flex flex-1 items-center justify-center text-copy-muted">
      {project.name}
    </div>
  );
}
