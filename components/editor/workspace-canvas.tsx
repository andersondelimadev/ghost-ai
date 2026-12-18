interface WorkspaceCanvasProps {
  projectName: string;
}

/** Placeholder for the future canvas; fills the space left by the sidebars. */
export function WorkspaceCanvas({ projectName }: WorkspaceCanvasProps) {
  return (
    <div className="flex flex-1 items-center justify-center bg-base text-sm text-copy-muted">
      Canvas for {projectName} coming soon
    </div>
  );
}
