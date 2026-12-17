import { dark } from "@clerk/ui/themes";
import type { ComponentProps } from "react";
import type { ClerkProvider } from "@clerk/nextjs";

/** Clerk's dark theme, recolored with the tokens from app/globals.css. */
export const clerkAppearance: ComponentProps<
  typeof ClerkProvider
>["appearance"] = {
  theme: dark,
  variables: {
    colorPrimary: "var(--accent-primary)",
    colorPrimaryForeground: "var(--bg-base)",
    colorDanger: "var(--state-error)",
    colorSuccess: "var(--state-success)",
    colorWarning: "var(--state-warning)",
    colorNeutral: "var(--text-primary)",
    colorForeground: "var(--text-primary)",
    colorMuted: "var(--bg-subtle)",
    colorMutedForeground: "var(--text-muted)",
    colorBackground: "var(--bg-surface)",
    colorInput: "var(--bg-elevated)",
    colorInputForeground: "var(--text-primary)",
    colorBorder: "var(--border-subtle)",
    colorRing: "var(--accent-primary)",
    colorShadow: "var(--bg-base)",
    colorModalBackdrop: "var(--bg-base)",
    fontFamily: "var(--font-geist-sans)",
    fontFamilyButtons: "var(--font-geist-sans)",
    fontFamilyMono: "var(--font-geist-mono)",
    borderRadius: "var(--radius)",
    fontSize: "0.875rem",
  },
  options: {
    socialButtonsVariant: "blockButton",
  },
  elements: {
    dividerLine: { background: "var(--border-default)" },
    cardBox: { border: "1px solid var(--border-default)" },
    // One full-width button per row instead of a side-by-side grid.
    socialButtons: { gridTemplateColumns: "1fr" },
    socialButtonsBlockButton: {
      // Clerk styles this button with shadows, so a plain `border` loses.
      border: "1px solid var(--border-default) !important",
      paddingBlock: "0.625rem",
    },
  },
};

/** Clerk shortens social button labels when there are several providers. */
export const clerkLocalization = {
  socialButtonsBlockButtonManyInView: "Continue with {{provider|titleize}}",
} as const;
