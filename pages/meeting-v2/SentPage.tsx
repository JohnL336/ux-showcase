import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';
import ConsultantPreview from './ConsultantPreview';
import type { SharedCopy, ShareSettings } from './shareModel';

export type Sent = { copy: SharedCopy; settings: ShareSettings };

type Props = { sent: Sent; onBack: () => void; onStop: () => void };

function SentPage({ sent, onBack, onStop }: Props) {
  const { copy, settings } = sent;
  return (
    <Grid container columns={{ xs: 4, sm: 8, md: 12 }} spacing={{ xs: 2, md: 4 }} sx={{ bgcolor: 'background.paper', borderRadius: 2, p: { xs: 2.5, md: 4 } }}>
      <Grid size={{ xs: 4, sm: 8, md: 5 }} sx={{ display: 'flex', flexDirection: 'column', gap: 3, alignItems: 'flex-start' }}>
        <CheckCircleIcon color="primary" sx={{ fontSize: 48 }} />
        <Typography variant="h4" component="h1">
          Shared with {settings.name.trim() || settings.email}
        </Typography>
        <Typography>
          {settings.email} · view only · ends after {settings.expiryDays} days. The recording and transcript were not shared.
        </Typography>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
          <Button variant="contained" onClick={onBack}>
            Back to meeting
          </Button>
          <Button variant="outlined" color="error" onClick={onStop}>
            Stop sharing
          </Button>
        </Box>
      </Grid>
      <Grid size={{ xs: 4, sm: 8, md: 7 }} sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        <Typography variant="h6" component="h2">
          Their copy
        </Typography>
        <Typography variant="body2">A fixed copy from the moment you shared. Later edits do not reach it unless you share again.</Typography>
        <ConsultantPreview copy={copy} />
      </Grid>
    </Grid>
  );
}

export default SentPage;
