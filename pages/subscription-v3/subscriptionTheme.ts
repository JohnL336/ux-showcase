import { cyan } from '@mui/material/colors';
import { createTheme } from '@mui/material/styles';
import withV2Rules from '../_v2/withV2Rules';
import withAccessibility from '../_v2/withAccessibility';

// Third version: the V2 colours. The colours follow the 60-30-10 rule:
//   60%  neutral  a pale cyan page and white content
//   30%  primary  MUI cyan (menu, buttons, checked things)
//   10%  accent   orange (the one thing to look at: dates and losses)
// The corner style is the word at the bottom of this file (see pages/_v2/STYLE-NAMES.md). All shapes take it from there.
const ACCENT = '#c2410c';

const subscriptionTheme = createTheme({
  palette: {
    // MUI's own cyan. 800 is dark enough for white text on buttons.
    primary: { light: cyan[700], main: cyan[800], dark: cyan[900], contrastText: '#ffffff' },
    secondary: { main: ACCENT },
    background: { default: '#eef9fb', paper: '#ffffff' },
    text: { primary: '#0c2d32' },
    divider: cyan[100],
  },
  typography: {
    fontFamily: 'Poppins, sans-serif',
    // Sizes are the MUI defaults. Only the weights are set here.
    h4: { fontWeight: 600 },
    h5: { fontWeight: 600 },
    h6: { fontWeight: 600 },
    subtitle1: { fontWeight: 500 },
    subtitle2: { fontWeight: 500 },
    button: { fontWeight: 500, textTransform: 'none' },
  },
  components: {
    MuiButton: {
      defaultProps: { disableElevation: true },
      // Button labels stay on one line.
      styleOverrides: { root: { whiteSpace: 'nowrap', flexShrink: 0, '@media (max-width:599.95px)': { width: '100%', minHeight: 48 } } },
    },
    // MUI gives chips their own big radius. Here they take the page's corner style like everything else.
    MuiChip: { variants: [{ props: {}, style: ({ theme }) => ({ borderRadius: theme.shape.borderRadius }) }] },
    MuiTableCell: { styleOverrides: { head: { fontWeight: 600 } } },
    MuiLinearProgress: { defaultProps: { sx: { height: 8 } } },
  },
});

// Corner style of this page: square | subtle | soft | round | pill (see pages/_v2/STYLE-NAMES.md).
export default withAccessibility(withV2Rules(subscriptionTheme, 'soft'));
