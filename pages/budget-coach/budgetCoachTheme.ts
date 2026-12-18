import { createTheme } from '@mui/material/styles'

// Budget Coach theme. Built on MUI, styled after what the strongest budgeting apps on Mobbin share:
// a calm off-white canvas, one confident green, rounded white cards, big tabular numbers and
// one fixed colour per budget bucket so the split reads the same on every screen.

export type BucketKey = 'needs' | 'wants' | 'savings'

declare module '@mui/material/styles' {
  interface Palette {
    bucket: Record<BucketKey, string>
  }
  interface PaletteOptions {
    bucket?: Record<BucketKey, string>
  }
}

const FONT = '"Plus Jakarta Sans", ui-sans-serif, system-ui, sans-serif'

const base = createTheme({
  palette: {
    mode: 'light',
    primary: { main: '#17795A', light: '#E4F2EC', dark: '#0E5A42', contrastText: '#FFFFFF' },
    secondary: { main: '#F0A43A', light: '#FDF1DF', contrastText: '#2A1A00' },
    success: { main: '#1F9D6B', light: '#E4F5EC' },
    warning: { main: '#C97412', light: '#FCEEDC' },
    error: { main: '#D14343' },
    info: { main: '#3B6FD8', light: '#E7EEFB' },
    background: { default: '#F5F6F2', paper: '#FFFFFF' },
    text: { primary: '#14231C', secondary: '#56635C' },
    divider: '#E2E6DF',
    bucket: { needs: '#3B6FD8', wants: '#E5883A', savings: '#17795A' },
  },
  shape: { borderRadius: 12 },
  typography: {
    fontFamily: FONT,
    h1: { fontWeight: 800, fontSize: 'clamp(2rem, 1.5rem + 2vw, 2.75rem)', lineHeight: 1.1, letterSpacing: '-0.025em' },
    h2: { fontWeight: 800, fontSize: 'clamp(1.6rem, 1.3rem + 1.2vw, 2.125rem)', lineHeight: 1.15, letterSpacing: '-0.02em' },
    h3: { fontWeight: 800, fontSize: '1.5rem', lineHeight: 1.2, letterSpacing: '-0.015em' },
    h4: { fontWeight: 700, fontSize: '1.2rem', lineHeight: 1.3, letterSpacing: '-0.01em' },
    h5: { fontWeight: 700, fontSize: '1.05rem', lineHeight: 1.35 },
    h6: { fontWeight: 700, fontSize: '0.95rem', lineHeight: 1.4 },
    subtitle1: { fontWeight: 600, fontSize: '1rem' },
    subtitle2: { fontWeight: 600, fontSize: '0.875rem' },
    body1: { fontSize: '1rem', lineHeight: 1.55 },
    body2: { fontSize: '0.875rem', lineHeight: 1.5 },
    caption: { fontSize: '0.78rem', lineHeight: 1.45 },
    button: { textTransform: 'none', fontWeight: 700, letterSpacing: 0 },
    overline: { fontWeight: 700, letterSpacing: '0.08em', fontSize: '0.7rem', lineHeight: 1.6 },
  },
})

export const theme = createTheme(base, {
  components: {
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: { borderRadius: 999, paddingInline: 20 },
        sizeLarge: { minHeight: 52, fontSize: '1rem', paddingInline: 28 },
        sizeMedium: { minHeight: 42 },
      },
    },
    MuiCard: {
      defaultProps: { variant: 'outlined' },
      styleOverrides: { root: { borderRadius: 20, borderColor: base.palette.divider } },
    },
    MuiCardContent: {
      styleOverrides: {
        root: {
          padding: 20,
          '&:last-child': { paddingBottom: 20 },
          [base.breakpoints.up('sm')]: { padding: 24, '&:last-child': { paddingBottom: 24 } },
        },
      },
    },
    MuiLinearProgress: {
      styleOverrides: {
        root: { height: 8, borderRadius: 99, backgroundColor: '#ECEFE9' },
        bar: { borderRadius: 99 },
      },
    },
    MuiChip: { styleOverrides: { root: { fontWeight: 600 } } },
    MuiToggleButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          fontWeight: 600,
          borderRadius: 12,
          '&.Mui-selected': { backgroundColor: base.palette.primary.light, color: base.palette.primary.dark },
          '&.Mui-selected:hover': { backgroundColor: '#D5EBE1' },
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: { root: { borderRadius: 12, backgroundColor: '#FFFFFF' } },
    },
    MuiDialog: {
      styleOverrides: { paper: { borderRadius: 24 }, paperFullScreen: { borderRadius: 0 } },
    },
    MuiAlert: { styleOverrides: { root: { borderRadius: 14 } } },
    MuiBottomNavigationAction: {
      styleOverrides: { root: { minWidth: 0, '&.Mui-selected': { fontWeight: 700 } } },
    },
    MuiListItemButton: { styleOverrides: { root: { borderRadius: 12 } } },
    MuiSlider: { styleOverrides: { thumb: { width: 22, height: 22, border: '3px solid #fff' } } },
  },
})

export default theme
