"use client";

import { createContext, useContext } from "react";

interface EditorActions {
  openCreateProject: () => void;
}

const EditorActionsContext = createContext<EditorActions | null>(null);

export const EditorActionsProvider = EditorActionsContext.Provider;

/** Actions owned by `EditorShell`, for pages rendered inside it. */
export function useEditorActions(): EditorActions {
  const actions = useContext(EditorActionsContext);
  if (!actions) {
    throw new Error("useEditorActions must be used inside EditorShell");
  }
  return actions;
}
