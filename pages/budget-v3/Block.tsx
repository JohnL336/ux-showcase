import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

// One framed block: a tinted title bar, then the content in its own parts.
export default function Block({ id, title, meta, aside, children }: { id?: string; title: string; meta?: string; aside?: ReactNode; children: ReactNode }) {
  return (
    <Box component="section" id={id} aria-label={title} sx={{ scrollMarginTop: 16, border: 1, borderColor: '#bcdcd4', borderRadius: 2, overflow: 'hidden' }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 2, bgcolor: '#e3f1ed', px: 2, py: 1.5 }}>
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="h6" component="h3">
            {title}
          </Typography>
          {meta && (
            <Typography variant="caption" component="p">
              {meta}
            </Typography>
          )}
        </Box>
        {aside && (
          <Typography variant="h5" component="div" sx={{ whiteSpace: 'nowrap' }}>
            {aside}
          </Typography>
        )}
      </Box>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, p: 2 }}>{children}</Box>
    </Box>
  );
}

// A small heading above one part of a block.
export function Part({ label, children }: { label: string; children: ReactNode }) {
  return (
    <Box>
      <Typography variant="overline" component="h4" sx={{ display: 'block', borderBottom: 1, borderColor: 'divider', mb: 1 }}>
        {label}
      </Typography>
      {children}
    </Box>
  );
}
