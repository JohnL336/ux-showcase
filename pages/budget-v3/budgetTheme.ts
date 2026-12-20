import { createTheme } from '@mui/material/styles';
import withV2Rules from '../_v2/withV2Rules';
import withAccessibility from '../_v2/withAccessibility';

// Second version. The colours follow the 60-30-10 rule:
//   60%  neutral  soft white page and white content
//   30%  primary  deep green (top bar, confirmed things, selected things)
//   10%  accent   burnt orange (overspending, disputes and the one main action)
// There is one corner radius, MAIN_RADIUS in pages/_v2/withV2Rules.ts. All shapes take it from there.
const budgetTheme = createTheme({
  palette: {
    primary: { main: '#0f6b5c', light: '#c4e3dc' },
    secondary: { main: '#b4500f' },
    background: { default: '#f6f9f8', paper: '#ffffff' },
    text: { primary: '#14231f', secondary: '#42574f' },
    divider: '#d6e3df',
  },
  typography: {
    fontFamily: 'Figtree, sans-serif',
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
    MuiTableCell: { styleOverrides: { head: { fontWeight: 600 } } },
  },
});

// Corner style of this page: square | subtle | soft | round | pill (see pages/_v2/STYLE-NAMES.md).
export default withAccessibility(withV2Rules(budgetTheme, 'soft'));
