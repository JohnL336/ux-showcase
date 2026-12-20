import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

// One framed block: a tinted title bar, then the content in its own parts.
export default function Block({ id, title, meta, aside, children }: { id?: string; title: string; meta?: string; aside?: ReactNode; children: ReactNode }) {
  return (
    <Box component="section" id={id} aria-label={title} sx={{ scrollMarginTop: 16, border: 1, borderColor: '#c3e2e4', borderRadius: 2, overflow: 'hidden' }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1, bgcolor: '#eaf5f5', px: 2, py: 1.5 }}>
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="h6" component="h2">
            {title}
          </Typography>
          {meta && (
            <Typography variant="caption" component="p">
              {meta}
            </Typography>
          )}
        </Box>
        {aside && (
          <Box>{aside}</Box>
        )}
      </Box>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, p: 2 }}>{children}</Box>
    </Box>
  );
}

