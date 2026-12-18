import { alpha } from '@mui/material/styles';
import type { Theme } from '@mui/material/styles';
import { sidePaper } from '../_v2/sidePaper';

// The shared right-column panel, with darker dividers: this page's sky blue is pale,
// so the lines are made from its dark shade.
export const accessSidePaper = {
  ...sidePaper,
  '& .MuiDivider-root': { borderColor: (t: Theme) => alpha(t.palette.primary.dark, 0.4) },
};
