import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined';
import DownloadIcon from '@mui/icons-material/Download';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { USED } from './data';

// One "label: value" line.
export function Line({ label, value }: { label: string; value: string }) {
  return (
    <Box sx={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', columnGap: 2 }}>
      <Typography variant="body2">{label}</Typography>
      <Typography variant="subtitle2" component="span">
        {value}
      </Typography>
    </Box>
  );
}

// Offered wherever files could matter. It is never required before cancelling.
export function DownloadFiles({ requested, onRequest }: { requested: boolean; onRequest: () => void }) {
  return (
    <Box>
      {requested ? (
        <Typography variant="subtitle1" sx={{ display: 'flex', alignItems: 'center', gap: 1, color: 'success.main' }}>
          <CheckCircleOutlinedIcon /> Download started
        </Typography>
      ) : (
        <Button variant="outlined" size="large" startIcon={<DownloadIcon />} onClick={onRequest}>
          Download all files ({USED} GB)
        </Button>
      )}
      <Typography variant="caption" component="p" role="status" sx={{ mt: 1 }}>
        {requested ? 'Prototype: no files are really downloaded.' : 'Optional. A large download can take a while.'}
      </Typography>
    </Box>
  );
}
