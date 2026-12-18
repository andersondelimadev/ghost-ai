import { Sparkles } from "lucide-react";

/** Placeholder for the future AI chat. */
export function AiSidebar() {
  return (
    <aside
      aria-label="AI assistant"
      className="hidden w-80 shrink-0 flex-col border-l border-surface-border bg-surface md:flex"
    >
      <div className="flex items-center gap-2 border-b border-surface-border px-4 py-3">
        <Sparkles className="size-4 text-ai-text" aria-hidden="true" />
        <h2 className="text-sm font-medium text-copy-primary">AI assistant</h2>
      </div>
      <div className="flex flex-1 items-center justify-center px-6 text-center text-sm text-copy-muted">
        AI chat coming soon
      </div>
    </aside>
  );
}
