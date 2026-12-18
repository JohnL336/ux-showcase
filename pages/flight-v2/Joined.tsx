import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Divider from '@mui/material/Divider';
import Stack from '@mui/material/Stack';
import { mainPaper } from '../_v2/withV2Rules';

// "Joined stack": separate boxes that look like one white block (see pages/_v2/STYLE-NAMES.md).
// No gaps, a full-width line between sections, and only the outer corners are rounded.
const joined = { bgcolor: 'background.paper', borderRadius: 2, overflow: 'hidden', '& > .MuiBox-root': { borderRadius: 0 } };
// One section. `alignSelf: 'stretch'` keeps every section full width.
const section = { ...mainPaper, alignSelf: 'stretch' };

export function Joined({ children }: { children: ReactNode }) {
  return (
    <Stack divider={<Divider />} sx={joined}>
      {children}
    </Stack>
  );
}

export function Section({ children }: { children: ReactNode }) {
  return (
    <Box sx={section}>
      <Box>{children}</Box>
    </Box>
  );
}
