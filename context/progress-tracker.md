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
- 06 Project APIs: `GET/POST /api/projects` and `PATCH/DELETE /api/projects/[projectId]`, helpers in `lib/project-api.ts`. Owner checks return 403, missing projects 404, unauthenticated 401. Verified against the dev server and database; UI not wired.
- 07 Wire Editor Home: `app/editor/layout.tsx` fetches owned and shared projects server-side (`lib/project-data.ts`) behind Suspense; `hooks/use-project-actions.ts` calls the API and refreshes or navigates; `/editor/[projectId]` is a placeholder workspace. Project ID = room ID = slug + short suffix, sent as `id` to `POST /api/projects`. Mock data removed. Verified in the browser. Security review applied: only verified Clerk emails grant shared access, `name` capped at 100 chars, JSON-only bodies, owner-scoped update/delete, random room-ID suffix from `crypto.getRandomValues`.
- 08 Editor Workspace Shell: `/editor/[roomId]` (server component) checks identity and access via `lib/project-access.ts` and shows `AccessDenied` for missing or unauthorized projects. `EditorShell` shows the project name, an inert Share button and an AI sidebar toggle inside a workspace, highlights the current room in `ProjectSidebar` and renders `AiSidebar` and `WorkspaceCanvas` placeholders. Shared access now uses the verified primary email only. Verified in the browser.
- 09 Share Dialog: `GET/POST /api/projects/[projectId]/collaborators` and `DELETE .../collaborators/[collaboratorId]` (invite and remove are owner-only, list is owner or collaborator), Clerk name/avatar enrichment in `lib/collaborators.ts` (verified emails only, email-only fallback), `useCollaborators` hook and `ShareDialog` opened from the navbar Share button, with a `Copied!` link button. No local user table. Verified in the browser as owner and as collaborator. CodeRabbit review fixes: invites run in a serializable transaction (owner check, exact 50 cap, duplicates as 409, retries on `TransactionWriteConflict`), the roster is read in one snapshot with its authorization, removal is bound to the owner in the same statement, `readJson` compares the exact media type, and `useCollaborators` refetches after each mutation so a stale load cannot overwrite it.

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

- With the `pg` driver adapter, serialization conflicts arrive as `DriverAdapterError` (`TransactionWriteConflict`), not Prisma code `P2034`; check both. `relationLoadStrategy` no longer exists in Prisma 7.
- CodeRabbit does not review automatically on repos under 10 stars: comment `@coderabbitai review` on the PR.

- `cacheComponents` is on: anything reading Clerk auth or other runtime data must sit under a `<Suspense>` boundary or `next build` fails with a prerender error. `app/editor/layout.tsx` wraps the shell for that reason. Run `npx next typegen` if `PageProps`/`RouteContext` types are missing.

- `/api` is excluded from `auth.protect()` in `proxy.ts` (it answers 404 to unauthenticated API calls); every API handler must call `getUserId()` from `lib/project-api.ts` and return 401 itself.

- Prisma is v7 with the `prisma7` CLI (`@prisma/prisma7`) and `prisma7.config.ts`; `npx prisma` pulls Prisma 8, which does not match the installed client. The schema is a folder (`schema: "prisma"`). Run `npx prisma7 generate` after install, since `app/generated/prisma` is gitignored. `migrate dev` does not generate the client.

- `.env.local` needs `NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in` and `NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up` besides the two Clerk keys.
- If the dev server reloads pages in a loop ("HMR hash mismatch"), stop it, delete `.next/dev` and start it again.

- Generated `components/ui/*` files are unmodified. Apply the radius scale from `ui-context.md` through `className` in app-level components.
- Build editor dialogs on `components/editor/editor-dialog.tsx`. `EditorShell` owns the sidebar open state; pages under `/editor` render inside it.
