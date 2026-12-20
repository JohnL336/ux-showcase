import { createTheme } from '@mui/material/styles';
import withV2Rules from '../_v2/withV2Rules';
import withAccessibility from '../_v2/withAccessibility';

// Third version: the V2 colours. They follow the 60-30-10 rule:
//   60%  neutral  soft white page and white content
//   30%  primary  deep teal (top bar, confirmed things, selected things)
//   10%  accent   burnt orange (problems, delays and the one main action)
// There is one corner radius, MAIN_RADIUS in pages/_v2/withV2Rules.ts. All shapes take it from there.
const appointmentsTheme = createTheme({
  palette: {
    primary: { main: '#115e67', light: '#c3e2e4' },
    secondary: { main: '#b4480f' },
    background: { default: '#f6f9f9', paper: '#ffffff' },
    text: { primary: '#12272a', secondary: '#41585b' },
    divider: '#d5e3e4',
  },
  typography: {
    fontFamily: '"Hanken Grotesk Variable", sans-serif',
    fontWeightRegular: 500,
    // Sizes are the MUI defaults. Only the weights are set here.
    h4: { fontWeight: 600 },
    h5: { fontWeight: 600 },
    h6: { fontWeight: 600 },
    subtitle1: { fontWeight: 600 },
    subtitle2: { fontWeight: 600 },
    button: { fontWeight: 600, textTransform: 'none' },
  },
  components: {
    // Button labels stay on one line.
    MuiButton: { defaultProps: { disableElevation: true }, styleOverrides: { root: { whiteSpace: 'nowrap', flexShrink: 0, '@media (max-width:599.95px)': { width: '100%', minHeight: 48 } } } },
    MuiChip: { variants: [{ props: {}, style: ({ theme }) => ({ borderRadius: theme.shape.borderRadius }) }] },
    MuiTableCell: { styleOverrides: { head: { fontWeight: 600 } } },
  },
});

// Corner style of this page: square | subtle | soft | round | pill (see pages/_v2/STYLE-NAMES.md).
export default withAccessibility(withV2Rules(appointmentsTheme, 'soft'));
