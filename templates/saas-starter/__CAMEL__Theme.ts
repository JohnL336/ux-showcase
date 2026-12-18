import { createTheme } from '@mui/material/styles'

// __PRODUCT__ theme. Start here: pick ONE accent colour from the Mobbin references and set
// primary.main / light / dark. Keep the success / warning text colours dark: they are tuned so
// text on the pale tint passes WCAG AA (4.5:1). Re-check any colour you change with axe.

const FONT = '"Figtree", ui-sans-serif, system-ui, sans-serif'
const ACCENT = { main: '#3D5AFE', light: '#ECEFFF', dark: '#2A3EB1', border: '#C9D1FF' }

const base = createTheme({
  palette: {
    mode: 'light',
    primary: { main: ACCENT.main, light: ACCENT.light, dark: ACCENT.dark, contrastText: '#FFFFFF' },
    secondary: { main: '#0F9F8F', light: '#E2F5F2', contrastText: '#FFFFFF' },
    success: { main: '#167A4B', light: '#E3F5EB' },
    warning: { main: '#9A5800', light: '#FCF0DE' },
    error: { main: '#C62F38' },
    background: { default: '#F6F6F8', paper: '#FFFFFF' },
    text: { primary: '#17151F', secondary: '#5E5B6B' },
    divider: '#E6E5EC',
  },
  shape: { borderRadius: 10 },
  typography: {
    fontFamily: FONT,
    h1: { fontWeight: 800, fontSize: '1.75rem', lineHeight: 1.2, letterSpacing: '-0.02em' },
    h2: { fontWeight: 800, fontSize: '1.4rem', lineHeight: 1.25, letterSpacing: '-0.015em' },
    h3: { fontWeight: 700, fontSize: '1.15rem', lineHeight: 1.3 },
    h4: { fontWeight: 700, fontSize: '1rem', lineHeight: 1.35 },
    subtitle1: { fontWeight: 600, fontSize: '0.95rem' },
    subtitle2: { fontWeight: 600, fontSize: '0.85rem' },
    body1: { fontSize: '0.95rem', lineHeight: 1.55 },
    body2: { fontSize: '0.85rem', lineHeight: 1.5 },
    caption: { fontSize: '0.75rem', lineHeight: 1.45 },
    button: { textTransform: 'none', fontWeight: 600, letterSpacing: 0 },
    overline: { fontWeight: 700, letterSpacing: '0.08em', fontSize: '0.68rem', lineHeight: 1.6 },
  },
})

export const theme = createTheme(base, {
  components: {
    // Screen changes move focus to the page heading (tabindex -1); it needs no visible ring.
    MuiCssBaseline: { styleOverrides: { 'h1[tabindex="-1"]:focus': { outline: 'none' } } },
    // Subtitles are labels, not headings: keep them out of the heading outline.
    MuiTypography: { defaultProps: { variantMapping: { subtitle1: 'p', subtitle2: 'p' } } },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: { borderRadius: 10, paddingInline: 16 },
        sizeMedium: { minHeight: 38 },
        sizeLarge: { minHeight: 46, paddingInline: 22 },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: { borderRadius: 10, backgroundColor: '#FFFFFF' },
        notchedOutline: { borderColor: base.palette.divider },
      },
    },
    MuiInputLabel: { defaultProps: { shrink: true } },
    MuiTab: { styleOverrides: { root: { textTransform: 'none', fontWeight: 600, minHeight: 44, paddingInline: 12, minWidth: 0 } } },
    MuiTabs: { styleOverrides: { root: { minHeight: 44 } } },
    MuiChip: { styleOverrides: { root: { fontWeight: 600, borderRadius: 8 } } },
    MuiToggleButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          fontWeight: 600,
          borderRadius: 8,
          border: `1px solid ${base.palette.divider}`,
          color: base.palette.text.secondary,
          '&.Mui-selected': { backgroundColor: ACCENT.light, color: ACCENT.dark, borderColor: ACCENT.border },
        },
      },
    },
    MuiPaper: { styleOverrides: { outlined: { borderColor: base.palette.divider } } },
    MuiAccordion: {
      defaultProps: { disableGutters: true, elevation: 0 },
      styleOverrides: { root: { border: `1px solid ${base.palette.divider}`, borderRadius: 10, '&:before': { display: 'none' } } },
    },
    MuiListItemButton: { styleOverrides: { root: { borderRadius: 8 } } },
    MuiTooltip: { defaultProps: { arrow: true } },
  },
})

export default theme
