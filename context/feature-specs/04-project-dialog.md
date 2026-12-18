## Goal

Build the `editor` home screen and add project dialogs/sidebar actions. No API calls or persistence yet.

## Editor Home

Reuse the existing editor layout. Do not modify the navbar or sidebar behavior.

In the center of the page, add:

- Heading: `Creeate a project or open an existing one`
- description: `Start a new architecture workspace, or choose a project from the sidebar.`
- `New Projct` button witha PLUS icon

Keep the layout minimal, Do not wrap this content in cards.

Clicking `New Project`should open the Create Project dialog.

## Dialogs

### Create Project

- Project name input
- Live slug preview based on the name
- preview updates as the users types

### Rename Project

- prefilled project name input
- current project name shown in the description
- input auto-focuses
- Enter submits

### Delete Project

- Destructive confirmation only
- no input
- confirm button uses destructive styling

## Sidebar

Add project item actions:

- Rename
- Delete

Show actions only for owned projects.

Hide actions for shared/collaborator projects.

On Mobile:

- tapping outside the sidebar closes it
- add a backdrop scrim

## Implementation

Create a dedicated hook to manage:

- dialog state
- form state
- loading state

Wire:

- editor home `NNew Project` -> Create dialog
- sidebar create -> create dialog
- sidebar rename -> rename dialog
- sidebar delete -> Delete dialog

Use mock project data only. Do not add API calls or persistente

## Check When Done

- sidebar actions are wired
- slug preview works
- no TypeScript errors
- no lint errors
