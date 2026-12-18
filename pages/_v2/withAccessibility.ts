import { alpha, createTheme, type Theme } from '@mui/material/styles';

// Rule 32: field borders need at least 3:1 contrast against white.
export default function withAccessibility(theme: Theme): Theme {
  return createTheme(theme, {
    components: {
      MuiOutlinedInput: {
        styleOverrides: {
          root: {
            '&:not(.Mui-focused):not(.Mui-error):not(.Mui-disabled) .MuiOutlinedInput-notchedOutline': {
              borderColor: alpha(theme.palette.text.primary, 0.55),
            },
          },
        },
      },
    },
  });
}
