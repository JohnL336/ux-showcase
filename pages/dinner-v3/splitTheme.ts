import { brown, deepOrange, orange } from '@mui/material/colors';
import { createTheme } from '@mui/material/styles';
import withV2Rules from '../_v2/withV2Rules';
import withAccessibility from '../_v2/withAccessibility';

// Second version. The colours follow the 60-30-10 rule:
//   60%  neutral  a pale orange page and white content
//   30%  primary  orange (the main button and "What everyone owes")
//   10%  accent   deep orange
// There is one corner radius, MAIN_RADIUS in pages/_v2/withV2Rules.ts. All shapes take it from there.
const splitTheme = createTheme({
  palette: {
    // MUI's own orange palette. The darkest shades are used so white text stays readable.
    primary: { main: orange[900], contrastText: '#ffffff' },
    secondary: { main: deepOrange[900] },
    background: { default: orange[50], paper: '#ffffff' },
    text: { primary: brown[900], secondary: brown[700] },
    divider: orange[100],
  },
  typography: {
    fontFamily: '"Plus Jakarta Sans", sans-serif',
    fontWeightRegular: 500,
    // Sizes are the MUI defaults. Only the weights are set here.
    h4: { fontWeight: 700 },
    h5: { fontWeight: 700 },
    h6: { fontWeight: 700 },
    subtitle1: { fontWeight: 600 },
    subtitle2: { fontWeight: 600 },
    button: { fontWeight: 600, textTransform: 'none' },
  },
  components: {
    // Button labels stay on one line.
    MuiButton: { defaultProps: { disableElevation: true }, styleOverrides: { root: { whiteSpace: 'nowrap' } } },
    MuiTableCell: { styleOverrides: { head: { fontWeight: 600 } } },
    // The date field fills its row like every other field (phones sometimes shrink it).
    MuiOutlinedInput: { styleOverrides: { input: { '&[type="date"]': { minWidth: 0, width: '100%' } } } },
  },
});

// Corner style of this page: square | subtle | soft | round | pill (see pages/_v2/STYLE-NAMES.md).
export default withAccessibility(withV2Rules(splitTheme, 'round'));
