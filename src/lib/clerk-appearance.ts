import { dark, experimental_createTheme } from "@clerk/themes";

const radius = "var(--radius-lg)";
const maxHeight = "min(720px, calc(100dvh - 2rem))";
const fontSans = '"Figtree", ui-sans-serif, system-ui, sans-serif';
const fontDisplay = '"Outfit", ui-sans-serif, system-ui, sans-serif';

/** Rounded box that clips its children (fixes square corners bleeding through). */
const clipped = { borderRadius: radius, overflow: "hidden" } as const;
const column = { display: "flex", flexDirection: "column" } as const;
const scrollable = {
  flex: "1 1 auto",
  minHeight: 0,
  overflowY: "auto",
  overflowX: "hidden",
} as const;
/** Dark brand icons that are unreadable on the dark theme. */
const inverted = { filter: "invert(1)" } as const;

/** Clerk appearance aligned with SportStream's Charcoal & Ember design system. */
export const clerkAppearance = experimental_createTheme({
  name: "sportstream",
  baseTheme: dark,
  layout: {
    unsafe_disableDevelopmentModeWarnings: true,
  },
  variables: {
    colorBackground: "var(--card)",
    colorDanger: "var(--destructive)",
    colorForeground: "var(--foreground)",
    colorInput: "var(--input)",
    colorInputForeground: "var(--foreground)",
    colorModalBackdrop: "oklch(0 0 0 / 0.72)",
    colorMuted: "var(--muted)",
    colorMutedForeground: "var(--muted-foreground)",
    colorNeutral: "var(--foreground)",
    colorPrimary: "var(--primary)",
    colorPrimaryForeground: "var(--primary-foreground)",
    colorRing: "var(--ring)",
    borderRadius: radius,
    fontFamily: fontSans,
    fontFamilyButtons: fontSans,
  },
  elements: {
    rootBox: { maxHeight },
    cardBox: {
      ...clipped,
      maxHeight,
      isolation: "isolate",
      boxShadow: "var(--shadow-card)",
      border: "1px solid var(--border)",
    },
    card: { ...clipped, ...column, maxHeight },
    modalContent: {
      ...clipped,
      ...column,
      maxHeight,
      backgroundColor: "var(--card)",
      border: "none",
    },
    scrollBox: scrollable,
    pageScrollBox: scrollable,
    navbar: {
      overflow: "hidden",
      backgroundColor: "var(--card)",
      borderTopLeftRadius: radius,
      borderBottom: "1px solid var(--border)",
      marginRight: "0",
    },
    navbarButton: { color: "var(--foreground)" },
    headerTitle: { fontFamily: fontDisplay, fontWeight: "600" },
    formFieldInput: {
      backgroundColor: "var(--input)",
      borderColor: "var(--border)",
      color: "var(--foreground)",
    },
    formButtonPrimary: {
      backgroundColor: "var(--primary)",
      color: "var(--primary-foreground)",
      boxShadow: "none",
    },
    socialButtonsBlockButton: {
      backgroundColor: "var(--secondary)",
      border: "1px solid var(--border)",
      color: "var(--foreground)",
    },
    dividerLine: { backgroundColor: "var(--border)" },
    dividerText: { color: "var(--muted-foreground)" },
    footerActionLink: { color: "var(--primary)" },
    userButtonPopoverCard: {
      ...clipped,
      backgroundColor: "var(--popover)",
      border: "1px solid var(--border)",
      boxShadow: "var(--shadow-card)",
    },
    userButtonPopoverActionButton: { color: "var(--foreground)" },
    userButtonPopoverActionButtonIcon: { color: "var(--muted-foreground)" },
    userPreviewMainIdentifier: { fontFamily: fontDisplay },
    providerIcon__apple: inverted,
    providerIcon__github: inverted,
    providerIcon__okx_wallet: inverted,
    providerIcon__vercel: inverted,
  },
});
