import { FileText, Share2, Sparkles } from "lucide-react";

const features = [
  {
    icon: Sparkles,
    title: "AI Architecture Generation",
    description:
      "Describe your system, AI maps it to nodes and edges on a live canvas.",
  },
  {
    icon: Share2,
    title: "Real-time Collaboration",
    description:
      "Live cursors, presence indicators, and shared node editing across your team.",
  },
  {
    icon: FileText,
    title: "Instant Spec Generation",
    description:
      "Export a complete Markdown technical spec directly from the canvas graph.",
  },
];

export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="grid min-h-dvh flex-1 lg:grid-cols-2">
      <aside className="hidden flex-col justify-between gap-10 border-r border-surface-border bg-surface p-12 lg:flex">
        <div className="flex items-center gap-3">
          <span className="size-6 rounded-sm bg-brand" aria-hidden="true" />
          <span className="text-base font-semibold text-copy-primary">
            Ghost AI
          </span>
        </div>

        <div className="max-w-md">
          <p className="max-w-xs text-2xl font-semibold text-copy-primary">
            Design systems at the speed of thought.
          </p>
          <p className="mt-4 text-sm leading-relaxed text-copy-muted">
            Describe your architecture in plain English. Ghost AI maps it to a
            shared canvas your whole team can refine in real time.
          </p>
          <ul className="mt-10 flex flex-col gap-6">
            {features.map(({ icon: Icon, title, description }) => (
              <li key={title} className="flex gap-4">
                <span className="flex size-5 shrink-0 items-center justify-center rounded-sm border border-surface-border bg-accent-dim text-brand">
                  <Icon className="size-3" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-sm font-medium text-copy-secondary">
                    {title}
                  </p>
                  <p className="mt-1 text-xs text-copy-muted">{description}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <p className="text-xs text-copy-muted">
          © 2026 Ghost AI. All rights reserved.
        </p>
      </aside>
      <main className="flex items-center justify-center p-4">{children}</main>
    </div>
  );
}
