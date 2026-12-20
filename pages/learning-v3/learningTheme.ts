import { brown, lightBlue, lightGreen, purple } from '@mui/material/colors';
import { createTheme } from '@mui/material/styles';
import withV2Rules from '../_v2/withV2Rules';
import withAccessibility from '../_v2/withAccessibility';

// One colour per course: a 90-degree tetrad. Primary (brown) is the first corner, and each course
// uses MUI's 500 shade of the colour nearest to a further 90 degrees round the colour wheel.
export const courseColor = {
  excel: lightGreen[500], // +90
  sql: lightBlue[500], // +180
  viz: purple[500], // +270
};
// Text on top of each course colour, whichever is readable.
export const courseText = { excel: brown[900], sql: brown[900], viz: '#ffffff' };

// The opposite hue of primary: brown sits at 14 degrees on the colour wheel, so its opposite is
// 194 degrees, which in MUI's palette is light blue.
export const oppositeTint = lightBlue[50];
// A step darker, for the rail (the unfilled part) of a progress bar on that tint.
export const oppositeRail = lightBlue[100];
// One shade darker again, for dividing lines on that tint.
export const oppositeLine = lightBlue[200];

// The right-hand column stays in view while the page scrolls on a wide screen.
// The panel and anything under it move together, so they never overlap.
export const sideColumn = { position: { lg: 'sticky' }, top: { lg: 24 } } as const;

// The panel in that column: a tint of the opposite hue.
export const sidePanel = {
  display: 'flex',
  flexDirection: 'column',
  bgcolor: oppositeTint,
  borderRadius: 2,
  overflow: 'hidden',
  // Every section has the same space inside as the sections of the main column.
  '& > section': { display: 'flex', flexDirection: 'column', gap: 1, p: { xs: 2.5, md: 4 } },
  // Sections without a line between them need only one step of space.
  '& > section + section': { pt: 0 },
  // The same space under every section title.
  '& > section > h2.MuiTypography-root': { mt: 0, mx: 0, mb: 1 },
  '& .MuiLinearProgress-root': { bgcolor: oppositeRail },
} as const;

// A row that wraps onto the next line on narrow screens.
export const rowSx = { display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' } as const;

// Second version. MUI's brown palette, following the 60-30-10 rule:
//   60%  neutral    brown 50 page and white content
//   30%  primary    brown 700 (top bar, main buttons, studied hours, selected things)
//   10%  accent     brown 500 (secondary buttons)
// Missed time, warnings and previews keep MUI's own role colours, so they stand out from the brown.
const learningTheme = createTheme({
  palette: {
    primary: { main: brown[700], light: brown[100], dark: brown[900], contrastText: '#ffffff' },
    secondary: { main: brown[500] },
    background: { default: brown[50], paper: '#ffffff' },
    text: { primary: brown[900] },
    divider: brown[100],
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
    // Button labels stay on one line.
    // On a phone every button fills the full width.
    MuiButton: { defaultProps: { disableElevation: true }, styleOverrides: { root: { whiteSpace: 'nowrap', flexShrink: 0, '@media (max-width: 599.95px)': { width: '100%', minHeight: 48 } } } },
    MuiTableCell: { styleOverrides: { head: { fontWeight: 600 } } },
  },
});

// Corner style of this page: square | subtle | soft | round | pill (see pages/_v2/STYLE-NAMES.md).
export default withAccessibility(withV2Rules(learningTheme, 'soft'));
