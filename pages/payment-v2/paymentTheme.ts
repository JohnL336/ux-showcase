import { brown, yellow } from '@mui/material/colors';
import { createTheme } from '@mui/material/styles';
import withV2Rules from '../_v2/withV2Rules';
import withAccessibility from '../_v2/withAccessibility';

// Second version, in MUI's yellow. The colours follow the 60-30-10 rule:
//   60%  neutral  pale yellow page (yellow 50) and white content
//   30%  primary  yellow 600 (top bar, main button, highlights)
//   10%  accent   brown 800 (secondary actions, icons and selected controls)
// Yellow is too light to read as text on white, so text and small icons are brown.
// There is one corner radius, set by the corner style word at the bottom of this file.
const INK = brown[900];

const paymentTheme = createTheme({
  palette: {
    // "dark" is the hover colour of the main button.
    primary: { main: yellow[600], light: yellow[200], dark: yellow[700], contrastText: INK },
    secondary: { main: brown[800], light: brown[100], dark: brown[900], contrastText: '#ffffff' },
    background: { default: yellow[50], paper: '#ffffff' },
    text: { primary: INK },
    divider: yellow[300],
  },
  typography: {
    fontFamily: 'Urbanist, sans-serif',
    // All small and medium text is weight 500. Sizes are the MUI defaults.
    fontWeightRegular: 500,
    fontWeightMedium: 500,
    subtitle1: { fontWeight: 500 },
    subtitle2: { fontWeight: 500 },
    body1: { fontWeight: 500 },
    body2: { fontWeight: 500 },
    caption: { fontWeight: 500 },
    overline: { fontWeight: 500 },
    button: { fontWeight: 500, textTransform: 'none' },
    // h6 is the normal reading text on this page, so it has the text weight, not the heading weight.
    h6: { fontWeight: 500 },
    // Headings stay bolder.
    h2: { fontWeight: 700 },
    h3: { fontWeight: 700 },
    h4: { fontWeight: 700 },
    h5: { fontWeight: 700 },
  },
  components: {
    // h6 is used for ordinary lines, so on its own it is a paragraph, not a heading.
    MuiTypography: { defaultProps: { variantMapping: { h6: 'p' } } },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: ({ ownerState }) => ({
          // Button text is one step up too (16px).
          fontSize: '1rem',
          // Button labels stay on one line.
          whiteSpace: 'nowrap',
          flexShrink: 0,
          // Text buttons would be yellow on white, so they are brown.
          ...(ownerState.variant !== 'contained' && (ownerState.color ?? 'primary') === 'primary' ? { color: INK } : {}),
        }),
      },
    },
    // Controls that would be hard to see in yellow use brown.
    MuiRadio: { defaultProps: { color: 'secondary' } },
    MuiSwitch: { defaultProps: { color: 'secondary' } },
    MuiTextField: { defaultProps: { color: 'secondary' } },
    MuiStepIcon: { styleOverrides: { root: { '&.Mui-active, &.Mui-completed': { color: brown[800] } }, text: { fill: '#ffffff' } } },
    // Text inside tables, alerts, steps and chips moves up one step with the rest.
    MuiStepLabel: {
      styleOverrides: {
        label: ({ theme }) => ({ ...theme.typography.body1, '&.Mui-active, &.Mui-completed': { fontWeight: 500 } }),
      },
    },
    // Set on the size, because the shared V2 rules own the cell's main style.
    MuiTableCell: { styleOverrides: { sizeMedium: ({ theme }) => ({ fontSize: theme.typography.body1.fontSize, fontWeight: 500 }) } },
    MuiAlert: { styleOverrides: { root: ({ theme }) => ({ ...theme.typography.body2 }) } },
    MuiAlertTitle: { styleOverrides: { root: ({ theme }) => ({ ...theme.typography.body1 }) } },
    MuiDialogTitle: { styleOverrides: { root: ({ theme }) => ({ ...theme.typography.h5 }) } },
    MuiChip: { styleOverrides: { label: { fontSize: '0.875rem', fontWeight: 500 } } },
    // The shared field label asks for 600; "&&" lets this page's 500 win.
    MuiFormLabel: { defaultProps: { color: 'secondary' }, styleOverrides: { root: { '&&': { fontWeight: 500 } } } },
  },
});

// Corner style of this page: square | subtle | soft | round | pill (see pages/_v2/STYLE-NAMES.md).
export default withAccessibility(withV2Rules(paymentTheme, 'soft'));
