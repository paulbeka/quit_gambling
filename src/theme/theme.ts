import { MD3LightTheme } from "react-native-paper";

export const colors = {
  navy: "#102331",
  navyDeep: "#071821",
  offWhite: "#F7F3EA",
  surface: "#FFFCF5",
  surfaceMuted: "#EFE8DC",
  green: "#6BA57B",
  greenDark: "#3F7254",
  sage: "#DCE8DC",
  ink: "#18262F",
  muted: "#69767C",
  line: "#D9D2C5",
  amber: "#C99A4E",
  blue: "#6C8EA4",
  danger: "#9F4B4B",
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
};

export const reclaimTheme = {
  ...MD3LightTheme,
  roundness: 8,
  colors: {
    ...MD3LightTheme.colors,
    primary: colors.greenDark,
    onPrimary: colors.surface,
    secondary: colors.blue,
    background: colors.offWhite,
    surface: colors.surface,
    surfaceVariant: colors.surfaceMuted,
    outline: colors.line,
    onSurface: colors.ink,
    onSurfaceVariant: colors.muted,
    error: colors.danger,
  },
};
