# Progress Tracker

Update this file whenever the current phase, active feature, or implementation state changes.

## Current Phase

- Foundation

## Current Goal

- Awaiting the next feature spec.

## Completed

- 01 Design System: shadcn/ui (`base-nova`, Base UI), Button, Card, Dialog, Input, Tabs, Textarea, ScrollArea, `lucide-react`, `lib/utils.ts`, dark theme in `app/globals.css`.
- 02 Editor Chrome: `EditorNavbar`, floating `ProjectSidebar` and the `EditorDialog` pattern in `components/editor/`. Mounted by `app/editor/layout.tsx` at `/editor`.

## In Progress

- None.

## Next Up

- Add the next planned feature unit here.

## Open Questions

- Add unresolved product or implementation questions here.

## Architecture Decisions

- The app is dark only: `<html>` carries the `dark` class so shadcn `dark:` variants apply, and shadcn variables map onto the tokens in `ui-context.md`.
- `cn()` comes from the `cn` package (shadcn's replacement for `clsx` + `tailwind-merge`); `lib/utils.ts` re-exports it.
- `bg-base` is a custom `@utility`, not a `--color-base` theme token, which would turn the `text-base` font size into a text color.

## Session Notes

- Generated `components/ui/*` files are unmodified. Apply the radius scale from `ui-context.md` through `className` in app-level components.
- Build editor dialogs on `components/editor/editor-dialog.tsx`. `EditorShell` owns the sidebar open state; pages under `/editor` render inside it.
