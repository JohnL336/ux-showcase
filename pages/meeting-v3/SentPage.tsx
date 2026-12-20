import CheckIcon from '@mui/icons-material/Check';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';
import ConsultantPreview from './ConsultantPreview';
import type { SharedCopy, ShareSettings } from './shareModel';
import { mainPaper } from '../_v2/withV2Rules';
import { sidePaper } from './sidePaper';

export type Sent = { copy: SharedCopy; settings: ShareSettings };

type Props = { sent: Sent; onBack: () => void; onStop: () => void };

function SentPage({ sent, onBack, onStop }: Props) {
  const { copy, settings } = sent;
  const facts = [
    ['Sent to', settings.email],
    ['They can', 'View only'],
    ['Access ends', `After ${settings.expiryDays} days`],
    ['Stayed inside', 'Recording and transcript'],
  ];

  return (
    <Grid container columns={{ xs: 4, sm: 8, md: 12 }} rowSpacing={{ xs: 5, lg: 8 }} columnSpacing={{ xs: 2, sm: 3, md: 4 }}>
      <Grid size={{ xs: 4, sm: 8, md: 12, lg: 8 }} sx={{ ...mainPaper, gap: 5 }}>
        <Box sx={{ display: 'flex', gap: 3, alignItems: 'center' }} role="status">
          <CheckIcon color="success" aria-hidden sx={{ fontSize: 48, flexShrink: 0 }} />
          <Box>
            <Typography variant="h4" component="h1" gutterBottom>
              Shared with {settings.name.trim() || settings.email}
            </Typography>
            <Typography>This is a fixed copy. Later edits do not reach it unless you share again.</Typography>
          </Box>
        </Box>

        <Box component="section" aria-labelledby="copy-title">
          <Typography variant="h6" component="h2" id="copy-title" sx={{ mb: 2 }}>
            Their copy
          </Typography>
          <ConsultantPreview copy={copy} />
        </Box>

        <Divider />
        <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: 2 }}>
          <Button variant="contained" size="large" onClick={onBack}>
            Back to meeting
          </Button>
          <Button variant="text" color="error" size="large" onClick={onStop}>
            Stop sharing
          </Button>
        </Box>
      </Grid>

      <Grid size={{ xs: 4, sm: 8, md: 12, lg: 4 }}>
        <Box component="section" aria-label="Access" sx={{ ...sidePaper, display: 'flex', flexDirection: 'column', gap: 2 }}>
          <Typography variant="h6" component="h2">
            Access
          </Typography>
          {facts.map(([label, value]) => (
            <Box key={label}>
              <Typography variant="subtitle2" component="p">
                {label}
              </Typography>
              <Typography sx={{ overflowWrap: 'anywhere' }}>{value}</Typography>
            </Box>
          ))}
        </Box>
      </Grid>
    </Grid>
  );
}

export default SentPage;
