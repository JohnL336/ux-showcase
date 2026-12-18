import { alpha } from '@mui/material/styles';
import type { Theme } from '@mui/material/styles';

// The right column as a panel in a light shade of the page's primary colour.
// Used on access, delivery and calendar. Change 0.14 to make it lighter or stronger.
export const sidePaper = {
  bgcolor: (t: Theme) => alpha(t.palette.primary.main, 0.14),
  borderRadius: 2,
  p: { xs: 2.5, md: 3 },
  // Dividers inside need a slightly stronger shade to stay visible on the tint.
  '& .MuiDivider-root': { borderColor: (t: Theme) => alpha(t.palette.primary.main, 0.5) },
};
