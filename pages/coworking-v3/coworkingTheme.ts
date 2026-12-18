import { createTheme } from '@mui/material/styles';
import withV2Rules from '../_v2/withV2Rules';
import withAccessibility from '../_v2/withAccessibility';

// Third version, with the wood palette of V2. The colours follow the 60-30-10 rule:
//   60%  neutral  pale birch page and off-white papers
//   30%  primary  oak brown (buttons, selected things, side panels as a light tint of it)
//   10%  accent   leaf green (secondary actions)
// These are custom colours (no MUI palette match): oak #8a5a2e, leaf #4a6b3a, birch #f4ecdf.
// Corner style of this page: square | subtle | soft | round | pill (see pages/_v2/STYLE-NAMES.md).

// Lines on the page background are one shade darker than lines on the white paper (STYLE-NAMES.md).
export const dividerOnPage = '#cdb593';

const theme = createTheme({
  palette: {
    primary: { main: '#8a5a2e' }, // oak
    secondary: { main: '#4a6b3a' }, // leaf green, like the plants in the pictures
    background: { default: '#f4ecdf', paper: '#fffcf7' }, // birch
    text: { primary: '#2b1b0f' }, // espresso
    divider: '#ddcbb1',
  },
  typography: {
    fontFamily: '"Plus Jakarta Sans", sans-serif',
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
    // No shadows on cards.
    MuiCard: { defaultProps: { elevation: 0 } },
    MuiToggleButtonGroup: { defaultProps: { color: 'primary' } },
    MuiToggleButton: { styleOverrides: { root: { textTransform: 'none', whiteSpace: 'nowrap' } } },
  },
});

export default withAccessibility(withV2Rules(theme, 'soft'));
