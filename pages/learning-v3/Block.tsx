import type { ReactNode } from 'react';
import { brown } from '@mui/material/colors';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

// One framed block: a tinted title bar, then the content.
export default function Block({ id, title, aside, children }: { id?: string; title: string; aside?: ReactNode; children: ReactNode }) {
  return (
    <Box component="section" id={id} aria-label={title} sx={{ scrollMarginTop: 16, alignSelf: 'stretch', minWidth: 0, border: 1, borderColor: brown[100], borderRadius: 2, overflow: 'hidden' }}>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 1, bgcolor: brown[50], px: 2, py: 1.5 }}>
        <Typography variant="h6" component="h2">
          {title}
        </Typography>
        {aside}
      </Box>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, p: 2 }}>{children}</Box>
    </Box>
  );
}
