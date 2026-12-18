import { createTheme } from '@mui/material/styles';

// All the colours and shapes of the dinner bill page live in this file.
declare module '@mui/material/styles' {
  interface Palette {
    dinnerTints: DinnerTints;
  }
  interface PaletteOptions {
    dinnerTints?: DinnerTints;
  }
}

// The soft background colours.
interface DinnerTints {
  butter: string;
  lavender: string;
  mint: string;
  peach: string;
  grey: string;
}

const ink = '#222225';
const muted = '#5c5b66';
const line = '#e9e9ec';

// Phones are anything narrower than this.
const phone = '@media (max-width:599.95px)';

const splitTheme = createTheme({
  palette: {
    primary: { main: ink, contrastText: '#ffffff' },
    secondary: { main: '#d8cfff', dark: '#c8bcfb', contrastText: ink },
    error: { main: '#a8201a' },
    background: { default: '#ffffff', paper: '#ffffff' },
    text: { primary: ink, secondary: muted },
    divider: line,
    dinnerTints: { butter: '#fdecb9', lavender: '#d8cfff', mint: '#dcf2f1', peach: '#ffdfd0', grey: '#f6f6f7' },
  },
  typography: {
    fontFamily: '"Plus Jakarta Sans", sans-serif',
    h1: { fontSize: 36, fontWeight: 500, lineHeight: 1.3, letterSpacing: '-0.02em', [phone]: { fontSize: 28 } },
    h2: { fontSize: 22, fontWeight: 700, lineHeight: 1.4, letterSpacing: '-0.01em' },
    h3: { fontSize: 26, fontWeight: 700, lineHeight: 1.35, letterSpacing: '-0.01em', [phone]: { fontSize: 22 } },
    body1: { fontSize: 16, lineHeight: 1.5, letterSpacing: 0 },
    body2: { fontSize: 14, lineHeight: 1.5, letterSpacing: 0 },
    button: { fontSize: 15, fontWeight: 600, lineHeight: 1.2, letterSpacing: 0, textTransform: 'none' },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: { body: { lineHeight: 1.5, letterSpacing: 0 } },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        // Pill-shaped buttons. Labels stay on one line.
        root: { minHeight: 52, borderRadius: 999, padding: '4px 28px', whiteSpace: 'nowrap' },
      },
    },
    MuiCard: {
      defaultProps: { elevation: 0 },
      styleOverrides: {
        root: {
          borderRadius: 32,
          padding: 28,
          display: 'flex',
          flexDirection: 'column',
          gap: 16,
          [phone]: { borderRadius: 24, padding: 16 },
        },
      },
    },
    MuiFormLabel: {
      styleOverrides: {
        root: {
          color: ink,
          fontSize: 14,
          fontWeight: 600,
          lineHeight: 1.5,
          letterSpacing: 0,
          '&.Mui-focused': { color: ink },
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        // White fields with no border until they are selected (they sit on the lavender card).
        root: { height: 52, borderRadius: 18, backgroundColor: '#ffffff', fontSize: 16, fontWeight: 500 },
        notchedOutline: { borderColor: 'transparent' },
        input: {
          boxSizing: 'border-box',
          height: '100%',
          padding: '0 18px',
          // iPhones centre the date and sit it too high. Keep it like the other fields.
          '&[type="date"]': { appearance: 'none', WebkitAppearance: 'none', minWidth: 0, width: '100%' },
          '&::-webkit-date-and-time-value': { textAlign: 'left', margin: 0, lineHeight: '52px' },
        },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        root: {
          padding: '12px 8px',
          fontSize: 15,
          lineHeight: 1.5,
          letterSpacing: 0,
          borderBottom: `1px solid ${line}`,
          [phone]: { padding: '10px 4px', fontSize: 13 },
        },
        head: { color: muted, fontSize: 13, fontWeight: 600, [phone]: { fontSize: 12 } },
      },
    },
    MuiAvatar: {
      styleOverrides: { root: { width: 36, height: 36, color: ink, fontSize: 15, fontWeight: 700 } },
    },
    MuiAlert: {
      styleOverrides: {
        root: ({ theme }) => ({
          borderRadius: 20,
          padding: '8px 20px',
          fontWeight: 600,
          backgroundColor: theme.palette.dinnerTints.mint,
          color: ink,
        }),
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: {
          maxWidth: 600,
          borderRadius: 32,
          padding: 28,
          margin: 32,
          [phone]: { borderRadius: 24, padding: 16, margin: 12, width: 'calc(100% - 24px)', maxHeight: 'calc(100% - 24px)' },
        },
      },
    },
    MuiBackdrop: {
      styleOverrides: {
        root: { variants: [{ props: { invisible: false }, style: { backgroundColor: 'rgba(34, 34, 37, 0.5)' } }] },
      },
    },
  },
});

export default splitTheme;
