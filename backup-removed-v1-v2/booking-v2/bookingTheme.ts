import { pink } from '@mui/material/colors';
import { createTheme } from '@mui/material/styles';
import withV2Rules from '../_v2/withV2Rules';
import withAccessibility from '../_v2/withAccessibility';

// Second version. MUI's pink colour scale, following the 60-30-10 rule:
//   60%  neutral  very pale pink page (pink 50) and white cards
//   30%  primary  pink 700 (top bar, main buttons, selected things)
//   10%  accent   pink 900 (secondary actions)
// The corner radius comes from the corner style named at the bottom of this file (pages/_v2/STYLE-NAMES.md).
const bookingTheme = createTheme({
  palette: {
    primary: { main: pink[700] },
    secondary: { main: pink[900] },
    background: { default: pink[50], paper: '#ffffff' },
    text: { primary: '#35101f' }, // a very dark shade of the pink
    divider: pink[100],
  },
  typography: {
    fontFamily: 'Inter, Roboto, Arial, sans-serif',
    // Sizes are the MUI defaults. Only the weights are set here.
    h4: { fontWeight: 700 },
    h5: { fontWeight: 700 },
    h6: { fontWeight: 700 },
    subtitle1: { fontWeight: 600 },
    subtitle2: { fontWeight: 600 },
    button: { textTransform: 'none', fontWeight: 600 },
  },
  components: {
    // Button labels stay on one line.
    MuiButton: { defaultProps: { disableElevation: true }, styleOverrides: { root: { whiteSpace: 'nowrap' } } },
  },
});

// Corner style of this page: square | subtle | soft | round | pill (see pages/_v2/STYLE-NAMES.md).
export default withAccessibility(withV2Rules(bookingTheme, 'soft'));
