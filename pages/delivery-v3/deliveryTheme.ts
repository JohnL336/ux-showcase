import { createTheme } from '@mui/material/styles';
import withV2Rules from '../_v2/withV2Rules';
import withAccessibility from '../_v2/withAccessibility';

// Second version. The colours follow the 60-30-10 rule:
//   60%  neutral  cool white page and white content
//   30%  primary  royal blue (top bar, main buttons, chips, selected things)
//   10%  accent   deep teal (secondary actions)
// Royal blue is not one of MUI's named colours, so it is set by its code.
// Lighter text (text.secondary) is made from text.primary by the shared V2 rules.
const deliveryTheme = createTheme({
  palette: {
    primary: { main: '#4169e1' },
    secondary: { main: '#0f5c63' },
    background: { default: '#f3f5fc', paper: '#ffffff' },
    text: { primary: '#141c33' },
    divider: '#dbe1f3',
  },
  typography: {
    fontFamily: 'Manrope, sans-serif',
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
    MuiButton: { defaultProps: { disableElevation: true }, styleOverrides: { root: { whiteSpace: 'nowrap', flexShrink: 0 } } },
    MuiTableCell: { styleOverrides: { head: { fontWeight: 600 } } },
  },
});

// Corner style of this page: square | subtle | soft | round | pill (see pages/_v2/STYLE-NAMES.md).
export default withAccessibility(withV2Rules(deliveryTheme, 'soft'));
