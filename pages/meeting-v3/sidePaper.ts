import { alpha } from '@mui/material/styles';
import type { Theme } from '@mui/material/styles';
import { sidePaper as shared } from '../_v2/sidePaper';

// The right column, lighter than on the other pages. Change 0.08 to make it lighter or stronger.
export const sidePaper = {
  ...shared,
  bgcolor: (t: Theme) => alpha(t.palette.primary.main, 0.08),
};
