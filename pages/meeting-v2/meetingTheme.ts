import { createTheme } from '@mui/material/styles';
import withV2Rules from '../_v2/withV2Rules';
import withAccessibility from '../_v2/withAccessibility';

// Second version. The colours follow the 60-30-10 rule:
//   60%  neutral  a soft lavender page and white surfaces
//   30%  primary  purple (menu, selected things, checked items)
//   10%  accent   green, the opposite of purple (the one main action and anything that still needs checking)
// There is one corner radius, MAIN_RADIUS in pages/_v2/withV2Rules.ts. All shapes take it from there.
const violet = '#6b21a8';
const accent = '#3f7a12';

const meetingTheme = createTheme({
  palette: {
    primary: { main: violet },
    secondary: { main: accent },
    background: { default: '#f8f2fc', paper: '#ffffff' },
    text: { primary: '#2f1147', secondary: '#654779' },
    divider: '#e6d3f2',
  },
  typography: {
    fontFamily: '"Plus Jakarta Sans", sans-serif',
    fontWeightRegular: 500,
    // Sizes are the MUI defaults. Only the weights are set here.
    h4: { fontWeight: 700 },
    h5: { fontWeight: 700 },
    h6: { fontWeight: 700 },
    // Tighter lines, so a subtitle that wraps onto two lines does not fall apart.
    subtitle1: { fontWeight: 600, lineHeight: 1.4 },
    subtitle2: { fontWeight: 600, lineHeight: 1.4 },
    button: { fontWeight: 600, textTransform: 'none' },
  },
  components: {
    MuiButton: {
      defaultProps: { disableElevation: true },
      // Button labels stay on one line.
      styleOverrides: { root: { whiteSpace: 'nowrap', flexShrink: 0 } },
    },
    MuiTab: { defaultProps: { iconPosition: 'end' } },
  },
});

// Corner style of this page: square | subtle | soft | round | pill (see pages/_v2/STYLE-NAMES.md).
export default withAccessibility(withV2Rules(meetingTheme, 'subtle'));
