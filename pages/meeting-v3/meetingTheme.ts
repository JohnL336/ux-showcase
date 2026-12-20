import { createTheme } from '@mui/material/styles';
import withV2Rules from '../_v2/withV2Rules';
import withAccessibility from '../_v2/withAccessibility';

// Third version, with the colours of V2. The colours follow the 60-30-10 rule:
//   60%  neutral  a soft lavender page and white papers
//   30%  primary  purple (buttons, steps, side panels as a light tint of it)
//   10%  accent   green: marks what the AI wrote and nobody has checked
// These are custom colours (no MUI palette match): purple #6b21a8, green #3f7a12.
export const dividerOnPage = '#d9bdec';

const theme = createTheme({
  palette: {
    primary: { main: '#6b21a8' },
    secondary: { main: '#3f7a12' },
    background: { default: '#f8f2fc', paper: '#ffffff' },
    text: { primary: '#2f1147' },
    divider: '#e6d3f2',
  },
  typography: {
    fontFamily: '"Plus Jakarta Sans", sans-serif',
    h4: { fontWeight: 700 },
    h5: { fontWeight: 700 },
    h6: { fontWeight: 700 },
    subtitle1: { fontWeight: 600 },
    subtitle2: { fontWeight: 600 },
    button: { fontWeight: 600, textTransform: 'none' },
  },
  components: {
    MuiButton: { defaultProps: { disableElevation: true }, styleOverrides: { root: { whiteSpace: 'nowrap', flexShrink: 0 } } },
    MuiTab: { styleOverrides: { root: { textTransform: 'none', fontWeight: 600 } } },
  },
});

export default withAccessibility(withV2Rules(theme, 'soft'));
