import type { CSSProperties } from 'react';
import { createTheme } from '@mui/material/styles';

// Three extra text styles for the studio look: a large headline, a statement, and a slanted accent.
declare module '@mui/material/styles' {
  interface TypographyVariants {
    display: CSSProperties;
    statement: CSSProperties;
    accent: CSSProperties;
  }
  interface TypographyVariantsOptions {
    display?: CSSProperties;
    statement?: CSSProperties;
    accent?: CSSProperties;
  }
}
declare module '@mui/material/Typography' {
  interface TypographyPropsVariantOverrides {
    display: true;
    statement: true;
    accent: true;
  }
}

// All colours are here. Sage green and warm off-white: calm, and not tied to any gender.
const sage = { main: '#3d6656', light: '#d8e6de', dark: '#2b4a3e', contrastText: '#ffffff' };

const bookingTheme = createTheme({
  palette: {
    primary: sage,
    background: { default: '#faf9f5', paper: '#ffffff' },
    text: { primary: '#1f2421', secondary: '#5c655f' },
    divider: '#e4e4dc',
    warning: { main: '#8a5a00', light: '#f7ead0' },
  },
  shape: { borderRadius: 8 },
  typography: {
    fontFamily: 'Inter, Roboto, Arial, sans-serif',
    h4: { letterSpacing: '-0.02em' },
    button: { textTransform: 'none', fontSize: '0.9375rem', fontWeight: 500 },
    display: {
      fontSize: 'clamp(2.5rem, 11vw, 8rem)',
      fontWeight: 600,
      lineHeight: 0.95,
      letterSpacing: '-0.04em',
      textTransform: 'uppercase',
    },
    statement: {
      fontSize: 'clamp(1.5rem, 4.2vw, 2.75rem)',
      fontWeight: 400,
      lineHeight: 1.1,
      letterSpacing: '-0.02em',
      textTransform: 'uppercase',
    },
    accent: {
      fontFamily: 'Georgia, "Times New Roman", serif',
      fontStyle: 'italic',
      fontSize: 'clamp(1.75rem, 5vw, 3.5rem)',
      lineHeight: 1.1,
    },
  },
  components: {
    MuiTypography: {
      defaultProps: { variantMapping: { display: 'h1', statement: 'p', accent: 'p' } },
    },
    // Rounded "pill" buttons. Labels stay on one line.
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: { root: { whiteSpace: 'nowrap', borderRadius: 999, paddingInline: 22 } },
    },
    MuiCard: { styleOverrides: { root: { borderRadius: 18 } } },
    MuiDialog: {
      styleOverrides: {
        paper: { borderRadius: 20 },
        // The shade behind the popup (MUI's usual strength is 0.5; higher is darker).
        root: { '& .MuiBackdrop-root': { backgroundColor: 'rgba(12, 22, 17, 0.75)' } },
      },
    },
    MuiAlert: { styleOverrides: { root: { borderRadius: 14 } } },
  },
});

export default bookingTheme;
