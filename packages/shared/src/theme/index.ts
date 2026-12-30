export const colors = {
  forestGreen: "#123B32",
  electricLime: "#D9F36A",
  softIvory: "#F7F8F3",
  charcoal: "#202522",
  forestTint: "#E4ECE8",
  limeTint: "#F0F9C9",
  bodyMuted: "#4A524D",
  subtleText: "#8A918C",
  line: "#E2E6DC",
  success: "#1E9E5A",
  danger: "#D64545",
  info: "#2F6FED",
} as const;

export const typography = {
  fontFamily: '"Manrope", sans-serif',
  weights: {
    regular: 400,
    medium: 500,
    semiBold: 600,
    bold: 700,
    extraBold: 800,
  },
  sizes: {
    display: 32,
    h1: 24,
    h2: 20,
    h3: 17,
    body: 15,
    small: 13,
    caption: 11.5,
  },
  lineHeights: {
    display: 40,
    h1: 32,
    h2: 28,
    h3: 24,
    body: 22,
    small: 18,
    caption: 16,
  },
} as const;

export const spacing = {
  1: 4,
  2: 8,
  3: 12,
  4: 16,
  5: 20,
  6: 24,
  8: 32,
  10: 40,
  12: 48,
} as const;

export const radii = {
  small: 8,
  medium: 12,
  button: 14,
  card: 16,
  pill: 999,
} as const;

export const dimensions = {
  buttonHeight: 52,
  controlBorderWidth: 1,
} as const;
