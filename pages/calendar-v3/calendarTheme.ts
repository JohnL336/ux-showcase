import { teal } from '@mui/material/colors';
import { createTheme } from '@mui/material/styles';
import withV2Rules from '../_v2/withV2Rules';
import withAccessibility from '../_v2/withAccessibility';

// Second version. The colours follow the 60-30-10 rule:
//   60%  neutral  white content on a very light teal page
//   30%  primary  teal (top bar, main buttons, your own calendar)
//   10%  accents  one colour per invitation (colors.ts); overlaps use the MUI error red
// There is one corner radius, MAIN_RADIUS in pages/_v2/withV2Rules.ts. All shapes take it from there.
const calendarTheme = createTheme({
  palette: {
    primary: { main: teal[800], light: teal[100] },
    secondary: { main: teal[900] },
    background: { default: '#f2f9f8', paper: '#ffffff' },
    text: { primary: '#0f2b28' },
    divider: teal[100],
  },
  typography: {
    fontFamily: 'Montserrat, sans-serif',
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
    MuiButton: { defaultProps: { disableElevation: true }, styleOverrides: { root: { whiteSpace: 'nowrap', flexShrink: 0, '@media (max-width:599.95px)': { width: '100%', minHeight: 48 } } } },
  },
});

// Corner style of this page: square | subtle | soft | round | pill (see pages/_v2/STYLE-NAMES.md).
export default withAccessibility(withV2Rules(calendarTheme, 'soft'));
