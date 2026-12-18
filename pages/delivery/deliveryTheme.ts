import { createTheme } from '@mui/material/styles';

// All the colours and shapes of the delivery page live in this file.
const deliveryTheme = createTheme({
  palette: {
    primary: { main: '#4169e1', contrastText: '#ffffff' },
    // Near-black, used for the initial in the sidebar.
    secondary: { main: '#222226', contrastText: '#ffffff' },
    success: { main: '#1d7a46' },
    warning: { main: '#8f5200' },
    error: { main: '#b3161f' },
    info: { main: '#245a9c' },
    background: { default: '#f0f2f9', paper: '#ffffff' },
    text: { primary: '#222226', secondary: '#66666d' },
    divider: '#e3e6f0',
  },
  typography: {
    fontFamily: 'Manrope, sans-serif',
    h1: { fontSize: 28, fontWeight: 500, lineHeight: 1.3 },
    h2: { fontSize: 18, fontWeight: 500, lineHeight: 1.4 },
    h3: { fontSize: 14.5, fontWeight: 600, lineHeight: 1.45 },
    body1: { fontSize: 14.5, lineHeight: 1.55 },
    body2: { fontSize: 13.5, lineHeight: 1.5 },
    caption: { fontSize: 12, lineHeight: 1.5 },
    button: { fontSize: 13.5, fontWeight: 600, textTransform: 'none' },
  },
  shape: { borderRadius: 10 },
  components: {
    MuiButton: {
      defaultProps: { disableElevation: true },
      // Button labels stay on one line.
      styleOverrides: { root: { whiteSpace: 'nowrap', flexShrink: 0 } },
    },
    MuiCard: {
      defaultProps: { elevation: 0 },
      styleOverrides: { root: { borderRadius: 20 } },
    },
    MuiChip: {
      styleOverrides: { root: { borderRadius: 8, fontWeight: 600 } },
    },
    MuiDialog: {
      styleOverrides: { paper: { variants: [{ props: ({ ownerState }) => !ownerState.fullScreen, style: { borderRadius: 20 } }] } },
    },
    MuiAlert: {
      styleOverrides: { root: { borderRadius: 14 } },
    },
  },
});

export default deliveryTheme;
