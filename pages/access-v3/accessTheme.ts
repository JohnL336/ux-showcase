import { alpha, createTheme } from '@mui/material/styles';
import withV2Rules from '../_v2/withV2Rules';
import withAccessibility from '../_v2/withAccessibility';

// Second version. The colours follow the 60-30-10 rule:
//   60%  neutral  pale sky page and white content
//   30%  primary  sky blue (top bar, main buttons, selected things)
//   10%  accent   burnt orange (secondary actions)
// Sky blue is too pale to read as text on white, so text, ticks and outlines use its dark shade.
const dark = '#0a6394';
const ink = '#082437';
const accessTheme = createTheme({
  palette: {
    primary: { main: '#74c7f5', light: '#b3e0fa', dark, contrastText: '#082437' },
    secondary: { main: '#b4440e' },
    background: { default: '#f3f9fd', paper: '#ffffff' },
    text: { primary: '#082437' },
    divider: '#b3d6ee',
  },
  typography: {
    fontFamily: '"Google Sans", sans-serif',
    // Sizes are the MUI defaults. Only the weights are set here.
    h4: { fontWeight: 500 },
    h5: { fontWeight: 500 },
    h6: { fontWeight: 500 },
    subtitle1: { fontWeight: 500 },
    subtitle2: { fontWeight: 500 },
    button: { fontWeight: 500, textTransform: 'none' },
  },
  components: {
    // Button labels stay on one line.
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: ({ ownerState }) => ({
          whiteSpace: 'nowrap',
          flexShrink: 0,
          '@media (max-width:599.95px)': { width: '100%', minHeight: 48 },
          // Text and outlined buttons need the dark shade to be readable.
          ...(ownerState.color === 'primary' && ownerState.variant !== 'contained' && { color: dark, borderColor: alpha(dark, 0.5) }),
        }),
      },
    },
    MuiCheckbox: { styleOverrides: { root: { '&.Mui-checked': { color: dark } } } },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          // Field edges need at least 3:1 contrast against white.
          '&:not(.Mui-focused):not(.Mui-error):not(.Mui-disabled) .MuiOutlinedInput-notchedOutline': { borderColor: alpha(ink, 0.55) },
          '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: dark },
        },
      },
    },
    MuiFormLabel: { styleOverrides: { root: { '&.Mui-focused': { color: dark } } } },
    MuiTableCell: { styleOverrides: { head: { fontWeight: 500 } } },
  },
});

// Corner style of this page: square | subtle | soft | round | pill (see pages/_v2/STYLE-NAMES.md).
export default withAccessibility(withV2Rules(accessTheme, 'soft'));
