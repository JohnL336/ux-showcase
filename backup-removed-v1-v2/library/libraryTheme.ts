import { createTheme } from '@mui/material/styles';

// All the colours, fonts and component looks of the library page live in this file.
declare module '@mui/material/styles' {
  interface Palette {
    library: LibraryColors;
  }
  interface PaletteOptions {
    library?: LibraryColors;
  }
}

interface LibraryColors {
  frame: string;
  shell: string;
  panel: string;
  accentText: string;
  chipDueBg: string;
  chipReadyBg: string;
  chipReadyText: string;
  chipHoldBg: string;
  coverHobbit: string;
  coverGarden: string;
  coverWrinkle: string;
  coverText: string;
}

// Headings use a humanist typeface already on most computers; body text uses Inter, shipped with the page.
const headingFont = "'Gill Sans', 'Gill Sans MT', Calibri, 'Trebuchet MS', sans-serif";
const heading = { fontFamily: headingFont, fontWeight: 500, letterSpacing: 0 };

const ink = '#252a3a';

const libraryTheme = createTheme({
  palette: {
    primary: { main: ink },
    secondary: { main: '#d9535d', contrastText: '#ffffff' },
    background: { default: '#cfccc0', paper: '#fdfcf8' },
    text: { primary: '#1f1f1f', secondary: '#5f5c55' },
    divider: '#dedbcd',
    library: {
      frame: '#e0ded2',
      shell: '#f1efe3',
      panel: '#fdfcf8',
      accentText: '#b13b45',
      chipDueBg: '#fbe3e4',
      chipReadyBg: '#e2ecdc',
      chipReadyText: '#2f5526',
      chipHoldBg: '#e8e5d8',
      coverHobbit: 'linear-gradient(160deg, #3f6b4a, #17301f)',
      coverGarden: 'linear-gradient(160deg, #9a3f35, #4a1713)',
      coverWrinkle: 'linear-gradient(160deg, #35679a, #14243f)',
      coverText: '#f6e9c8',
    },
  },
  typography: {
    fontFamily: 'Inter, sans-serif',
    h1: { ...heading, fontSize: '2.75rem', lineHeight: 1.2 },
    h2: { ...heading, fontSize: '1.5rem', lineHeight: 1.3 },
    h3: { ...heading, fontSize: '2rem', lineHeight: 1.25 },
    h4: { ...heading, fontSize: '2rem', lineHeight: 1.25 },
    h5: { ...heading, fontSize: '1.25rem', lineHeight: 1.3 },
    subtitle1: { fontSize: '0.9375rem', fontWeight: 600, lineHeight: 1.5, letterSpacing: 0 },
    body1: { fontSize: '0.9375rem', lineHeight: 1.7, letterSpacing: 0 },
    body2: { fontSize: '0.875rem', lineHeight: 1.6, letterSpacing: 0 },
    caption: { fontSize: '0.8125rem', lineHeight: 1.5, letterSpacing: 0 },
    button: { fontSize: '0.875rem', fontWeight: 500, lineHeight: 1.2, letterSpacing: 0, textTransform: 'none' },
  },
  components: {
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        // Pill buttons whose labels stay on one line.
        root: { minHeight: 44, borderRadius: 22, padding: '0 20px', whiteSpace: 'nowrap' },
      },
    },
    MuiCard: {
      defaultProps: { elevation: 0 },
      styleOverrides: { root: { backgroundColor: 'transparent', borderRadius: 0, overflow: 'visible' } },
    },
    MuiChip: {
      styleOverrides: { root: { height: 26, fontSize: '0.75rem', fontWeight: 600 } },
    },
    MuiDialog: {
      styleOverrides: {
        paper: { maxWidth: 520, borderRadius: 16, padding: '28px 32px', margin: 16, width: 'calc(100% - 32px)' },
      },
    },
    MuiBackdrop: {
      styleOverrides: {
        root: { variants: [{ props: { invisible: false }, style: { backgroundColor: 'rgba(37, 42, 58, 0.55)' } }] },
      },
    },
  },
});

export default libraryTheme;
