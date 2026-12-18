import { createTheme } from '@mui/material/styles';
import withV2Rules from '../_v2/withV2Rules';
import withAccessibility from '../_v2/withAccessibility';

// Second version, with the colours and fonts of the first version (the sportswear look).
//   60%  neutral  light blue-grey page and white content
//   30%  ink      very dark blue-grey (dark panels, outlined buttons, checkboxes, links, text)
//   10%  lime     the top bar and the one main action
// There is one corner radius, MAIN_RADIUS in pages/_v2/withV2Rules.ts. All shapes take it from there.
const lime = '#e3ed5f';
// All greys are MUI's blue-grey: 900 for ink, 50 for the page, 100 for lines, 600 for unticked boxes.
const ink = '#263238';

// The wide, black, capital headlines of the first version.
const headline = { fontFamily: '"Archivo Variable", sans-serif', fontStretch: '125%', fontWeight: 900, textTransform: 'uppercase' } as const;

const returnTheme = createTheme({
  palette: {
    // "dark" is a deep olive so the soft chips (a light lime fill) have readable text.
    primary: { main: lime, light: '#f1f6a8', dark: '#5a6200', contrastText: ink },
    secondary: { main: ink, contrastText: '#ffffff' },
    background: { default: '#eceff1', paper: '#ffffff' },
    text: { primary: '#1c282e', secondary: '#546e7a' },
    divider: '#cfd8dc',
    action: { active: '#546e7a' },
  },
  typography: {
    fontFamily: '"Plus Jakarta Sans", sans-serif',
    fontWeightRegular: 500,
    // Sizes are the MUI defaults. Only the fonts and weights are set here.
    h4: { ...headline },
    h5: { fontWeight: 700 },
    // h6 (section headings and the store name) is bold Plus Jakarta Sans, not the wide headline font.
    h6: { fontFamily: '"Plus Jakarta Sans", sans-serif', fontWeight: 700 },
    subtitle1: { fontWeight: 600 },
    subtitle2: { fontWeight: 600 },
    button: { fontWeight: 600, textTransform: 'none' },
  },
  components: {
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        // Button labels stay on one line. The main (lime) button turns black on hover.
        root: { whiteSpace: 'nowrap', flexShrink: 0, '&.MuiButton-contained.MuiButton-colorPrimary:hover': { backgroundColor: ink, color: '#ffffff' } },
      },
    },
    MuiTypography: {
      styleOverrides: {
        root: {
          // The space under an h6 heading is double MUI's gutter (0.35em becomes 0.7em).
          '&.MuiTypography-h6.MuiTypography-gutterBottom': { marginBottom: '0.7em' },
        },
      },
    },
    // Lime is too light for small marks and links, so these use the ink colour.
    MuiCheckbox: { defaultProps: { color: 'secondary' } },
    MuiRadio: { defaultProps: { color: 'secondary' } },
    MuiLink: { styleOverrides: { root: { color: ink, fontWeight: 600, textDecorationColor: 'inherit' } } },
  },
});

// Corner style of this page: square | subtle | soft | round | pill (see pages/_v2/STYLE-NAMES.md).
export default withAccessibility(withV2Rules(returnTheme, 'subtle'));
