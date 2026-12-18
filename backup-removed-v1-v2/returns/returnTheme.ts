import { createTheme } from '@mui/material/styles';

// Extra looks for MUI's Paper and Card, defined below.
declare module '@mui/material/Paper' {
  interface PaperPropsVariantOverrides {
    hero: true;
    lime: true;
    dark: true;
  }
}

const lime = '#e3ed5f';
const ink = '#222222';
const mist = '#f4f3f8';
const display = '"Archivo Variable", sans-serif';

// Large slanted shapes behind some panels.
const peaks = (shade: string) =>
  `linear-gradient(116deg, transparent 0 56%, ${shade} 56% 64%, transparent 64% 72%, ${shade} 72% 84%, transparent 84%)`;

// The wide, black, capital headlines.
const headline = { fontFamily: display, fontStretch: '125%', fontWeight: 900, textTransform: 'uppercase' } as const;

// All the colours and sizes of the return pages live in this file.
const returnTheme = createTheme({
  palette: {
    primary: { main: lime, contrastText: ink },
    secondary: { main: ink, contrastText: '#ffffff' },
    background: { default: mist, paper: '#ffffff' },
    text: { primary: '#161616', secondary: '#5c5c62' },
    divider: '#e2e1e8',
  },
  // Subtle corners. Buttons, cards, photos, chips and alerts all follow this one number.
  shape: { borderRadius: 4 },
  typography: {
    fontFamily: '"Plus Jakarta Sans", sans-serif',
    fontSize: 14,
    h1: { ...headline, fontSize: 'clamp(1.75rem, 0.9rem + 3.6vw, 3.75rem)', lineHeight: 1.05, letterSpacing: 0 },
    h2: { ...headline, fontSize: 22, lineHeight: 1.25, letterSpacing: 0 },
    h3: { fontSize: 18, fontWeight: 600, lineHeight: 1.4, letterSpacing: 0 },
    // The store name.
    h6: { ...headline, fontSize: 18, fontStyle: 'italic', lineHeight: 1.2, letterSpacing: 0 },
    body1: { fontSize: 16, lineHeight: 1.6, letterSpacing: 0 },
    button: { fontSize: 15, fontWeight: 600, lineHeight: 1.5, letterSpacing: 0, textTransform: 'none' },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: { body: { fontSize: 16, lineHeight: 1.6, letterSpacing: 0 } },
    },
    MuiAppBar: {
      defaultProps: { position: 'static', elevation: 0, color: 'transparent' },
      styleOverrides: { root: { backgroundColor: '#ffffff' } },
    },
    MuiToolbar: {
      styleOverrides: {
        root: { flexWrap: 'wrap', justifyContent: 'space-between', gap: 12, paddingTop: 14, paddingBottom: 14 },
      },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: {
          minHeight: 48,
          // Button labels stay on one line.
          whiteSpace: 'nowrap',
          paddingLeft: 32,
          paddingRight: 32,
          '&.Mui-focusVisible': { outline: `3px solid ${ink}`, outlineOffset: 2 },
          variants: [
            {
              props: { variant: 'contained', color: 'primary' },
              style: { '&:hover': { backgroundColor: ink, color: '#ffffff' } },
            },
            { props: { variant: 'outlined' }, style: { borderColor: ink, color: ink, '&:hover': { borderColor: ink } } },
          ],
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          variants: [
            {
              // Open title area with the big headline.
              props: { variant: 'hero' },
              style: {
                backgroundColor: 'transparent',
                backgroundImage: peaks('rgba(34, 34, 34, 0.05)'),
                padding: '24px 0',
                '@media (min-width: 600px)': { padding: '40px 0' },
              },
            },
            {
              // Lime panel with black text and black buttons.
              props: { variant: 'lime' },
              style: {
                backgroundColor: lime,
                backgroundImage: peaks('rgba(0, 0, 0, 0.05)'),
                color: ink,
                '& dt': { color: '#45471f' },
                '& dl > *': { borderColor: 'rgba(0, 0, 0, 0.2)' },
                '& .MuiButton-contained': { backgroundColor: ink, color: '#ffffff' },
                '& .MuiButton-contained:hover': { backgroundColor: '#ffffff', color: ink },
              },
            },
            {
              // Near-black panel with white text.
              props: { variant: 'dark' },
              style: {
                backgroundColor: ink,
                backgroundImage: peaks('rgba(255, 255, 255, 0.05)'),
                color: '#ffffff',
                '& dt': { color: '#b4b4ba' },
                '& dl > *': { borderColor: 'rgba(255, 255, 255, 0.18)' },
                '& li::marker': { color: lime },
                '& .MuiButton-outlined': { borderColor: '#ffffff', backgroundColor: '#ffffff', color: ink },
                '& .MuiButton-outlined:hover': { borderColor: lime, backgroundColor: lime },
                '& .MuiButton-root.Mui-focusVisible': { outlineColor: lime },
              },
            },
          ],
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          boxShadow: 'none',
          padding: 32,
          '@media (max-width: 599.95px)': { padding: 20 },
        },
      },
    },
    MuiAvatar: {
      styleOverrides: {
        rounded: { width: 72, height: 72, backgroundColor: '#e9e8ee', color: '#5c5c62', fontSize: 13 },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: { height: 28, borderRadius: 4, fontSize: 13, fontWeight: 600, backgroundColor: lime, color: ink },
        label: { paddingLeft: 12, paddingRight: 12 },
      },
    },
    MuiAlert: {
      styleOverrides: {
        root: {
          fontSize: 16,
          lineHeight: 1.6,
          letterSpacing: 0,
          padding: '8px 20px',
          variants: [
            { props: { severity: 'success' }, style: { backgroundColor: lime, color: ink } },
            {
              props: { severity: 'warning' },
              style: { backgroundColor: '#ffffff', color: ink, '& .MuiAlert-icon': { color: ink } },
            },
          ],
        },
      },
    },
    MuiLink: {
      styleOverrides: { root: { color: ink, fontWeight: 600, textDecorationColor: 'inherit' } },
    },
    MuiCheckbox: {
      defaultProps: { color: 'secondary' },
      styleOverrides: {
        root: { padding: 0, color: '#8a8a8a', '& .MuiSvgIcon-root': { fontSize: 28 } },
      },
    },
    MuiRadio: {
      defaultProps: { color: 'secondary' },
      styleOverrides: {
        root: { padding: 3, color: '#8a8a8a' },
      },
    },
    MuiListItem: {
      styleOverrides: {
        root: { display: 'list-item', padding: '4px 0', '&::marker': { fontWeight: 700 } },
      },
    },
  },
});

export default returnTheme;
