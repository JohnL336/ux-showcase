import type { ReactNode } from 'react';
import { lightBlue } from '@mui/material/colors';
import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import { mainPaper } from '../_v2/withV2Rules';

// The page layout: the white block with the work (8 columns) and the tinted side column (4 columns).
export default function TwoColumns({ children, side }: { children: ReactNode; side: ReactNode }) {
  return (
    <Grid container columns={{ xs: 4, sm: 8, md: 12 }} rowSpacing={{ xs: 5, lg: 8 }} columnSpacing={{ xs: 2, sm: 3, md: 4 }}>
      <Grid size={{ xs: 4, sm: 8, md: 12, lg: 8 }} sx={{ ...mainPaper, gap: 4 }}>
        {children}
      </Grid>
      <Grid size={{ xs: 4, sm: 8, md: 12, lg: 4 }}>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3, position: { lg: 'sticky' }, top: { lg: 24 }, bgcolor: lightBlue[100], borderRadius: 2, p: { xs: 2.5, md: 3 }, '& .MuiDivider-root': { borderColor: lightBlue[300] } }}>
          {side}
        </Box>
      </Grid>
    </Grid>
  );
}
