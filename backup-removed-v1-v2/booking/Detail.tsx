import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

// One row of information: a grey label on the left, the value on the right, a line underneath.
function Detail({ label, children }: { label: string; children: ReactNode }) {
  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: { xs: '96px 1fr', sm: '126px 1fr' },
        py: 1.5,
        borderBottom: 1,
        borderColor: 'divider',
      }}
    >
      <Typography sx={{ color: 'text.secondary' }}>{label}</Typography>
      <Typography>{children}</Typography>
    </Box>
  );
}

export default Detail;
