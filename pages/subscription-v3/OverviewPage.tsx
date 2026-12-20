import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Typography from '@mui/material/Typography';
import Block from './Block';
import { FREE_LIMIT, PRICE, PRO_LIMIT, RENEWAL, TODAY, USED, monthsLabel, resumeDate } from './data';
import type { Choice } from './data';
import { DownloadFiles, Line } from './parts';
import StorageMeter from './StorageMeter';
import TwoColumns from './TwoColumns';

type Props = {
  done: Choice | null; // what has already been confirmed, if anything
  downloadRequested: boolean;
  onDownload: () => void;
  onStart: () => void;
  onUndo: () => void;
  onPrototype: (what: string) => void;
};

function statusOf(done: Choice | null) {
  if (!done) return { tag: 'Active', color: 'success', billing: `Renews on ${RENEWAL}`, next: `${PRICE} on ${RENEWAL}` } as const;
  if (done.action === 'pause')
    return { tag: `Pause starts ${RENEWAL}`, color: 'primary', billing: `Paused for ${monthsLabel(done.months)}, back on ${resumeDate(done.months)}`, next: `${PRICE} on ${resumeDate(done.months)}` } as const;
  if (done.timing === 'now') return { tag: 'Cancelled', color: 'primary', billing: `Professional ended on ${TODAY}`, next: 'None' } as const;
  return { tag: `Ends ${RENEWAL}`, color: 'primary', billing: `You keep Professional until ${RENEWAL}`, next: 'None' } as const;
}

// Frame 1: the plan, what it holds and the two things you can do about it.
function OverviewPage({ done, downloadRequested, onDownload, onStart, onUndo, onPrototype }: Props) {
  const ended = done?.action === 'cancel' && done.timing === 'now';
  const { tag, color, billing, next } = statusOf(done);

  const side = (
    <>
      <Typography variant="overline" component="h2">
        Next charge
      </Typography>
      <Typography variant="h3" component="p" sx={{ color: 'primary.main' }}>
        {next === 'None' ? '$0' : PRICE}
      </Typography>
      <Line label="Charge" value={next} />
      <Line label="Storage used" value={`${USED} GB`} />
      <Line label="Plan limit" value={`${ended ? FREE_LIMIT : PRO_LIMIT} GB`} />
    </>
  );

  return (
    <TwoColumns side={side}>
      <Typography variant="h4" component="h1">
        My plan
      </Typography>

      <Block title={ended ? 'Free plan' : 'Professional plan'} meta={billing} aside={ended ? '$0' : `${PRICE}/month`}>
        <Box>
          <Chip size="small" color={color} label={tag} />
        </Box>
        {ended && <Alert severity="warning">Uploading and syncing are suspended while you use more than {FREE_LIMIT} GB. Your files have not been deleted.</Alert>}
        <StorageMeter plan={ended ? 'free' : 'pro'} />
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
          {!done && (
            <>
              <Button color="error" variant="outlined" size="large" fullWidth onClick={onStart}>
                Pause or cancel subscription
              </Button>
              <Button fullWidth onClick={() => onPrototype('Comparing plans')}>
                Compare plans
              </Button>
            </>
          )}
          {done && !ended && (
            <Button variant="contained" size="large" fullWidth onClick={onUndo}>
              {done.action === 'pause' ? 'Call off the pause' : 'Keep Professional'}
            </Button>
          )}
          {done?.action === 'pause' && (
            <Button color="error" fullWidth onClick={onStart}>
              Cancel subscription instead
            </Button>
          )}
          {ended && (
            <Button variant="contained" size="large" fullWidth onClick={() => onPrototype('Subscribing again')}>
              Subscribe again
            </Button>
          )}
        </Box>
      </Block>

      <Block title="Your files" meta={`${USED} GB stored`}>
        <Typography variant="body2">Keep your own copy of your files at any time.</Typography>
        <DownloadFiles requested={downloadRequested} onRequest={onDownload} />
      </Block>
    </TwoColumns>
  );
}

export default OverviewPage;
