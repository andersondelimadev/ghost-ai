# Progress Tracker

Update this file whenever the current phase, active feature, or implementation state changes.

## Current Phase

- Foundation

## Current Goal

- Awaiting the next feature spec.

## Completed

- 01 Design System: shadcn/ui (`base-nova`, Base UI), Button, Card, Dialog, Input, Tabs, Textarea, ScrollArea, `lucide-react`, `lib/utils.ts`, dark theme in `app/globals.css`.
- 02 Editor Chrome: `EditorNavbar`, floating `ProjectSidebar` and the `EditorDialog` pattern in `components/editor/`. Mounted by `app/editor/layout.tsx` at `/editor`.
- 03 Auth: `ClerkProvider` (dark theme on app CSS variables), sign-in and sign-up pages, `proxy.ts` protection, `/` redirects, `UserButton` in the editor navbar. Verified signed out; the signed-in flow still needs a manual check.
- 04 Project Dialog: `/editor` home, create/rename/delete dialogs (`components/editor/project-dialogs.tsx`), `hooks/use-project-dialogs.ts`, sidebar rename/delete actions for owned projects only, mobile scrim. Mock data in `lib/mock-projects.ts`; no API or persistence. Verified in the browser except the mobile scrim. Review fixes: loading state always resets, slugs are unique (suffix `-2`, fallback `project`) and kept on rename, scrim starts below the navbar.
- 05 Prisma: `prisma/models/project.prisma` (`Project`, `ProjectCollaborator`, `ProjectStatus`), cached client in `lib/prisma.ts` (Accelerate for `prisma+postgres://`, otherwise `@prisma/adapter-pg`), migration `init` applied. `npm run build` passes.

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

- Route protection lives in `proxy.ts`: every path is protected except the sign-in and sign-up URLs. It does not use the deprecated `createRouteMatcher`. Clerk recommends also calling `auth.protect()` in pages and route handlers that read or change data; do so when those are added.

- Auth pages follow a reference screenshot (icon feature list, copyright footer, full-width social buttons, Clerk's default button gradient), which replaces the text-only list and no-gradient rules in `03-auth.md`.

## Session Notes

- Prisma is v7 with the `prisma7` CLI (`@prisma/prisma7`) and `prisma7.config.ts`; `npx prisma` pulls Prisma 8, which does not match the installed client. The schema is a folder (`schema: "prisma"`). Run `npx prisma7 generate` after install, since `app/generated/prisma` is gitignored. `migrate dev` does not generate the client.

- `.env.local` needs `NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in` and `NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up` besides the two Clerk keys.
- If the dev server reloads pages in a loop ("HMR hash mismatch"), stop it, delete `.next/dev` and start it again.

- Generated `components/ui/*` files are unmodified. Apply the radius scale from `ui-context.md` through `className` in app-level components.
- Build editor dialogs on `components/editor/editor-dialog.tsx`. `EditorShell` owns the sidebar open state; pages under `/editor` render inside it.
