import { alpha, createTheme, type Theme, type ThemeOptions } from '@mui/material/styles';

// Shared rules for every V2 theme (owner's rules 22 to 28).
//   22  chips are soft (light fill of a shade of primary or secondary, no border); buttons stay solid or outlined
//   23  role blocks (Alert) use the light tint of the role colour
//   26  role colours are the original MUI ones (they are NOT set in the page themes)
//   27  table rows have a divider line, except under the last row
//   28  buttons have fixed heights (small 32, medium 40, large 48) so they match fields in a group
// The five corner styles. The number is the main radius (px): buttons, fields, chips, alerts and so on use it.
// Only the outer papers (the white main area of a page, dialogs) use double.
// Each page picks one in its theme file: `export default withV2Rules(theme, 'pill')`. Default: soft.
export const CORNER_STYLES = { square: 0, subtle: 4, soft: 8, round: 16, pill: 24 } as const;
export type CornerStyle = keyof typeof CORNER_STYLES;

export default function withV2Rules(theme: Theme, corners: CornerStyle = 'soft'): Theme {
  const options: ThemeOptions = {
    shape: { borderRadius: CORNER_STYLES[corners] },
    palette: {
      // Lighter text is the page's own main text colour at 67%, so every page gets its own tint.
      // To change how light it is everywhere, change 0.67. (text.disabled stays MUI's default.)
      text: { secondary: alpha(theme.palette.text.primary, 0.67) },
    },
    components: {
      MuiButton: {
        variants: [
          { props: { size: 'small' }, style: { minHeight: 32 } },
          { props: { size: 'medium' }, style: { minHeight: 40 } },
          { props: { size: 'large' }, style: { minHeight: 48 } },
        ],
      },
      MuiChip: {
        styleOverrides: {
          root: ({ theme: t, ownerState }) => {
            // Role chips (success, info, warning, error) use the original MUI role colours (rule 26).
            // Brand chips use a shade of secondary or primary.
            const c = ownerState.color;
            const shade =
              c === 'success' || c === 'info' || c === 'warning' || c === 'error'
                ? t.palette[c]
                : c === 'secondary'
                  ? t.palette.secondary
                  : t.palette.primary;
            return {
              fontWeight: 600,
              border: 'none',
              backgroundColor: alpha(shade.main, 0.12),
              color: t.palette.mode === 'dark' ? shade.light : shade.dark,
              '& .MuiChip-icon, & .MuiChip-deleteIcon': { color: 'inherit' },
              '&.MuiChip-clickable:hover, &.MuiChip-deletable:hover': { backgroundColor: alpha(shade.main, 0.2) },
            };
          },
        },
      },
      // Only the outer papers (the white main area, dialogs) get double the main radius. Menus, popovers and inner cards keep the main radius.
      MuiDialog: { styleOverrides: { paper: ({ theme: t }) => ({ borderRadius: Number(t.shape.borderRadius) * 2 }) } },
      MuiAlert: { defaultProps: { variant: 'standard' } },
      // No line under the last row of a table.
      MuiTableBody: { styleOverrides: { root: { '& .MuiTableRow-root:last-child > .MuiTableCell-root': { borderBottom: 0 } } } },
      MuiTableCell: {
        styleOverrides: {
          root: ({ theme: t }) => ({ borderBottom: `1px solid ${t.palette.divider}` }),
          head: { fontWeight: 600 },
        },
      },
    },
  };
  return createTheme(theme, options);
}

// The white paper that holds the main part of a page (rule 24). The page background stays the tinted neutral.
export const mainPaper = {
  display: 'flex',
  flexDirection: 'column',
  gap: 5,
  alignSelf: 'flex-start',
  bgcolor: 'background.paper',
  borderRadius: 2, // double the button radius (the theme radius token x 2)
  p: { xs: 2.5, md: 4 },
} as const;
