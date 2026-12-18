import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import Typography from '@mui/material/Typography';
import AppShell from './AppShell';
import type { Shell } from './AppShell';
import { FREE_LIMIT, PRICE, PRO_LIMIT, RENEWAL, TODAY, USED, USER, monthsLabel, resumeDate } from './data';
import type { Action, Choice } from './data';
import DownloadFiles from './DownloadFiles';
import StorageMeter from './StorageMeter';

type Props = {
  shell: Shell;
  done: Choice | null; // what has already been confirmed, if anything
  downloadRequested: boolean;
  onDownload: () => void;
  onStart: (action: Action) => void;
  onUndo: () => void;
};

function statusOf(done: Choice | null) {
  if (!done) return { tag: 'Active', outlined: false, billing: `Renews on ${RENEWAL} for ${PRICE}.` } as const;
  if (done.action === 'pause')
    return { tag: `Pause starts ${RENEWAL}`, outlined: true, billing: `Paused for ${monthsLabel(done.months)}. ${PRICE} a month restarts on ${resumeDate(done.months)}.` } as const;
  if (done.timing === 'now') return { tag: 'Cancelled', outlined: true, billing: `Professional ended on ${TODAY}. No further charges.` } as const;
  return { tag: `Ends ${RENEWAL}`, outlined: true, billing: `You keep Professional until ${RENEWAL}. No further charges.` } as const;
}

// Frame 1: subscription management. The plan and its actions in the wide column, storage in the narrow one.
function OverviewPage({ shell, done, downloadRequested, onDownload, onStart, onUndo }: Props) {
  const { endedNow, onPrototype } = shell;
  const { tag, billing } = statusOf(done);
  const plan = endedNow ? 'Free' : 'Professional';
  const price = endedNow ? '$0' : PRICE;

  const aside = (
    <Box component="section" aria-labelledby="storage-title" sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      <Typography variant="h5" component="h2" id="storage-title">
        Storage
      </Typography>
      <StorageMeter plan={endedNow ? 'free' : 'pro'} />
      <Typography variant="body2" sx={{ color: 'text.secondary' }}>{endedNow ? `Free plan limit: ${FREE_LIMIT} GB.` : `Professional limit: ${PRO_LIMIT} GB.`}</Typography>
    </Box>
  );

  return (
    <AppShell shell={shell} title="My plan" subtitle={`Hello ${USER.name}, here is your subscription.`} aside={aside}>
      <Box component="section" aria-label="Current plan" sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
          <Typography variant="h5" component="h2">
            {plan}
          </Typography>
          <Chip color={done ? 'secondary' : 'success'} label={tag} />
        </Box>
        <Typography variant="h4" component="p">
          {price} per month
        </Typography>
        <Typography sx={{ color: 'text.secondary' }}>{billing}</Typography>

        {endedNow && (
          <Alert severity="warning">
            Uploading and syncing are suspended while you use more than {FREE_LIMIT} GB. Your files have not been deleted.
          </Alert>
        )}

        {/* All actions for the plan sit together, below what they act on. */}
        <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, flexWrap: 'wrap', gap: 2 }}>
          {!done && (
            <>
              <Button variant="contained" size="large" onClick={() => onPrototype('Comparing plans')}>
                Compare plans
              </Button>
              {/* One way in for both. The next screen is where you pick pause or cancel. */}
              <Button color="error" variant="outlined" size="large" onClick={() => onStart('cancel')}>
                Pause or cancel subscription
              </Button>
            </>
          )}
          {done && !endedNow && (
            <Button variant="contained" size="large" onClick={onUndo}>
              {done.action === 'pause' ? 'Call off the pause' : 'Keep Professional'}
            </Button>
          )}
          {done?.action === 'pause' && (
            <Button color="error" variant="outlined" size="large" onClick={() => onStart('cancel')}>
              Cancel subscription
            </Button>
          )}
          {endedNow && (
            <Button variant="contained" size="large" onClick={() => onPrototype('Subscribing again')}>
              Subscribe again
            </Button>
          )}
        </Box>
      </Box>

      <Divider />

      <Box component="section" aria-labelledby="files-title" sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
        <Typography variant="h5" component="h2" id="files-title">
          Your files
        </Typography>
        <Typography>Keep your own copy of your {USED} GB of files at any time.</Typography>
        <DownloadFiles requested={downloadRequested} onRequest={onDownload} />
      </Box>
    </AppShell>
  );
}

export default OverviewPage;
