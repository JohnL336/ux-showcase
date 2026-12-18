import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { ACCENT } from './coworkingTheme';

// A section title with the short orange line in front of it.
function Heading({ children, id }: { children: ReactNode; id?: string }) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1 }}>
      <Box aria-hidden sx={{ width: 32, height: 3, flexShrink: 0, bgcolor: ACCENT }} />
      <Typography variant="h2" id={id}>
        {children}
      </Typography>
    </Box>
  );
}

export default Heading;
