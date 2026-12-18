import { lightBlue } from '@mui/material/colors';
import { createTheme } from '@mui/material/styles';
import withV2Rules from '../_v2/withV2Rules';
import withAccessibility from '../_v2/withAccessibility';

// Second version. MUI's own light blue palette, in the 60-30-10 rule:
//   60%  neutral  white content on a very pale light blue page (shade 50)
//   30%  primary  light blue 800 (top bar, main buttons, chips, selected things)
//   10%  second   light blue 900 (secondary actions)
// The corner style is the word at the bottom of this file.
const flightTheme = createTheme({
  palette: {
    primary: { main: lightBlue[800], light: lightBlue[200], dark: lightBlue[900], contrastText: '#ffffff' },
    secondary: { main: lightBlue[900], contrastText: '#ffffff' },
    background: { default: lightBlue[50], paper: '#ffffff' },
    text: { primary: '#14253b' },
    divider: lightBlue[100],
  },
  typography: {
    fontFamily: '"Nunito Sans", sans-serif',
    fontWeightRegular: 500,
    // Sizes are the MUI defaults. Only the weights are set here.
    h4: { fontWeight: 700 },
    h5: { fontWeight: 700 },
    h6: { fontWeight: 700 },
    subtitle1: { fontWeight: 600 },
    subtitle2: { fontWeight: 600 },
    // "Auto" line height: the font's own spacing.
    caption: { lineHeight: 'normal' },
    button: { fontWeight: 600, textTransform: 'none' },
  },
  components: {
    // Button labels stay on one line.
    MuiButton: { defaultProps: { disableElevation: true }, styleOverrides: { root: { whiteSpace: 'nowrap', flexShrink: 0 } } },
    MuiTableCell: { styleOverrides: { head: { fontWeight: 600 } } },
  },
});

// Corner style of this page: square | subtle | soft | round | pill (see pages/_v2/STYLE-NAMES.md).
export default withAccessibility(withV2Rules(flightTheme, 'soft'));
