/** Same rem boundary as styles/storefront/responsive.css, including browser font preferences. */
export const storefrontMotionMedia = {
  wide: "(min-width: 64.0625rem)",
  compact: "(width < 64.0625rem)",
  motion: "(prefers-reduced-motion: no-preference)",
  reduce: "(prefers-reduced-motion: reduce)",
  fine: "(hover: hover) and (pointer: fine)",
} as const;
