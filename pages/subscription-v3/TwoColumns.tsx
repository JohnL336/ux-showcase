import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import { mainPaper } from '../_v2/withV2Rules';

// On a phone the white background reaches both edges of the screen.
// The page layout: the white block with the work (8 columns) and the tinted side column (4 columns).
export default function TwoColumns({ children, side }: { children: ReactNode; side: ReactNode }) {
  return (
    <Grid container columns={{ xs: 4, sm: 8, md: 12 }} rowSpacing={{ xs: 5, lg: 8 }} columnSpacing={{ xs: 2, sm: 3, md: 4 }} sx={{ mx: { xs: -2, sm: 0 }, mt: { xs: -4, sm: 0 }, width: { xs: 'calc(100% + 32px)', sm: '100%' } }}>
      <Grid size={{ xs: 4, sm: 8, md: 12, lg: 8 }} sx={{ ...mainPaper, gap: 4, borderRadius: { xs: 0, sm: 2 }, p: { xs: 2, sm: 2.5, md: 4 } }}>
        {children}
      </Grid>
      <Grid size={{ xs: 4, sm: 8, md: 12, lg: 4 }} sx={{ px: { xs: 2, sm: 0 } }}>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, position: { lg: 'sticky' }, top: { lg: 24 }, bgcolor: '#e0f7fa', borderRadius: 2, p: { xs: 2.5, md: 3 }, '& .MuiDivider-root': { borderColor: '#b2ebf2' } }}>
          {side}
        </Box>
      </Grid>
    </Grid>
  );
}
