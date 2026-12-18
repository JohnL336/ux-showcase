import { createTheme } from '@mui/material/styles';
import withV2Rules from '../_v2/withV2Rules';
import withAccessibility from '../_v2/withAccessibility';

// Third version, same palette as the second. The colours follow the 60-30-10 rule:
//   60%  neutral  warm cream page, white papers
//   30%  primary  deep ink blue (top bar, headings, main buttons, side panel as a light tint)
//   10%  accent   coral (the book to collect first)
// These are custom colours (no MUI palette match): ink #252a3a, coral #b83a3f, cream #f7f3e8.
// The three book cover pictures are drawn with colour, no picture files.
declare module '@mui/material/styles' {
  interface Palette {
    library: { coverHobbit: string; coverGarden: string; coverWrinkle: string; coverText: string };
  }
  interface PaletteOptions {
    library?: { coverHobbit: string; coverGarden: string; coverWrinkle: string; coverText: string };
  }
}

// Cabin is the Google Fonts typeface closest to Gill Sans. It is downloaded with the page (@fontsource/cabin).
const headingFont = "Cabin, 'Gill Sans', 'Gill Sans MT', Calibri, sans-serif";

const libraryTheme = createTheme({
  palette: {
    library: {
      coverHobbit: 'linear-gradient(160deg, #3f6b4a, #17301f)',
      coverGarden: 'linear-gradient(160deg, #9a3f35, #4a1713)',
      coverWrinkle: 'linear-gradient(160deg, #35679a, #14243f)',
      coverText: '#f6e9c8',
    },
    primary: { main: '#252a3a' },
    secondary: { main: '#b83a3f' },
    background: { default: '#f7f3e8', paper: '#ffffff' },
    text: { primary: '#1c2543', secondary: '#454f73' },
    divider: '#ddd5c0',
  },
  typography: {
    fontFamily: 'Inter, sans-serif',
    // Sizes are the MUI defaults. Only the font and weights are set here.
    h4: { fontFamily: headingFont, fontWeight: 700 },
    h5: { fontFamily: headingFont, fontWeight: 700 },
    h6: { fontFamily: headingFont, fontWeight: 700 },
    subtitle1: { fontWeight: 600 },
    subtitle2: { fontWeight: 600 },
    button: { fontWeight: 600, textTransform: 'none' },
  },
  components: {
    // Button labels stay on one line.
    MuiButton: { defaultProps: { disableElevation: true }, styleOverrides: { root: { whiteSpace: 'nowrap' } } },
  },
});

// Corner style of this page: square | subtle | soft | round | pill (see pages/_v2/STYLE-NAMES.md).
export default withAccessibility(withV2Rules(libraryTheme, 'soft'));
