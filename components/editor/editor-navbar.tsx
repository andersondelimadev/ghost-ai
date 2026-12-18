import { UserButton } from "@clerk/nextjs";
import {
  PanelLeftClose,
  PanelLeftOpen,
  PanelRightClose,
  PanelRightOpen,
  Share2,
} from "lucide-react";

import { Button } from "@/components/ui/button";

interface EditorNavbarProps {
  isSidebarOpen: boolean;
  onToggleSidebar: () => void;
  /** Set inside a workspace; enables the project name and workspace actions. */
  projectName?: string;
  isAiSidebarOpen?: boolean;
  onToggleAiSidebar?: () => void;
  onShare?: () => void;
}

export function EditorNavbar({
  isSidebarOpen,
  onToggleSidebar,
  projectName,
  isAiSidebarOpen = false,
  onToggleAiSidebar,
  onShare,
}: EditorNavbarProps) {
  const SidebarIcon = isSidebarOpen ? PanelLeftClose : PanelLeftOpen;
  const AiSidebarIcon = isAiSidebarOpen ? PanelRightClose : PanelRightOpen;

  return (
    <header className="flex h-14 shrink-0 items-center border-b border-surface-border bg-surface px-3">
      <div className="flex flex-1 items-center justify-start gap-2">
        <Button
          variant="ghost"
          size="icon"
          className="rounded-xl"
          onClick={onToggleSidebar}
          aria-label={isSidebarOpen ? "Close sidebar" : "Open sidebar"}
          aria-expanded={isSidebarOpen}
        >
          <SidebarIcon />
        </Button>
      </div>
      <div className="flex min-w-0 flex-1 items-center justify-center gap-2">
        {projectName && (
          <h1 className="truncate text-sm font-medium text-copy-primary">
            {projectName}
          </h1>
        )}
      </div>
      <div className="flex flex-1 items-center justify-end gap-2">
        {projectName && (
          <>
            <Button
              variant="outline"
              size="sm"
              className="rounded-xl"
              onClick={onShare}
            >
              <Share2 data-icon="inline-start" />
              Share
            </Button>
            <Button
              variant="ghost"
              size="icon"
              // The AI panel only exists from `md` up, so the toggle does too.
              className="hidden rounded-xl md:inline-flex"
              onClick={onToggleAiSidebar}
              aria-label={
                isAiSidebarOpen ? "Close AI sidebar" : "Open AI sidebar"
              }
              aria-expanded={isAiSidebarOpen}
            >
              <AiSidebarIcon />
            </Button>
          </>
        )}
        <UserButton />
      </div>
    </header>
  );
}
