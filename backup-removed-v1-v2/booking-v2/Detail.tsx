import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

// One row of information: the label on the left, the value on the right, a line underneath. Same text style in both.
function Detail({ label, children, small = false }: { label: string; children: ReactNode; small?: boolean }) {
  const variant = small ? 'body2' : 'body1';
  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '100px 1fr', sm: '140px 1fr' }, gap: 2, py: 2, borderBottom: 1, borderColor: 'divider', '&:last-child': { borderBottom: 0 } }}>
      <Typography variant={variant} sx={{ color: 'text.secondary' }}>{label}</Typography>
      <Typography variant={variant}>{children}</Typography>
    </Box>
  );
}

export default Detail;
