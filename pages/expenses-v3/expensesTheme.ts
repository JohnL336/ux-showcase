import { createTheme } from '@mui/material/styles';
import withV2Rules from '../_v2/withV2Rules';
import withAccessibility from '../_v2/withAccessibility';

// Second version. The colours follow the 60-30-10 rule:
//   60%  neutral  a warm cream page and white content
//   30%  primary  deep teal (menu, ticks, approved things)
//   10%  accent   orange (what needs your attention)
// Corners, chips, alerts, table lines, button heights and lighter text come from pages/_v2/withV2Rules.ts.
const TEAL = '#0f4c4a';
const ORANGE = '#c2410c';

const expensesTheme = createTheme({
  palette: {
    primary: { main: TEAL },
    secondary: { main: ORANGE },
    background: { default: '#fdfbf7', paper: '#ffffff' },
    text: { primary: '#10302f' },
    divider: '#ddd6c6',
  },
  typography: {
    fontFamily: 'Inter, sans-serif',
    // Sizes are the MUI defaults. Only the weights are set here.
    h4: { fontWeight: 600 },
    h5: { fontWeight: 600 },
    h6: { fontWeight: 600 },
    subtitle1: { fontWeight: 600 },
    subtitle2: { fontWeight: 600 },
    button: { fontWeight: 600, textTransform: 'none' },
  },
  components: {
    // Keeps room for the scrollbar, so the top bar does not jump sideways between short and long screens.
    MuiCssBaseline: { styleOverrides: { html: { scrollbarGutter: 'stable' } } },
    // Dropdowns and popups leave the scrollbar where it is. Otherwise a blank strip appears on the right.
    MuiMenu: { defaultProps: { disableScrollLock: true } },
    MuiDialog: { defaultProps: { disableScrollLock: true } },
    MuiButton: {
      defaultProps: { disableElevation: true },
      // Button labels stay on one line.
      styleOverrides: { root: { whiteSpace: 'nowrap', flexShrink: 0, '@media (max-width:599.95px)': { width: '100%', minHeight: 48 } } },
    },
    MuiTab: { defaultProps: { iconPosition: 'end' } },
    // A warning with a button: icon, text and button sit on one centre line.
    // On a phone the button moves under the text, so the text keeps its width.
    MuiAlert: {
      styleOverrides: {
        root: {
          '&:has(.MuiAlert-action)': {
            alignItems: 'center',
            '& .MuiAlert-action': { paddingTop: 0 },
            '@media (max-width:599.95px)': {
              alignItems: 'flex-start',
              flexWrap: 'wrap',
              '& .MuiAlert-message': { flex: '1 1 0', minWidth: 0 },
              '& .MuiAlert-action': { width: '100%', marginRight: 0, paddingLeft: 26 },
            },
          },
        },
      },
    },
  },
});

// Corner style of this page: square | subtle | soft | round | pill (see pages/_v2/STYLE-NAMES.md).
export default withAccessibility(withV2Rules(expensesTheme, 'soft'));
