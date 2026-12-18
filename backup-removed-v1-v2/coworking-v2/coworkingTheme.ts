import { createTheme, type PaletteMode, type Theme } from '@mui/material/styles';
import withV2Rules from '../_v2/withV2Rules';
import withAccessibility from '../_v2/withAccessibility';

// Second version. The colours follow the 60-30-10 rule:
//   60%  neutral  pale birch page and off-white content
//   30%  primary  oak brown (top bar, bookable time, selected things)
//   10%  accent   leaf green (secondary actions, video call boxes)
// There is one corner radius, MAIN_RADIUS in pages/_v2/withV2Rules.ts. All shapes take it from there.

// Extra colours for the day chart, so they can change with light and dark.
type ChartColors = { desk: string; room: string; stripeA: string; stripeB: string; callFill: string };
declare module '@mui/material/styles' {
  interface Palette {
    chart: ChartColors;
  }
  interface PaletteOptions {
    chart?: ChartColors;
  }
}

const palettes = {
  light: {
    primary: { main: '#8a5a2e' }, // oak
    secondary: { main: '#4a6b3a' }, // leaf green, like the plants in the pictures
    background: { default: '#f4ecdf', paper: '#fffcf7' }, // birch
    text: { primary: '#2b1b0f', secondary: '#634c39' }, // espresso
    divider: '#ddcbb1',
    chart: { desk: '#dcbd92', room: '#43260f', stripeA: '#e6d6bd', stripeB: '#f4ecdf', callFill: 'rgba(255, 255, 255, 0.55)' },
  },
  // The same wood and leaves at night: dark walnut behind, lighter oak and leaf on top.
  dark: {
    primary: { main: '#d3a068' },
    secondary: { main: '#9dc187' },
    background: { default: '#17100a', paper: '#241a12' },
    text: { primary: '#f4ecdf', secondary: '#cdb89c' },
    divider: '#4a3827',
    chart: { desk: '#f0dcba', room: '#8a5a2e', stripeA: '#3a2b1d', stripeB: '#2a1e14', callFill: 'rgba(0, 0, 0, 0.35)' },
  },
};

// Lines on the page background are one shade darker than lines on the white paper (STYLE-NAMES.md).
export const dividerOnPage = (t: Theme) => (t.palette.mode === 'dark' ? '#5e4832' : '#cdb593');

const buildTheme = (mode: PaletteMode) => createTheme({
  palette: { mode, ...palettes[mode] },
  typography: {
    fontFamily: 'Inter, sans-serif',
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
    MuiTableCell: { styleOverrides: { head: { fontWeight: 600 } } },
  },
});

// Corner style of this page: square | subtle | soft | round | pill (see pages/_v2/STYLE-NAMES.md).
export const themes = {
  light: withAccessibility(withV2Rules(buildTheme('light'), 'subtle')),
  dark: withAccessibility(withV2Rules(buildTheme('dark'), 'subtle')),
};
