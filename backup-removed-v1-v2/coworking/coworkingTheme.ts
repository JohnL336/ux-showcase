import { createTheme } from '@mui/material/styles';

// All the colours and shapes of the coworking pages live in this file.
// Style: warm off-white page, black headings, orange accent, square corners.

export const ACCENT = '#ff7a45'; // bright orange, for lines and decoration only

const coworkingTheme = createTheme({
  palette: {
    // A deeper orange than ACCENT, so white text on buttons stays readable.
    primary: { main: '#c7470f', dark: '#a53908', contrastText: '#ffffff' },
    secondary: { main: '#1f1f22', contrastText: '#ffffff' },
    success: { main: '#1e7a46' },
    warning: { main: '#8a5a00' },
    error: { main: '#b3261e' },
    background: { default: '#f4f3f1', paper: '#ffffff' },
    text: { primary: '#1f1f22', secondary: '#66666c' },
    divider: '#e3e1dd',
  },
  typography: {
    fontFamily: 'Inter, sans-serif',
    h1: { fontSize: 'clamp(2rem, 1.4rem + 2.4vw, 3rem)', fontWeight: 700, lineHeight: 1.15, letterSpacing: '-0.02em' },
    h2: { fontSize: 20, fontWeight: 700, lineHeight: 1.35, letterSpacing: '-0.01em' },
    h3: { fontSize: 15, fontWeight: 700, lineHeight: 1.45 },
    body1: { fontSize: 14, lineHeight: 1.6 },
    body2: { fontSize: 13, lineHeight: 1.6 },
    caption: { fontSize: 12, lineHeight: 1.5 },
    button: { fontSize: 14, fontWeight: 600, textTransform: 'none' },
  },
  shape: { borderRadius: 4 }, // corner style: subtle,
  components: {
    MuiButton: {
      defaultProps: { disableElevation: true },
      // Button labels stay on one line.
      styleOverrides: { root: { whiteSpace: 'nowrap', flexShrink: 0 }, sizeLarge: { paddingTop: 12, paddingBottom: 12 } },
    },
    // Outer papers use double the main corner size.
    MuiCard: { defaultProps: { elevation: 0 }, styleOverrides: { root: ({ theme }) => ({ borderRadius: Number(theme.shape.borderRadius) * 2 }) } },
    MuiDialog: { styleOverrides: { paper: ({ theme }) => ({ borderRadius: Number(theme.shape.borderRadius) * 2 }) } },
    MuiChip: { styleOverrides: { root: { fontWeight: 500 } } },
    MuiToggleButtonGroup: { defaultProps: { color: 'primary' } },
    MuiToggleButton: {
      styleOverrides: {
        root: ({ theme }) => ({
          textTransform: 'none',
          whiteSpace: 'nowrap',
          '&.Mui-selected, &.Mui-selected:hover': { backgroundColor: theme.palette.primary.main, color: theme.palette.primary.contrastText },
        }),
      },
    },
    MuiDialogTitle: { styleOverrides: { root: { fontSize: 22, fontWeight: 700 } } },
    MuiTableCell: { styleOverrides: { root: ({ theme }) => ({ borderColor: theme.palette.divider, paddingTop: 10, paddingBottom: 10 }) } },
  },
});

export default coworkingTheme;
