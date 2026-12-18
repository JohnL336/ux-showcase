import type { ReactNode } from 'react';
import CheckIcon from '@mui/icons-material/Check';
import DownloadIcon from '@mui/icons-material/Download';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { USED } from './data';

type Props = { requested: boolean; onRequest: () => void; variant?: 'contained' | 'outlined'; size?: 'small' | 'medium'; children?: ReactNode };

// Offered wherever files could matter. It is never required before cancelling.
// Any other button passed in sits right beside the download button, with the note under both.
function DownloadFiles({ requested, onRequest, variant = 'outlined', size, children }: Props) {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 1 }}>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2 }}>
        <Button variant={variant} size={size} color="primary" startIcon={requested ? <CheckIcon /> : <DownloadIcon />} disabled={requested} onClick={onRequest}>
          {requested ? 'Download started' : `Download all files (${USED} GB)`}
        </Button>
        {children}
      </Box>
      <Typography variant="caption" role="status">
        {requested ? 'Prototype: no files are really downloaded.' : 'Optional. A large download can take a while.'}
      </Typography>
    </Box>
  );
}

export default DownloadFiles;
